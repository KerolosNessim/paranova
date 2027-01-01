import { groupStories } from "../group";

test("orders each series by episode and leaves single stories last, newest first", () => {
  const s = (id: string, show_id: string | null, episode_number: number | null) => ({ id, show_id, episode_number });
  const groups = groupStories([s("solo", null, null), s("b2", "b", 2), s("a1", "a", 1), s("bx", "b", null), s("b1", "b", 1)]);
  expect(groups.map((g) => g.stories.map((x) => x.id))).toEqual([["b1", "b2", "bx"], ["a1"], ["solo"]]);
});
