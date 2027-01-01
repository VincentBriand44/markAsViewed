// AdKami URL: /anime/{id}/{episode}/{kind}/{version}/{season}/
const EPISODE_PATH = /^\/anime\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/?$/;

/**
 * Some animes are numbered continuously on AdKami (e.g. season 4 = episodes 73 to 96)
 * while other platforms number them per season (season 4 = episodes 1 to 24).
 * If the requested episode doesn't exist in the season, it is treated as its position
 * in the season and the page is redirected to the matching AdKami episode.
 *
 * @returns true if a redirection has been triggered
 */
const fixEpisodeNumbering = (): boolean => {
	const match = location.pathname.match(EPISODE_PATH);

	if (!match) return false;

	const [, id, episode, kind, version, season] = match;
	const seasonEpisodes = new Set<number>();

	for (const anchor of document.querySelectorAll<HTMLAnchorElement>(`a[href^="/anime/${id}/"]`)) {
		const link = anchor.getAttribute("href")?.match(EPISODE_PATH);

		if (link && link[1] === id && link[3] === kind && link[5] === season) {
			seasonEpisodes.add(Number(link[2]));
		}
	}

	const episodes = [...seasonEpisodes].sort((a, b) => a - b);
	const requested = Number(episode);

	if (episodes.length === 0 || episodes.includes(requested) || requested > episodes.length) {
		return false;
	}

	const target = episodes[requested - 1];

	location.replace(`/anime/${id}/${target}/${kind}/${version}/${season}/${location.search}`);

	return true;
};

/**
 * AdKami displays S1E1 (without changing the URL) when the requested episode doesn't exist.
 * Checks that the episode highlighted in the episode list is the one requested by the URL.
 */
export const isDisplayedEpisode = (): boolean => {
	const current = document.querySelector<HTMLAnchorElement>(
		'a[aria-current="page"][href^="/anime/"]',
	);
	const currentPath = current?.getAttribute("href")?.match(EPISODE_PATH);
	const requested = location.pathname.match(EPISODE_PATH);

	if (!currentPath || !requested) return true;

	return currentPath.slice(1).join("/") === requested.slice(1).join("/");
};

export default fixEpisodeNumbering;
