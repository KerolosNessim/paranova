type Grouped = { show_id: string | null; season_number: number | null; episode_number: number | null };

/** Episodes by show, then season (FR-P-01). Shows keep the order they arrive in; seasons and episodes count up. */
export function groupEpisodes<T extends Grouped>(episodes: T[]) {
  const shows = new Map<string | null, Map<number | null, T[]>>();
  for (const episode of episodes) {
    const seasons = shows.get(episode.show_id) ?? new Map<number | null, T[]>();
    shows.set(episode.show_id, seasons);
    seasons.set(episode.season_number, [...(seasons.get(episode.season_number) ?? []), episode]);
  }
  const last = (n: number | null) => n ?? Number.MAX_SAFE_INTEGER;
  return [...shows].map(([showId, seasons]) => ({
    showId,
    seasons: [...seasons]
      .sort(([a], [b]) => last(a) - last(b))
      .map(([season, list]) => ({ season, episodes: [...list].sort((a, b) => last(a.episode_number) - last(b.episode_number)) })),
  }));
}
