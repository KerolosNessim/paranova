import { previousEpisodes } from "../previous";

const ep = (season_number: number | null, episode_number: number | null) => ({ season_number, episode_number });

test("keeps only earlier episodes, nearest first, across seasons", () => {
  expect(previousEpisodes(ep(2, 1), [ep(1, 1), ep(2, 2), ep(1, 3), ep(2, 1)])).toEqual([ep(1, 3), ep(1, 1)]);
});
