type Numbered = { season_number: number | null; episode_number: number | null };

/** Episodes of the same show that come before this one, nearest first (FR-P-04). */
export function previousEpisodes<T extends Numbered>(current: Numbered, others: T[]) {
  const order = (e: Numbered) => (e.season_number ?? 0) * 10_000 + (e.episode_number ?? 0);
  return others.filter((e) => order(e) < order(current)).sort((a, b) => order(b) - order(a));
}
