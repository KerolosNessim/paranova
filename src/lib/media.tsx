"use client";

import dynamic from "next/dynamic";
import { send } from "./send";
import { signCloudinary } from "./uploads";

const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), { ssr: false });

export async function toCloudinary(file: File, resource: "image" | "video", onProgress: (percent: number) => void) {
  const { signature, timestamp, folder, apiKey, cloudName } = await signCloudinary();
  const body = new FormData();
  body.append("file", file);
  Object.entries({ signature, timestamp: String(timestamp), folder, api_key: apiKey }).forEach(([k, v]) => body.append(k, v));
  const res = await send("POST", `https://api.cloudinary.com/v1_1/${cloudName}/${resource}/upload`, body, onProgress);
  return JSON.parse(res) as { secure_url: string; public_id: string; duration?: number };
}

/** Plays a Mux stream, a Cloudinary file or a local blob. */
export function MediaPreview({ url, kind, mux, title, poster }: { url: string; kind: "video" | "audio"; mux: boolean; title: string; poster?: string }) {
  if (mux) {
    const playbackId = url.split("/").pop()!.replace(".m3u8", "");
    return <MuxPlayer playbackId={playbackId} audio={kind === "audio"} title={title} poster={poster} disableTracking disableCookies className={kind === "video" ? "aspect-video w-full overflow-hidden rounded-md" : "w-full"} />;
  }
  if (kind === "audio") return <audio src={url} controls preload="metadata" aria-label={title} className="w-full" />;
  return <video src={url} poster={poster} controls preload="metadata" playsInline aria-label={title} className="max-h-[70vh] w-full rounded-md bg-card" />;
}
