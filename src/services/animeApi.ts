const ANILIST_GRAPHQL_URL = "https://graphql.anilist.co";

export interface AnimeGenre {
	id: number;
	name: string;
}

export interface AnimeStudio {
	id: number;
	name: string;
}

export interface AnimeItem {
	id: number;
	mal_id: number | null;
	title: string;
	title_english: string | null;
	title_romaji: string | null;
	type: string;
	episodes: number | null;
	duration: string;
	url: string;
	images: {
		webp: {
			image_url: string;
			large_image_url: string;
		};
	};
	bannerImage: string | null;
	synopsis: string;
	score: number | null;
	year: number | null;
	status: string;
	aired: {
		from: string | null;
		to: string | null;
	};
	rating: string;
	popularity: number | null;
	members: number | null;
	trailer: {
		youtube_id: string | null;
	} | null;
	genres: AnimeGenre[];
	studios: AnimeStudio[];
}

export interface AiRecommendation {
	id?: number | null;
	title: string;
	title_english: string;
	reason: string;
	mal_id: number | null;
	synopsis: string;
	score: number | null;
	episodes: number | null;
	status: string;
	year: number | null;
	genres: string[];
	image: string | null;
	url: string | null;
}

export interface ShopProduct {
	id: string;
	name: string;
	price: number;
	category: string;
	malId: number;
	animeTitle: string;
	description: string;
	tag?: string;
	image?: string;
}

export const SHOP_PRODUCTS: Omit<ShopProduct, "image">[] = [
	{
		id: "poster-1",
		name: "Attack on Titan Poster",
		price: 299,
		category: "Posters",
		malId: 16498,
		animeTitle: "Shingeki no Kyojin",
		description: "High-quality A2 glossy print, fade-resistant ink.",
	},
	{
		id: "poster-2",
		name: "Demon Slayer Poster",
		price: 299,
		category: "Posters",
		malId: 38000,
		animeTitle: "Kimetsu no Yaiba",
		description: "Vibrant art print perfect for any anime room.",
		tag: "Popular",
	},
	{
		id: "poster-3",
		name: "One Piece Wanted Poster",
		price: 249,
		category: "Posters",
		malId: 21,
		animeTitle: "One Piece",
		description: "Classic wanted-poster style, frame-ready.",
	},
	{
		id: "hoodie-1",
		name: "Naruto Hokage Hoodie",
		price: 899,
		category: "Hoodies",
		malId: 20,
		animeTitle: "Naruto",
		description: "350 GSM fleece, embroidered logo, unisex fit.",
	},
	{
		id: "hoodie-2",
		name: "Death Note Hoodie",
		price: 899,
		category: "Hoodies",
		malId: 1535,
		animeTitle: "Death Note",
		description: "Minimal design, double-stitched hems, ultra-soft.",
		tag: "Best Seller",
	},
	{
		id: "hoodie-3",
		name: "My Hero Academia Hoodie",
		price: 949,
		category: "Hoodies",
		malId: 31964,
		animeTitle: "Boku no Hero Academia",
		description: "Full-color print, kangaroo pocket, Plus Ultra!",
	},
	{
		id: "fig-1",
		name: "Goku Super Saiyan Figure",
		price: 1499,
		category: "Figurines",
		malId: 813,
		animeTitle: "Dragon Ball Z",
		description: "18 cm PVC, hand-painted, display base included.",
		tag: "Limited",
	},
	{
		id: "fig-2",
		name: "Levi Ackerman Figure",
		price: 1699,
		category: "Figurines",
		malId: 16498,
		animeTitle: "Shingeki no Kyojin",
		description: "20 cm poseable figure, interchangeable blades.",
	},
	{
		id: "fig-3",
		name: "Zero Two Figure",
		price: 1599,
		category: "Figurines",
		malId: 35849,
		animeTitle: "Darling in the FranXX",
		description: "Collector's edition, 22 cm, acrylic stand.",
	},
];

export const ANIME_GENRE_OPTIONS = [
	"Action",
	"Adventure",
	"Comedy",
	"Drama",
	"Fantasy",
	"Horror",
	"Mystery",
	"Romance",
	"Sci-Fi",
	"Slice of Life",
	"Sports",
	"Supernatural",
	"Thriller",
	"Psychological",
	"Mecha",
	"Historical",
	"Music",
	"Isekai",
	"Shounen",
	"Seinen",
];

export const ANIME_TYPE_OPTIONS = [
	{ value: "", label: "All Types" },
	{ value: "tv", label: "TV Series" },
	{ value: "movie", label: "Movies" },
	{ value: "ova", label: "OVA" },
	{ value: "special", label: "Specials" },
];

