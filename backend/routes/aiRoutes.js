import { GoogleGenerativeAI } from "@google/generative-ai";
import express from "express";
import { isAuthenticated } from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import UserPreferences from "../models/UserPreferences.js";

const router = express.Router();
const ANILIST_GRAPHQL_URL = "https://graphql.anilist.co";

// Lazy Gemini initialisation (same pattern as Razorpay to avoid dotenv timing issues)
let _genAI = null;
const getGenAI = () => {
	if (!_genAI) _genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
	return _genAI;
};

function cleanSynopsis(description) {
	if (!description) return "";
	return description
		.replace(/<br\s*\/?>/gi, "\n")
		.replace(/<\/?[^>]+(>|$)/g, "")
		.replace(/&quot;/g, '"')
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&#039;|&apos;/g, "'")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

function formatStatus(status) {
	switch (status) {
		case "RELEASING":
			return "Currently Airing";
		case "FINISHED":
			return "Finished Airing";
		case "NOT_YET_RELEASED":
			return "Not yet aired";
		case "CANCELLED":
			return "Cancelled";
		case "HIATUS":
			return "On Hiatus";
		default:
			return "";
	}
}

// ─── Helper: batch-search AniList for recommended anime titles ───────────────
async function anilistSearchBatch(titles) {
	if (!titles.length) return [];
	try {
		const varDefs = titles.map((_, i) => `$t${i}: String`).join(", ");
		const fields = titles
			.map(
				(_, i) => `
      a${i}: Page(page: 1, perPage: 1) {
        media(search: $t${i}, type: ANIME, isAdult: false, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
          id
          idMal
          siteUrl
          title { romaji english native }
          description(asHtml: false)
          averageScore
          episodes
          status
          seasonYear
          startDate { year }
          genres
          coverImage { extraLarge large }
        }
      }`,
			)
			.join("\n");

		const query = `query (${varDefs}) { ${fields} }`;
		const variables = Object.fromEntries(titles.map((t, i) => [`t${i}`, t]));

		const res = await fetch(ANILIST_GRAPHQL_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({ query, variables }),
		});

		if (!res.ok) return titles.map(() => null);
		const json = await res.json();
		const data = json.data ?? {};

		return titles.map((_, i) => {
			const item = data[`a${i}`]?.media?.[0];
			if (!item) return null;
			return {
				id: item.id,
				mal_id: item.idMal ?? null,
				title: item.title?.romaji ?? item.title?.english ?? item.title?.native,
				title_english:
					item.title?.english ?? item.title?.romaji ?? item.title?.native,
				synopsis: cleanSynopsis(item.description),
				score:
					item.averageScore != null
						? Number((item.averageScore / 10).toFixed(1))
						: null,
				episodes: item.episodes ?? null,
				status: formatStatus(item.status),
				year: item.seasonYear ?? item.startDate?.year ?? null,
				genres: item.genres ?? [],
				image: item.coverImage?.extraLarge ?? item.coverImage?.large ?? null,
				url: item.siteUrl ?? `https://anilist.co/anime/${item.id}`,
			};
		});
	} catch {
		return titles.map(() => null);
	}
}

