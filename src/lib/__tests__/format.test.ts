import { formatDuration, parseDuration } from "../format";

test.each([
  [0, "0:00"],
  [65, "1:05"],
  [3725, "1:02:05"],
  [-3, "0:00"],
  [59.9, "0:59"],
])("formatDuration(%s) is %s", (input, expected) => {
  expect(formatDuration(input)).toBe(expected);
});

test("parses timestamps back to seconds", () => {
  expect(parseDuration("2:05")).toBe(125);
  expect(parseDuration("1:02:03")).toBe(3723);
  expect(parseDuration("2:75")).toBeNull();
  expect(parseDuration("abc")).toBeNull();
});
