type Numbered = { season_number: number | null; episode_number: number | null };

/** Episodes of the same show that come before this one, nearest first (FR-P-04). */
export function previousEpisodes<T extends Numbered>(current: Numbered, others: T[]) {
  const order = (e: Numbered) => (e.season_number ?? 0) * 10_000 + (e.episode_number ?? 0);
  return others.filter((e) => order(e) < order(current)).sort((a, b) => order(b) - order(a));
}

/** More history stories: what follows in the same series first (wrapping round), then the rest. */
export function nextStories<T extends { show_id: string | null; episode_number: number | null }>(current: { show_id: string | null; episode_number: number | null }, others: T[]) {
  const from = current.episode_number ?? 0;
  const ahead = (s: T) => ((s.episode_number ?? 9999) - from + 10000) % 10000;
  const same = others.filter((s) => current.show_id && s.show_id === current.show_id);
  return [...same.sort((a, b) => ahead(a) - ahead(b)), ...others.filter((s) => !same.includes(s))];
}