// ─── POST /api/ai/recommend ──────────────────────────────────────────────────
router.post("/recommend", isAuthenticated, async (req, res) => {
	try {
		// Pre-flight: check API key is configured
		if (
			!process.env.GEMINI_API_KEY ||
			process.env.GEMINI_API_KEY.startsWith("REPLACE")
		) {
			return res.status(503).json({
				message:
					"Gemini API key is not configured. Add GEMINI_API_KEY to backend/.env",
			});
		}

		// Premium check
		const user = await User.findById(req.userId);
		if (!user) return res.status(404).json({ message: "User not found." });
		if (!user.isPremium) {
			return res
				.status(403)
				.json({ message: "AI recommendations are a premium feature." });
		}

		const { genres = [], mood = "", favoriteAnimes = [] } = req.body;

		if (!genres.length && !favoriteAnimes.length) {
			return res.status(400).json({
				message: "Please provide at least your favourite genres or anime.",
			});
		}

		// Persist preferences
		await UserPreferences.findOneAndUpdate(
			{ userId: req.userId },
			{ userId: req.userId, favoriteGenres: genres, mood, favoriteAnimes },
			{ upsert: true, new: true },
		);

		// ── Build Gemini prompt ──────────────────────────────────────────────────
		const prompt = `You are an expert anime recommendation engine. Based on the following user preferences, recommend exactly 8 anime titles.

User preferences:
- Favorite genres: ${genres.length ? genres.join(", ") : "No preference"}
- Current mood / what they want to feel: ${mood || "Not specified"}
- Anime they have already loved: ${favoriteAnimes.length ? favoriteAnimes.join(", ") : "None specified"}

Rules:
1. Return ONLY valid JSON — no markdown, no backticks, no extra text.
2. The JSON must be an array of exactly 8 objects with this shape:
   { "title": "exact MAL title", "reason": "2-sentence personalised reason why this matches their taste" }
3. "title" must be the exact English or Romaji title as commonly listed on AniList / MyAnimeList.
4. Do NOT recommend any anime the user has already mentioned.
5. Mix well-known and hidden gems.
6. Make the reasons feel warm, personal, and specific to their stated preferences.

Respond with ONLY the JSON array.`;

		const model = getGenAI().getGenerativeModel({
			model: "gemini-3-flash-preview",
		});
		let result;
		try {
			result = await model.generateContent(prompt);
		} catch (geminiErr) {
			console.error("Gemini API error:", geminiErr?.message ?? geminiErr);
			return res.status(502).json({
				message: `Gemini API error: ${geminiErr?.message ?? "Unknown error"}`,
			});
		}
		const rawText = result.response.text().trim();
		console.log(
			"Gemini raw response (first 300 chars):",
			rawText.slice(0, 300),
		);

		// Parse Gemini JSON response — strip markdown fences if present
		let geminiRecs;
		try {
			const cleaned = rawText
				.replace(/^```(?:json)?\s*/i, "") // opening fence
				.replace(/\s*```\s*$/i, "") // closing fence
				.trim();
			geminiRecs = JSON.parse(cleaned);
			if (!Array.isArray(geminiRecs))
				throw new Error("Response is not a JSON array");
		} catch (parseErr) {
			console.error(
				"Gemini JSON parse failed:",
				parseErr.message,
				"\nRaw text:",
				rawText,
			);
			return res.status(500).json({
				message: `AI response could not be parsed: ${parseErr.message}. Please try again.`,
			});
		}

		// ── Enrich with AniList data ─────────────────────────────────────────────
		const topRecs = geminiRecs.slice(0, 8);
		const aniResults = await anilistSearchBatch(topRecs.map((r) => r.title));
		const enriched = topRecs.map((rec, i) => {
			const aniData = aniResults[i];
			return {
				id: aniData?.id ?? null,
				title: aniData?.title ?? rec.title,
				title_english: aniData?.title_english ?? rec.title,
				reason: rec.reason,
				mal_id: aniData?.mal_id ?? null,
				synopsis: aniData?.synopsis ?? "",
				score: aniData?.score ?? null,
				episodes: aniData?.episodes ?? null,
				status: aniData?.status ?? "",
				year: aniData?.year ?? null,
				genres: aniData?.genres ?? [],
				image: aniData?.image ?? null,
				url: aniData?.url ?? null,
			};
		});

		// Cache recommendations on preferences doc
		await UserPreferences.findOneAndUpdate(
			{ userId: req.userId },
			{ lastRecommendations: enriched, lastRecommendedAt: new Date() },
		);

		res.status(200).json({ recommendations: enriched });
	} catch (err) {
		console.error("AI recommend error:", err?.message ?? err);
		res.status(500).json({
			message: `Failed to generate recommendations: ${err?.message ?? "Unknown error"}`,
		});
	}
});

