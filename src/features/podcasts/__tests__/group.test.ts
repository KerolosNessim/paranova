import { groupEpisodes } from "../group";

const ep = (show_id: string | null, season_number: number | null, episode_number: number | null) => ({ show_id, season_number, episode_number });

test("groups by show then season, in counting order, with unnumbered ones last", () => {
  const groups = groupEpisodes([ep("a", 2, 1), ep("b", 1, 1), ep("a", 1, 2), ep("a", null, null), ep("a", 1, 1)]);
  expect(groups.map((g) => g.showId)).toEqual(["a", "b"]);
  expect(groups[0].seasons.map((s) => s.season)).toEqual([1, 2, null]);
  expect(groups[0].seasons[0].episodes.map((e) => e.episode_number)).toEqual([1, 2]);
});
