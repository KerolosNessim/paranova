import { isAdmin, isIdleExpired } from "../session";

test("session expires after 60 idle minutes or without a timestamp", () => {
  const now = 10_000_000;
  expect(isIdleExpired(String(now - 59 * 60_000), now)).toBe(false);
  expect(isIdleExpired(String(now - 61 * 60_000), now)).toBe(true);
  expect(isIdleExpired(undefined, now)).toBe(true);
  expect(isIdleExpired("junk", now)).toBe(true);
});

test("only the admin role in app_metadata counts", () => {
  expect(isAdmin({ app_metadata: { role: "admin" } })).toBe(true);
  expect(isAdmin({ app_metadata: {} })).toBe(false);
  expect(isAdmin(null)).toBe(false);
});
