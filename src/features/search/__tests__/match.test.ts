import { matches } from "../match";

test("partial match ignores case, diacritics and letter variants", () => {
  expect(matches("اخر ورش", ["آخرُ ورشةٍ في الحي"])).toBe(true);
  expect(matches("ورشه", ["ورشة"])).toBe(true);
  expect(matches("metro", ["The Metro Line"])).toBe(true);
});

test("every word must appear, and an empty query matches nothing", () => {
  expect(matches("metro سوق", ["The Metro Line"])).toBe(false);
  expect(matches("  ", ["anything"])).toBe(false);
});
