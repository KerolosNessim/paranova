import { accepts } from "../format";

test("a dropped file must match the accept list", () => {
  expect(accepts("image/*", "image/png")).toBe(true);
  expect(accepts("video/*,audio/*", "audio/mpeg")).toBe(true);
  expect(accepts("image/*", "video/mp4")).toBe(false);
  expect(accepts("image/*", "")).toBe(false);
});
