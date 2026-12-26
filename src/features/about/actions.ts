"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cloudinaryAsset } from "@/lib/asset-ids";
import { removeUnused } from "@/lib/assets";
import { requireAdmin } from "@/lib/supabase";

const text = z.string().trim().max(5000);
const both = z.object({ ar: text, en: text });
const link = z.union([z.literal(""), z.url({ protocol: /^https$/ })]);
const cloudinaryUrl = z.url({ protocol: /^https$/ }).refine((u) => new URL(u).hostname === "res.cloudinary.com");

const settings = z.object({
  about: z.object({ intro: both, story: both, vision: both }),
  social: z.object({ instagram: link, facebook: link, youtube: link, tiktok: link, email: z.union([z.literal(""), z.email()]) }),
  promo: z.object({ url: cloudinaryUrl.nullable(), poster: cloudinaryUrl.nullable() }),
});

const member = z.object({
  name_ar: z.string().trim().min(1).max(100),
  name_en: z.string().trim().min(1).max(100),
  role_ar: text,
  role_en: text,
  bio_ar: text,
  bio_en: text,
  photo_url: cloudinaryUrl.nullable(),
  sort_order: z.coerce.number().int().min(0).max(999),
});

const refresh = () => revalidatePath("/[locale]", "layout");

export async function saveSettings(input: unknown) {
  const supabase = await requireAdmin();
  const parsed = settings.safeParse(input);
  if (!parsed.success) return { ok: false };
  const before = await supabase.from("site_settings").select("value").eq("key", "promo").maybeSingle();
  const { error } = await supabase.from("site_settings").upsert(Object.entries(parsed.data).map(([key, value]) => ({ key, value })));
  const promo = before.data?.value as { url?: string; poster?: string } | undefined;
  if (!error) await removeUnused(supabase, [cloudinaryAsset(promo?.url), cloudinaryAsset(promo?.poster)]).catch(() => false);
  refresh();
  return { ok: !error };
}

export async function saveMember(id: string | null, input: unknown) {
  const supabase = await requireAdmin();
  const parsed = member.safeParse(input);
  if (!parsed.success) return { ok: false };
  const before = id ? await supabase.from("team_members").select("photo_url").eq("id", z.guid().parse(id)).maybeSingle() : null;
  const table = supabase.from("team_members");
  const { error } = await (id ? table.update(parsed.data).eq("id", id) : table.insert(parsed.data));
  if (!error) await removeUnused(supabase, [cloudinaryAsset(before?.data?.photo_url)]).catch(() => false);
  refresh();
  return { ok: !error };
}

export async function deleteMember(id: string) {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("team_members").delete().eq("id", z.guid().parse(id)).select("photo_url").single();
  if (!error) await removeUnused(supabase, [cloudinaryAsset(data.photo_url)]).catch(() => false);
  refresh();
  return { ok: !error };
}
