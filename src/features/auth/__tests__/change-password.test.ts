/** @jest-environment node */
import { changePassword } from "../actions";

const auth = {
  signInWithPassword: jest.fn(),
  updateUser: jest.fn(async () => ({ error: null })),
  signOut: jest.fn(),
};
jest.mock("@/lib/supabase", () => ({ createSupabase: async () => ({ auth }) }));
jest.mock("next/headers", () => ({ cookies: async () => ({ delete: jest.fn() }) }));
const redirect = jest.fn();
jest.mock("next/navigation", () => ({ redirect: (url: string) => redirect(url) }));
jest.mock("next-intl", () => ({ hasLocale: () => true }));
jest.mock("@/i18n/routing", () => ({ routing: { locales: ["ar", "en"], defaultLocale: "ar" } }));

const run = (current: string, password: string, confirm = password) => {
  const form = new FormData();
  Object.entries({ locale: "ar", email: "admin@example.com", current, password, confirm }).forEach(([k, v]) => form.set(k, v));
  return changePassword({ status: "idle" }, form);
};

test("changes the password only with the right current one", async () => {
  auth.signInWithPassword.mockResolvedValueOnce({ error: new Error("bad") });
  expect(await run("nope", "new-pass-123")).toEqual({ status: "wrong" });
  expect(await run("old", "short")).toEqual({ status: "short" });
  expect(await run("old", "new-pass-123", "other-pass-123")).toEqual({ status: "mismatch" });
  expect(auth.updateUser).not.toHaveBeenCalled();

  auth.signInWithPassword.mockResolvedValueOnce({ data: { user: { app_metadata: {} } }, error: null });
  expect(await run("old", "new-pass-123")).toEqual({ status: "wrong" });
  expect(auth.updateUser).not.toHaveBeenCalled();

  auth.signInWithPassword.mockResolvedValueOnce({ data: { user: { app_metadata: { role: "admin" } } }, error: null });
  await run("old", "new-pass-123");
  expect(redirect).toHaveBeenCalledWith("/ar/admin/sign-in");
  expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-pass-123" });
  expect(auth.signOut).toHaveBeenLastCalledWith({ scope: "global" });
});