export const ANIME_STATUS_OPTIONS = [
	{ value: "", label: "All Status" },
	{ value: "airing", label: "Currently Airing" },
	{ value: "complete", label: "Completed" },
	{ value: "upcoming", label: "Coming Soon" },
];

export interface AnimeCharacter {
	character: {
		id: number;
		name: string;
		images: {
			webp: {
				image_url: string;
			};
		};
	};
	role: string;
}

export interface AnimeRecommendation {
	entry: {
		id: number;
		title: string;
		images: {
			webp: {
				image_url: string;
			};
		};
	};
}

export interface AnimeDetailsResult {
	anime: AnimeItem;
	characters: AnimeCharacter[];
	recommendations: AnimeRecommendation[];
}

export interface PaginatedAnimeResponse {
	pagination: {
		current_page: number;
		has_next_page: boolean;
		last_visible_page: number;
	};
	data: AnimeItem[];
}

interface AniListFuzzyDate {
	year: number | null;
	month: number | null;
	day: number | null;
}

interface AniListMedia {
	id: number;
	idMal: number | null;
	siteUrl: string | null;
	title: {
		romaji: string | null;
		english: string | null;
		native: string | null;
	};
	coverImage: {
		extraLarge: string | null;
		large: string | null;
		medium: string | null;
	} | null;
	bannerImage?: string | null;
	description?: string | null;
	format?: string | null;
	episodes?: number | null;
	duration?: number | null;
	status?: string | null;
	averageScore?: number | null;
	popularity?: number | null;
	favourites?: number | null;
	seasonYear?: number | null;
	startDate?: AniListFuzzyDate | null;
	endDate?: AniListFuzzyDate | null;
	genres?: string[] | null;
	isAdult?: boolean | null;
	studios?: {
		nodes: Array<{ id: number; name: string }>;
	} | null;
	trailer?: {
		id: string | null;
		site: string | null;
	} | null;
	rankings?: Array<{
		rank: number;
		type: string;
		allTime: boolean;
	}> | null;
	characters?: {
		edges: Array<{
			role: string;
			node: {
				id: number;
				name: { full: string | null };
				image: { large: string | null; medium: string | null } | null;
			};
		}>;
	} | null;
	recommendations?: {
		nodes: Array<{
			mediaRecommendation: {
				id: number;
				title: { romaji: string | null; english: string | null };
				coverImage: { large: string | null; medium: string | null } | null;
			} | null;
		}>;
	} | null;
}

const MEDIA_CARD_FIELDS = `
  id
  idMal
  siteUrl
  title {
    romaji
    english
    native
  }
  coverImage {
    extraLarge
    large
    medium
  }
  description(asHtml: false)
  format
  episodes
  duration
  status
  averageScore
  popularity
  seasonYear
  startDate {
    year
    month
    day
  }
  endDate {
    year
    month
    day
  }
  genres
  isAdult
  studios(isMain: true) {
    nodes {
      id
      name
    }
  }
`;

async function anilistFetch<T>(
	query: string,
	variables: Record<string, unknown> = {},
): Promise<T> {
	const res = await fetch(ANILIST_GRAPHQL_URL, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json",
		},
		body: JSON.stringify({ query, variables }),
	});

	if (!res.ok) {
		throw new Error(`AniList API error (${res.status})`);
	}

	const json = (await res.json()) as {
		data?: T;
		errors?: Array<{ message: string }>;
	};

	if (json.errors?.length && !json.data) {
		throw new Error(json.errors[0].message);
	}

	if (!json.data) {
		throw new Error("AniList API returned empty data.");
	}

	return json.data;
}

function cleanSynopsis(description?: string | null): string {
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

function formatStatus(status?: string | null): string {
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
			return "Unknown";
	}
}

function formatFormat(format?: string | null): string {
	switch (format) {
		case "TV_SHORT":
			return "TV Short";
		case "MOVIE":
			return "Movie";
		case "SPECIAL":
			return "Special";
		case "MUSIC":
			return "Music";
		default:
			return format || "TV";
	}
}

function formatFuzzyDate(d?: AniListFuzzyDate | null): string | null {
	if (!d?.year) return null;
	const month = String(d.month ?? 1).padStart(2, "0");
	const day = String(d.day ?? 1).padStart(2, "0");
	return `${d.year}-${month}-${day}`;
}

