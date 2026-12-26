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

export async function signOut(form: FormData) {
  await (await createSupabase()).auth.signOut();
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`/${localeOf(form)}/admin/sign-in`);
}