// ─── GET /api/ai/preferences ─────────────────────────────────────────────────
router.get("/preferences", isAuthenticated, async (req, res) => {
	try {
		const prefs = await UserPreferences.findOne({ userId: req.userId });
		res.status(200).json({ preferences: prefs ?? null });
	} catch (err) {
		res
			.status(500)
			.json({ message: "Failed to fetch preferences.", error: err.message });
	}
});

// ─── POST /api/ai/preferences ────────────────────────────────────────────────
router.post("/preferences", isAuthenticated, async (req, res) => {
	try {
		const { genres = [], mood = "", favoriteAnimes = [] } = req.body;
		const prefs = await UserPreferences.findOneAndUpdate(
			{ userId: req.userId },
			{ userId: req.userId, favoriteGenres: genres, mood, favoriteAnimes },
			{ upsert: true, new: true },
		);
		res.status(200).json({ preferences: prefs });
	} catch (err) {
		res
			.status(500)
			.json({ message: "Failed to save preferences.", error: err.message });
	}
});

// ─── POST /api/ai/chat ───────────────────────────────────────────────────────
// Conversational AI chatbot for premium users
router.post("/chat", isAuthenticated, async (req, res) => {
	try {
		// Pre-flight check
		if (
			!process.env.GEMINI_API_KEY ||
			process.env.GEMINI_API_KEY.startsWith("REPLACE")
		) {
			return res
				.status(503)
				.json({ message: "Gemini API key is not configured." });
		}

		const user = await User.findById(req.userId);
		if (!user) return res.status(404).json({ message: "User not found." });
		if (!user.isPremium) {
			return res.status(403).json({ message: "AI chat is a premium feature." });
		}

		const { message, history = [] } = req.body;
		if (!message) {
			return res.status(400).json({ message: "Message is required." });
		}

		// Format history for Google Gen AI SDK
		// SDK expects format: { role: "user"|"model", parts: [{ text: "..." }] }
		const formattedHistory = history.map((msg) => ({
			role: msg.sender === "user" ? "user" : "model",
			parts: [{ text: msg.text }],
		}));

		const model = getGenAI().getGenerativeModel({
			model: "gemini-3-flash-preview",
			systemInstruction:
				"You are Kuro, a friendly, enthusiastic, and highly knowledgeable AI anime guide at AniVerse. You help users discover anime. Keep your responses relatively short (2-3 paragraphs max) and conversational. Feel free to use emojis. When recommending titles, use their exact English titles so users can search them.",
		});

		const chat = model.startChat({
			history: formattedHistory,
		});

		const result = await chat.sendMessage(message);
		const replyText = result.response.text();

		res.status(200).json({ reply: replyText });
	} catch (err) {
		console.error("AI chat error:", err);
		res
			.status(500)
			.json({ message: "Chat helper failed.", error: err.message });
	}
});

// ─── POST /api/ai/dev-grant-premium ─────────────────────────────────────────
// DEV ONLY: Instantly grant or revoke premium on the logged-in user.
// Remove or gate behind NODE_ENV check before going to production.
router.post("/dev-grant-premium", isAuthenticated, async (req, res) => {
	try {
		const { grant = true, days = 30 } = req.body;
		const update = grant
			? {
					isPremium: true,
					premiumExpiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
				}
			: { isPremium: false, premiumExpiresAt: null };

		const user = await User.findByIdAndUpdate(req.userId, update, {
			new: true,
		}).select("username isPremium premiumExpiresAt");

		if (!user) return res.status(404).json({ message: "User not found." });

		res.status(200).json({
			message: grant
				? `✅ Premium granted for ${days} days`
				: "❌ Premium revoked",
			user: {
				username: user.username,
				isPremium: user.isPremium,
				premiumExpiresAt: user.premiumExpiresAt,
			},
		});
	} catch (err) {
		res.status(500).json({
			message: "Failed to update premium status.",
			error: err.message,
		});
	}
});

export default router;