function mapMediaToAnime(media: AniListMedia): AnimeItem {
	const title =
		media.title.english ||
		media.title.romaji ||
		media.title.native ||
		"Unknown";
	const largeImg =
		media.coverImage?.extraLarge ||
		media.coverImage?.large ||
		media.coverImage?.medium ||
		"";
	const smallImg =
		media.coverImage?.large ||
		media.coverImage?.medium ||
		media.coverImage?.extraLarge ||
		"";
	const popRank =
		media.rankings?.find((r) => r.type === "POPULAR" && r.allTime)?.rank ??
		media.rankings?.find((r) => r.type === "POPULAR")?.rank ??
		null;

	return {
		id: media.id,
		mal_id: media.idMal ?? null,
		title,
		title_english: media.title.english ?? null,
		title_romaji: media.title.romaji ?? null,
		type: formatFormat(media.format),
		episodes: media.episodes ?? null,
		duration: media.duration ? `${media.duration} min per ep` : "Unknown",
		url: media.siteUrl || `https://anilist.co/anime/${media.id}`,
		images: {
			webp: {
				image_url: smallImg,
				large_image_url: largeImg,
			},
		},
		bannerImage: media.bannerImage ?? null,
		synopsis: cleanSynopsis(media.description),
		score:
			media.averageScore != null
				? Number((media.averageScore / 10).toFixed(1))
				: null,
		year: media.seasonYear ?? media.startDate?.year ?? null,
		status: formatStatus(media.status),
		aired: {
			from: formatFuzzyDate(media.startDate),
			to: formatFuzzyDate(media.endDate),
		},
		rating: media.isAdult ? "18+ (Adult)" : "PG-13",
		popularity: popRank,
		members: media.popularity ?? null,
		trailer:
			media.trailer?.site === "youtube" && media.trailer.id
				? { youtube_id: media.trailer.id }
				: null,
		genres: (media.genres ?? []).map((name, idx) => ({ id: idx + 1, name })),
		studios: (media.studios?.nodes ?? []).map((s) => ({
			id: s.id,
			name: s.name,
		})),
	};
}

export async function getTrendingAnime(
	page = 1,
	perPage = 24,
): Promise<PaginatedAnimeResponse> {
	const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          currentPage
          hasNextPage
          lastPage
        }
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_CARD_FIELDS}
        }
      }
    }
  `;

	const data = await anilistFetch<{
		Page: {
			pageInfo: {
				currentPage: number;
				hasNextPage: boolean;
				lastPage: number;
			};
			media: AniListMedia[];
		};
	}>(query, { page, perPage });

	return {
		pagination: {
			current_page: data.Page.pageInfo.currentPage,
			has_next_page: data.Page.pageInfo.hasNextPage,
			last_visible_page: data.Page.pageInfo.lastPage,
		},
		data: data.Page.media.map(mapMediaToAnime),
	};
}

export async function getAiringAnime(
	limit = 12,
	page = 1,
): Promise<AnimeItem[]> {
	const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_CARD_FIELDS}
        }
      }
    }
  `;

	const data = await anilistFetch<{
		Page: { media: AniListMedia[] };
	}>(query, { page, perPage: limit });

	return data.Page.media.map(mapMediaToAnime);
}

const TYPE_FORMAT_MAP: Record<string, string[]> = {
	tv: ["TV", "TV_SHORT"],
	movie: ["MOVIE"],
	ova: ["OVA"],
	special: ["SPECIAL"],
};

const STATUS_MAP: Record<string, string> = {
	airing: "RELEASING",
	complete: "FINISHED",
	upcoming: "NOT_YET_RELEASED",
};

export async function searchAnime(params: {
	query: string;
	type?: string;
	status?: string;
	perPage?: number;
	page?: number;
}): Promise<AnimeItem[]> {
	const { query: searchQuery, type, status, perPage = 25, page = 1 } = params;
	const formatIn = type ? TYPE_FORMAT_MAP[type.toLowerCase()] : undefined;
	const mappedStatus = status ? STATUS_MAP[status.toLowerCase()] : undefined;

	const gqlQuery = `
    query ($page: Int, $perPage: Int, $search: String, $formatIn: [MediaFormat], $status: MediaStatus) {
      Page(page: $page, perPage: $perPage) {
        media(
          type: ANIME
          search: $search
          format_in: $formatIn
          status: $status
          isAdult: false
          sort: [SEARCH_MATCH, POPULARITY_DESC]
        ) {
          ${MEDIA_CARD_FIELDS}
        }
      }
    }
  `;

	const variables: Record<string, unknown> = {
		page,
		perPage,
		search: searchQuery,
	};
	if (formatIn) variables.formatIn = formatIn;
	if (mappedStatus) variables.status = mappedStatus;

	const data = await anilistFetch<{
		Page: { media: AniListMedia[] };
	}>(gqlQuery, variables);

	return data.Page.media.map(mapMediaToAnime);
}

