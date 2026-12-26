"use client";

import { useRef, useState } from "react";
import type MuxPlayerElement from "@mux/mux-player";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { VideoPlayer } from "@/components/video-player";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  url: string | null;
  title: string;
  poster?: string;
  mux: boolean;
  kind: "video" | "audio";
  orientation: "landscape" | "portrait";
  clapper?: boolean;
  topics: { time_seconds: number; label: string }[];
  children: React.ReactNode;
  aside?: React.ReactNode;
};

const stripes = "h-6 bg-[repeating-linear-gradient(115deg,var(--primary)_0_18px,var(--foreground)_18px_36px)]";

/** Player and timestamped topics. They share the player, so a topic can seek it (FR-P-02, FR-P-03). */
export function WatchStage({ url, title, poster, mux, kind, orientation, clapper, topics, children, aside }: Props) {
  const t = useTranslations("watch");
  const player = useRef<MuxPlayerElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audio = kind === "audio";
  const current = time > 0 ? topics.findLast((topic) => topic.time_seconds <= time)?.time_seconds : undefined;

  const screen = url ? (
    <VideoPlayer url={url} title={title} poster={audio ? undefined : poster} mux={mux} kind={kind} orientation={orientation} playerRef={player} onTime={setTime} onPlayingChange={setPlaying} />
  ) : (
    <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">{t("noMedia")}</p>
  );

  const chapters = topics.length > 0 && (
    <section aria-labelledby="topics-heading" className="rounded-3xl border border-foreground/10 bg-card p-3">
      <h2 id="topics-heading" className="px-3 py-2 text-lg font-bold">{t("topics")}</h2>
      <ol className="grid gap-1">
        {topics.map((topic) => (
          <li key={topic.time_seconds}>
            <Button
              variant="ghost"
              aria-current={current === topic.time_seconds ? "true" : undefined}
              disabled={!url}
              onClick={() => {
                if (!player.current) return;
                player.current.currentTime = topic.time_seconds;
                void player.current.play();
              }}
              className={cn("h-auto min-h-11 w-full justify-start gap-4 rounded-2xl px-3 py-2 text-start whitespace-normal", current === topic.time_seconds && "bg-primary/15 text-primary")}
            >
              <bdi dir="ltr" className="shrink-0 rounded-full border border-primary/40 px-3 text-sm text-primary">{formatDuration(topic.time_seconds)}</bdi>
              <bdi>{topic.label}</bdi>
            </Button>
          </li>
        ))}
      </ol>
    </section>
  );

  // A record on a turntable: it spins, and the arm comes down, only while the episode plays.
  if (audio) {
    return (
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <div data-card className="grid gap-5 rounded-[2.5rem] border border-foreground/10 bg-card p-6 sm:p-8 lg:sticky lg:top-24">
          <div aria-hidden className="relative mx-auto w-full max-w-xs">
            <div className={cn("relative aspect-square overflow-hidden rounded-full bg-muted ring-[14px] ring-background motion-safe:animate-[spin_6s_linear_infinite]", !playing && "[animation-play-state:paused]")}>
              {poster && (
                // eslint-disable-next-line @next/next/no-img-element -- audio shows its cover (A-07)
                <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
              )}
              {[8, 16, 24, 32].map((inset) => (
                <span key={inset} className="absolute rounded-full border border-foreground/20" style={{ inset: `${inset}%` }} />
              ))}
              <span className="absolute inset-0 m-auto size-16 rounded-full bg-primary ring-8 ring-background" />
              <span className="absolute inset-0 m-auto size-3 rounded-full bg-background" />
            </div>
            <span className={cn("absolute -end-4 -top-1 h-36 w-2 origin-top rounded-full bg-foreground/80 transition-[rotate] duration-700 before:absolute before:-top-3 before:-start-2 before:size-6 before:rounded-full before:border-4 before:border-foreground/80 before:bg-card after:absolute after:-bottom-2 after:-start-1.5 after:h-7 after:w-5 after:rounded-md after:bg-primary", playing ? "rotate-[28deg] rtl:-rotate-[28deg]" : "rotate-0")} />
          </div>
          {screen}
        </div>
        <div className="grid content-start gap-6">
          {children}
          {chapters}
          {aside}
        </div>
      </div>
    );
  }

  const board = (
    <div data-card className={cn(orientation === "portrait" && "w-full max-w-[min(24rem,36dvh)] justify-self-center lg:w-[min(24rem,36dvh)]")}>
      {clapper && (
        <div aria-hidden>
          <div className={cn(stripes, "origin-bottom-left rounded-t-lg [--clap:-10deg] motion-safe:animate-clap motion-safe:[animation-delay:0.6s] rtl:origin-bottom-right rtl:[--clap:10deg]")} />
          <div className={cn(stripes, "mb-3 -scale-x-100 border-t-2 border-background")} />
        </div>
      )}
      {screen}
    </div>
  );

  if (orientation === "portrait") {
    return (
      <div className="grid items-start gap-10 lg:grid-cols-[auto_1fr]">
        {board}
        <div className="grid content-start gap-6">
          {children}
          {chapters}
          {aside}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-10">
      {board}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        {children}
        <div className="grid content-start gap-6">
          {chapters}
          {aside}
        </div>
      </div>
    </div>
  );
}
