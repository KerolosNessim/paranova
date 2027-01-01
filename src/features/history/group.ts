type Story = { show_id: string | null; episode_number: number | null };

/** Series in the order their newest story appears, each told from episode 1. Stories without a series come last. */
export function groupStories<T extends Story>(stories: T[]) {
  const groups = new Map<string | null, T[]>();
  for (const story of stories) groups.set(story.show_id, [...(groups.get(story.show_id) ?? []), story]);
  return [...groups]
    .sort(([a], [b]) => Number(a === null) - Number(b === null))
    .map(([showId, list]) => ({ showId, stories: showId === null ? list : list.toSorted((a, b) => (a.episode_number ?? Infinity) - (b.episode_number ?? Infinity)) }));
}
