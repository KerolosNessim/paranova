"use client";

import { useRef, useState, type RefObject } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type MuxPlayerElement from "@mux/mux-player";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), { ssr: false });

type Props = {
  url: string;
  title: string;
  poster?: string;
  /** Set for Mux streams; other URLs are played as files. */
  mux?: boolean;
  kind?: "video" | "audio";
  orientation?: "landscape" | "portrait";
  className?: string;
  /** For callers that drive the player, such as timestamp links. */
  playerRef?: RefObject<MuxPlayerElement | null>;
  onTime?: (seconds: number) => void;
  onPlayingChange?: (playing: boolean) => void;
};

/** The site's player: a branded cover until first play, then the Mux Player controls in brand colours. */
export function VideoPlayer({ url, title, poster, mux = false, kind = "video", orientation = "landscape", className, playerRef, onTime, onPlayingChange }: Props) {
  const t = useTranslations("watch");
  const own = useRef<MuxPlayerElement>(null);
  const player = playerRef ?? own;
  const [started, setStarted] = useState(false);
  const audio = kind === "audio";
  // The player reads the type from the extension and only knows m3u8 and mp4; Cloudinary serves any upload as mp4.
  const source = mux ? { playbackId: url.split("/").pop()!.replace(".m3u8", "") } : { src: url.replace(/(res\.cloudinary\.com\/.*\/video\/upload\/.*)\.\w+$/, "$1.mp4") };
  const controls = {
    ...source,
    title,
    ref: player,
    streamType: "on-demand" as const,
    accentColor: "var(--primary)",
    disableTracking: true,
    disableCookies: true,
    onPlay: () => {
      setStarted(true);
      onPlayingChange?.(true);
    },
    onPause: () => onPlayingChange?.(false),
    onEnded: () => onPlayingChange?.(false),
    onTimeUpdate: () => onTime?.(player.current?.currentTime ?? 0),
  };

  // Audio keeps its cover above the control bar (A-07).
  if (audio) {
    return (
      <div className={cn("overflow-hidden rounded-3xl border border-foreground/10 bg-card shadow-2xl shadow-black/40", className)}>
        {poster && (
          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
          <img src={poster} alt="" className="aspect-video w-full object-cover" />
        )}
        <MuxPlayer {...controls} audio className="block w-full" />
      </div>
    );
  }

  return (
    <div className={cn("relative isolate overflow-hidden rounded-3xl border border-foreground/10 bg-card shadow-2xl shadow-black/40", orientation === "portrait" ? "mx-auto aspect-9/16 max-h-[80dvh] w-full max-w-sm" : "aspect-video w-full", className)}>
      <MuxPlayer {...controls} poster={poster} playsInline className="absolute inset-0 size-full" />
      {!started && (
        <Button
          variant="ghost"
          onClick={() => void player.current?.play()}
          aria-label={`${t("play")}: ${title}`}
          className="group absolute inset-0 z-10 size-full rounded-none p-0 hover:bg-transparent dark:hover:bg-transparent"
        >
          {poster && (
            // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
            <img src={poster} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
          )}
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
          <span aria-hidden className="relative grid size-16 place-items-center sm:size-24 rounded-full bg-primary text-primary-foreground transition-transform duration-300 motion-safe:group-hover:scale-110">
            <span className="absolute inset-0 rounded-full border-2 border-primary motion-safe:animate-ping" />
            <PlayIcon className="size-6 fill-current sm:size-9" />
          </span>
          <span aria-hidden className={cn("absolute start-6 end-6 bottom-5 text-start font-bold whitespace-normal text-white", orientation === "portrait" ? "line-clamp-2 text-base" : "line-clamp-1 text-lg sm:text-2xl")}>{title}</span>
        </Button>
      )}
    </div>
  );
}
