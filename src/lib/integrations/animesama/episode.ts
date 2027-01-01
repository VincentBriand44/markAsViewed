import type { Data } from "../../types";

const data = (): Data => {
	const episodeElement: HTMLSelectElement | null = document.querySelector("#selectEpisodes");
	const seasonElement = document.querySelector("#avOeuvre");

	const title = document.querySelector("#titreOeuvre")?.textContent?.trim();
	const episode = Number(episodeElement?.value?.trim().split(/\s+/)[1]);

	// New design: #avOeuvre only shows "Série", the season is in the URL (/catalogue/{anime}/saison{n}/{lang})
	const seasonFromUrl = location.pathname.match(/\/saison(\d+)/i)?.[1];
	const seasonFromElement = seasonElement?.textContent?.trim().split(/\s+/)[1];
	const season = Number.parseInt(seasonFromUrl ?? seasonFromElement ?? "", 10) || 1;

	if (!title) throw new Error("data not found");

	return {
		episode,
		season,
		title,
	};
};

export default {
	data,
	episodePosition: "#printLastEpisode",
	episodeMutation: "#selectEpisodes",

	animePosition: "#addVu",
	animeMutation: "#addVu",
};
