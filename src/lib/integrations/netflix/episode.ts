import type { Data } from "../../types";

// Anime page: detail modal opened over the catalog (/browse?jbv={id}, /title/ no longer renders)
const DETAIL_MODAL = '[data-uia="modal-motion-container-DETAIL_MODAL"]';
const VIDEO_TITLE = 'div[data-uia="video-title"]';

const data = (): Data => {
	const titleElement = document.querySelector(VIDEO_TITLE);

	if (!titleElement) {
		const bypass = document
			.querySelector(`${DETAIL_MODAL} .about-header > h3 > strong`)
			?.textContent?.trim();

		if (!bypass) throw new Error("data not found");

		return { title: bypass, episode: 0, season: 0 };
	}

	// "E8" (single season) or "S2:E3" / "S2:É3" (multiple seasons)
	const episodeInfo = titleElement
		.querySelector("span")
		?.textContent?.match(/(?:S(\d+)\s*:\s*)?[EÉ]p?\.?\s*(\d+)/i);

	const title = titleElement.querySelector("h4")?.textContent?.trim();
	const episode = Number(episodeInfo?.[2]) || 1;
	const season = Number(episodeInfo?.[1]) || 1;

	if (!title) throw new Error("data not found");

	return {
		episode,
		season,
		title,
	};
};

export default {
	data,
	// Inline at the end of the centered title line (one line, 24px high, overflow hidden).
	// Sizes in px: Netflix sets the root font size to 10px
	episodePosition: `${VIDEO_TITLE} > :last-child`,
	episodeMutation: VIDEO_TITLE,
	episodeContainerStyle: { display: "inline-flex", alignItems: "center", verticalAlign: "middle" },
	episodeButtonSize: "20px",

	animePosition: `${DETAIL_MODAL} div[data-uia="mini-modal-controls"] > div:last-child`,
	animeMutation: `${DETAIL_MODAL} .about-header`,
};
