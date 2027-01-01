"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import { createSupabase } from "@/lib/supabase";
import { isAdmin, SEEN_COOKIE, seenCookie } from "./session";

const credentials = z.object({ email: z.email(), password: z.string().min(1) });
const localeOf = (form: FormData) => {
  const value = form.get("locale");
  return hasLocale(routing.locales, value) ? value : routing.defaultLocale;
};

export async function signIn(_state: { ok: boolean }, form: FormData) {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false };

  const supabase = await createSupabase();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false };
  if (!isAdmin(data.user)) {
    await supabase.auth.signOut();
    return { ok: false };
  }

  (await cookies()).set(SEEN_COOKIE, String(Date.now()), seenCookie);
  redirect(`/${localeOf(form)}/admin`);
}

const passwords = z
  .object({ email: z.email(), current: z.string().min(1), password: z.string().min(8).max(72), confirm: z.string() })
  .refine((p) => p.password === p.confirm, { path: ["confirm"] });

export type PasswordState = { status: "idle" | "mismatch" | "short" | "wrong" | "failed" };

export async function changePassword(_state: PasswordState, form: FormData): Promise<PasswordState> {
  const parsed = passwords.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: parsed.error.issues.some((i) => i.path[0] === "confirm") ? "mismatch" : "short" };

  // Reachable signed out: the current password is the only proof of identity.
  const supabase = await createSupabase();
  const { data, error: wrong } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.current });
  if (wrong) return { status: "wrong" };

  if (!isAdmin(data.user)) {
    await supabase.auth.signOut({ scope: "local" });
    return { status: "wrong" };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  // Ends the session opened above, and on success every other one too.
  await supabase.auth.signOut({ scope: error ? "local" : "global" });
  if (error) return { status: "failed" };
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`/${localeOf(form)}/admin/sign-in`);
}

export async function signOut(form: FormData) {
  await (await createSupabase()).auth.signOut();
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`/${localeOf(form)}/admin/sign-in`);
}
