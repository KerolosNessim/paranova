"use server";

import { cookies, headers } from "next/headers";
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

export async function signOut(form: FormData) {
  await (await createSupabase()).auth.signOut();
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`/${localeOf(form)}/admin/sign-in`);
}

export async function requestReset(_state: { sent: boolean }, form: FormData) {
  const email = z.email().safeParse(form.get("email"));
  if (email.success) {
    const origin = (await headers()).get("origin");
    await (await createSupabase()).auth.resetPasswordForEmail(email.data, { redirectTo: `${origin}/${localeOf(form)}/admin/reset` });
  }
  // Same answer whether or not the address exists.
  return { sent: true };
}

export async function updatePassword(_state: { ok: boolean }, form: FormData) {
  const password = z.string().min(8).safeParse(form.get("password"));
  if (!password.success) return { ok: false };
  const supabase = await createSupabase();
  // The code works once; a second try already has the session from the first.
  await supabase.auth.exchangeCodeForSession(String(form.get("code") ?? ""));
  const { data } = await supabase.auth.getUser();
  if (!isAdmin(data.user)) return { ok: false };
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { ok: false };
  await supabase.auth.signOut();
  redirect(`/${localeOf(form)}/admin/sign-in`);
}
