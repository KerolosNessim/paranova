"use server";

import { v2 as cloudinary } from "cloudinary";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/supabase";

/** One-time signature; the file goes from the browser straight to Cloudinary. */
export async function signCloudinary() {
  await requireAdmin();
  const params = { folder: "paranova", timestamp: Math.floor(Date.now() / 1000) };
  return {
    ...params,
    signature: cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!),
    apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  };
}

async function mux(path: string, body?: unknown, method = body ? "POST" : "GET") {
  const auth = Buffer.from(`${process.env.MUX_TOKEN_ID}:${process.env.MUX_TOKEN_SECRET}`).toString("base64");
  const res = await fetch(`https://api.mux.com/video/v1/${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  return res.ok && res.status !== 204 ? (await res.json()).data : null;
}

export async function createMuxUpload() {
  await requireAdmin();
  const data = await mux("uploads", {
    cors_origin: (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL,
    new_asset_settings: { playback_policies: ["public"], video_quality: "basic" },
  });
  return data ? { id: data.id as string, url: data.url as string } : null;
}

export async function getMuxAsset(uploadId: string) {
  await requireAdmin();
  const upload = await mux(`uploads/${encodeURIComponent(uploadId)}`);
  if (!upload || ["errored", "cancelled", "timed_out"].includes(upload.status)) return { state: "error" as const };
  if (!upload.asset_id) return { state: "pending" as const };
  const asset = await mux(`assets/${encodeURIComponent(upload.asset_id)}`);
  if (asset?.status === "errored") await mux(`assets/${encodeURIComponent(upload.asset_id)}`, undefined, "DELETE");
  if (!asset || asset.status === "errored") return { state: "error" as const };
  if (asset.status !== "ready") return { state: "pending" as const, assetId: asset.id as string };
  return {
    state: "ready" as const,
    assetId: asset.id as string,
    url: `https://stream.mux.com/${asset.playback_ids[0].id}.m3u8`,
    duration: Math.round(asset.duration),
  };
}
