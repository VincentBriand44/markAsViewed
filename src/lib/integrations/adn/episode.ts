import type { Data } from "../../types";
import { extractIntegrationData, mergeObjects, parseJsonLdData } from "../../utils";

const EPISODE_TITLE_LINK = 'h1 a[href^="/video/"]';

/**
 * "Épisode 1-2" (double episode) -> 2, "Épisode 12" -> 12
 */
const parseEpisode = (text: string | null | undefined): number | undefined => {
	const match = text?.match(/(\d+)(?:\s*-\s*(\d+))?/);

	if (!match) return undefined;

	return Number(match[2] ?? match[1]);
};

const data = (): Data => {
	const parsed = parseJsonLdData();

	if (location.pathname.split("/video/")[1].split("/")[1] === undefined) {
		const bypass = document
			.querySelector('head>meta[property="og:title"]')
			?.attributes[1].value.split(" - Anime en streaming")[0];

		if (!bypass) throw new Error("not found title");

		return extractIntegrationData(parsed, bypass);
	}

	// New design: JSON-LD has no partOfSeries/partOfSeason, the h1 holds
	// "<a>Title</a> <span>Saison 1 - Épisode 1-2 : ...</span>"
	const merged = mergeObjects(parsed);
	const titleLink = document.querySelector(EPISODE_TITLE_LINK);
	const heading = titleLink?.closest("h1")?.textContent ?? "";

	const title = titleLink?.textContent?.trim() || merged.partOfSeries?.name;
	const season =
		Number(heading.match(/Saison\s+(\d+)/i)?.[1]) || merged.partOfSeason?.seasonNumber || 1;
	const episode =
		parseEpisode(heading.match(/[ÉE]pisode\s+([\d\s-]+)/i)?.[1]) ??
		parseEpisode(merged.episodeNumber?.toString()) ??
		1;

	if (!title) throw new Error("not found title");

	return { episode, season, title };
};

export default {
	data,
	episodePosition: "h1",
	episodeMutation: EPISODE_TITLE_LINK,

	animePosition: 'div[data-testid="show-rating"]',
	animeMutation: 'div[data-testid="show-rating"]',
};
