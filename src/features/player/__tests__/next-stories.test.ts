import { nextStories } from "../previous";

test("continues the series after the current episode, then wraps, then other stories", () => {
  const s = (id: string, show_id: string | null, episode_number: number | null) => ({ id, show_id, episode_number });
  const list = nextStories(s("a2", "a", 2), [s("other", "b", 1), s("a1", "a", 1), s("a4", "a", 4), s("a3", "a", 3)]);
  expect(list.map((x) => x.id)).toEqual(["a3", "a4", "a1", "other"]);
});