export async function getAnimeDetails(
	id: string | number,
): Promise<AnimeDetailsResult> {
	const numericId = Number(id);
	if (!Number.isFinite(numericId) || numericId <= 0) {
		throw new Error("Invalid anime ID.");
	}

	const query = `
    fragment AnimeDetailsFields on Media {
      ${MEDIA_CARD_FIELDS}
      bannerImage
      favourites
      trailer {
        id
        site
      }
      rankings {
        rank
        type
        allTime
      }
      characters(sort: [ROLE, RELEVANCE], page: 1, perPage: 12) {
        edges {
          role
          node {
            id
            name {
              full
            }
            image {
              large
              medium
            }
          }
        }
      }
      recommendations(sort: RATING_DESC, page: 1, perPage: 10) {
        nodes {
          mediaRecommendation {
            id
            title {
              romaji
              english
            }
            coverImage {
              large
              medium
            }
          }
        }
      }
    }

    query ($id: Int) {
      byId: Page(page: 1, perPage: 1) {
        media(id: $id, type: ANIME) {
          ...AnimeDetailsFields
        }
      }
      byMal: Page(page: 1, perPage: 1) {
        media(idMal: $id, type: ANIME) {
          ...AnimeDetailsFields
        }
      }
    }
  `;

	const data = await anilistFetch<{
		byId: { media: AniListMedia[] };
		byMal: { media: AniListMedia[] };
	}>(query, {
		id: numericId,
	});

	const media = data.byId?.media?.[0] ?? data.byMal?.media?.[0] ?? null;

	if (!media) {
		throw new Error("Anime not found.");
	}

	const anime = mapMediaToAnime(media);

	const characters: AnimeCharacter[] = (media.characters?.edges ?? []).map(
		(edge) => ({
			character: {
				id: edge.node.id,
				name: edge.node.name.full || "Unknown",
				images: {
					webp: {
						image_url: edge.node.image?.large || edge.node.image?.medium || "",
					},
				},
			},
			role:
				edge.role === "MAIN"
					? "Main"
					: edge.role === "SUPPORTING"
						? "Supporting"
						: edge.role || "Character",
		}),
	);

	const recommendations: AnimeRecommendation[] = (
		media.recommendations?.nodes ?? []
	).flatMap((n) => {
		const rec = n.mediaRecommendation;
		if (!rec) return [];
		return [
			{
				entry: {
					id: rec.id,
					title: rec.title.english || rec.title.romaji || "Unknown",
					images: {
						webp: {
							image_url: rec.coverImage?.large || rec.coverImage?.medium || "",
						},
					},
				},
			},
		];
	});

	return { anime, characters, recommendations };
}

export async function getAnimeImagesByMalIds(
	malIds: number[],
): Promise<Record<number, string>> {
	const uniqueIds = [...new Set(malIds)];
	if (uniqueIds.length === 0) return {};

	const query = `
    query ($idMalIn: [Int]) {
      Page(page: 1, perPage: 50) {
        media(idMal_in: $idMalIn, type: ANIME) {
          id
          idMal
          coverImage {
            extraLarge
            large
            medium
          }
        }
      }
    }
  `;

	const data = await anilistFetch<{
		Page: {
			media: Array<{
				id: number;
				idMal: number | null;
				coverImage: {
					extraLarge: string | null;
					large: string | null;
					medium: string | null;
				} | null;
			}>;
		};
	}>(query, { idMalIn: uniqueIds });

	const map: Record<number, string> = {};
	for (const item of data.Page.media) {
		if (item.idMal == null) continue;
		const img =
			item.coverImage?.extraLarge ||
			item.coverImage?.large ||
			item.coverImage?.medium ||
			"";
		if (img) {
			map[item.idMal] = img;
		}
	}
	return map;
}

export async function searchAnimeTitles(
	query: string,
	limit = 5,
): Promise<string[]> {
	const results = await searchAnime({ query, perPage: limit });
	return results.map((a) => a.title);
}

export async function fetchShopProducts(): Promise<ShopProduct[]> {
	const ids = SHOP_PRODUCTS.map((p) => p.malId);
	const imageMap = await getAnimeImagesByMalIds(ids);
	return SHOP_PRODUCTS.map((p) => ({
		...p,
		image: imageMap[p.malId] ?? undefined,
	}));
}

export function formatAnimeDate(dateStr: string | null): string {
	if (!dateStr) return "Unknown";
	const date = new Date(dateStr);
	if (Number.isNaN(date.getTime())) return "Unknown";
	return date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}

export function formatAnimeScore(score: number | null): string {
	return score ? score.toFixed(1) : "N/A";
}

export function formatAnimeYear(aired?: { from?: string | null }):
	| string
	| number {
	if (!aired?.from) return "TBA";
	return new Date(aired.from).getFullYear();
}
