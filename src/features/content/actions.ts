"use server";

import { v2 as cloudinary } from "cloudinary";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase";
import { contentSchema, forType, showSchema, STATUSES } from "./schema";

const uuid = z.guid();
const refresh = () => revalidatePath("/[locale]/admin", "layout");
const fields = (error: z.ZodError) => [...new Set(error.issues.map((i) => String(i.path[0])))];

export async function saveContent(id: string | null, input: unknown) {
  const supabase = await requireAdmin();
  const parsed = contentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, id, errors: fields(parsed.error) };
  const { credits, timestamps, ...row } = forType(parsed.data);

  let published_at: string | null = null;
  if (id) {
    const { data, error } = await supabase.from("contents").select("published_at").eq("id", uuid.parse(id)).single();
    if (error) return { ok: false, id, errors: ["save"] };
    published_at = data.published_at;
  }
  if (row.status === "published") published_at ??= new Date().toISOString();

  const table = supabase.from("contents");
  const { data, error } = await (id ? table.update({ ...row, published_at }).eq("id", id) : table.insert({ ...row, published_at }))
    .select("id")
    .single();
  if (error) return { ok: false, id, errors: ["save"] };

  // New children first, then remove the old ones, so a failure never loses data.
  for (const [name, list] of [["credits", credits], ["timestamps", timestamps]] as const) {
    const old = await supabase.from(name).select("id").eq("content_id", data.id);
    if (old.error) return { ok: false, id: data.id as string, errors: ["save"] };
    if (list.length) {
      const added = await supabase.from(name).insert(list.map((item) => ({ ...item, content_id: data.id })));
      if (added.error) return { ok: false, id: data.id as string, errors: [name] };
    }
    if (old.data.length) {
      const removed = await supabase.from(name).delete().in("id", old.data.map((o) => o.id));
      if (removed.error) return { ok: false, id: data.id as string, errors: [name] };
    }
  }

  refresh();
  return { ok: true, id: data.id as string, errors: [] as string[] };
}

export async function setStatus(id: string, status: (typeof STATUSES)[number]) {
  const supabase = await requireAdmin();
  const next = z.enum(STATUSES).parse(status);
  const current = await supabase.from("contents").select("published_at").eq("id", uuid.parse(id)).single();
  if (current.error) return { ok: false };
  const published_at = current.data.published_at ?? (next === "published" ? new Date().toISOString() : null);
  const { error } = await supabase.from("contents").update({ status: next, published_at }).eq("id", id);
  refresh();
  return { ok: !error };
}

export async function setFeatured(id: string, featured: boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("contents").update({ is_featured: z.boolean().parse(featured) }).eq("id", uuid.parse(id));
  refresh();
  return { ok: !error };
}

async function destroyAsset(source: string, assetId: string, kind: string) {
  if (source === "mux") {
    const auth = Buffer.from(`${process.env.MUX_TOKEN_ID}:${process.env.MUX_TOKEN_SECRET}`).toString("base64");
    const res = await fetch(`https://api.mux.com/video/v1/assets/${encodeURIComponent(assetId)}`, { method: "DELETE", headers: { Authorization: `Basic ${auth}` } });
    return res.ok || res.status === 404;
  }
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  const res = await cloudinary.uploader.destroy(assetId, {
    resource_type: kind === "image" ? "image" : "video",
    invalidate: true,
  });
  return res.result === "ok" || res.result === "not found";
}

export async function deleteContent(id: string) {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("contents").delete().eq("id", uuid.parse(id)).select("media_source, media_asset_id, media_kind").single();
  if (error) return { ok: false, mediaLeft: false };
  let removed = true;
  if (data.media_source && data.media_asset_id) {
    removed = await destroyAsset(data.media_source, data.media_asset_id, data.media_kind).catch(() => false);
  }
  refresh();
  return { ok: true, mediaLeft: !removed };
}

export async function saveShow(id: string | null, input: unknown) {
  const supabase = await requireAdmin();
  const parsed = showSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const table = supabase.from("shows");
  const { error } = await (id ? table.update(parsed.data).eq("id", uuid.parse(id)) : table.insert(parsed.data));
  refresh();
  return { ok: !error };
}

export async function deleteShow(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("shows").delete().eq("id", uuid.parse(id));
  refresh();
  return { ok: !error };
}
