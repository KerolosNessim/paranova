import "server-only";
import { v2 as cloudinary } from "cloudinary";
import type { Asset } from "./asset-ids";
import type { createSupabase } from "./supabase";

type Supabase = Awaited<ReturnType<typeof createSupabase>>;

/** True while any row still points at the file. A failed lookup counts as used, so nothing is deleted on a guess. */
async function inUse(supabase: Supabase, { source, id }: Asset) {
  const url = `%/${id}.%`;
  const found = await Promise.all([
    supabase.from("contents").select("id").eq("media_asset_id", id).limit(1),
    ...(source === "cloudinary"
      ? [supabase.from("contents").select("id").like("cover_url", url).limit(1), supabase.from("team_members").select("id").like("photo_url", url).limit(1)]
      : []),
  ]);
  if (found.some((r) => r.error || r.data.length)) return true;
  if (source === "mux") return false;
  // The promo and its poster live inside a JSON value.
  const settings = await supabase.from("site_settings").select("value");
  return !!settings.error || JSON.stringify(settings.data).includes(`/${id}.`);
}

async function destroy({ source, id, kind }: Asset) {
  if (source === "mux") {
    const auth = Buffer.from(`${process.env.MUX_TOKEN_ID}:${process.env.MUX_TOKEN_SECRET}`).toString("base64");
    const res = await fetch(`https://api.mux.com/video/v1/assets/${encodeURIComponent(id)}`, { method: "DELETE", headers: { Authorization: `Basic ${auth}` } });
    return res.ok || res.status === 404;
  }
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  const res = await cloudinary.uploader.destroy(id, { resource_type: kind, invalidate: true });
  return res.result === "ok" || res.result === "not found";
}

/** Call after the database change: removes the files no row uses any more. False if a host refused one. */
export async function removeUnused(supabase: Supabase, assets: (Asset | null)[]) {
  const done = await Promise.all(
    assets.filter((a) => a !== null).map(async (asset) => (await inUse(supabase, asset)) || destroy(asset).catch(() => false)),
  );
  return done.every(Boolean);
}
