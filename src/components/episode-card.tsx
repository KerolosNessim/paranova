import { useTranslations } from "next-intl";
import { PlayIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";

export type Episode = { id: string; title: string; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null; season_number: number | null; episode_number: number | null };

/** A stable waveform per episode, drawn from its id. Decoration, not the real audio. */
const wave = (id: string) => Array.from({ length: 36 }, (_, i) => 20 + ((id.charCodeAt(i % id.length) * (i + 7)) % 80));

/** A podcast episode as a record: the disc turns and the waveform lights while pointed at. */
export function EpisodeCard({ item, show }: { item: Episode; show?: string }) {
  const t = useTranslations("home");

  return (
    <Link href={`/watch/${item.id}`} className="group block h-full rounded-[2rem] outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring">
      <Card className="h-full items-center gap-3 rounded-[2rem] px-5 py-6 text-center ring-inset transition-shadow duration-300 group-hover:ring-primary/50">
        <div data-disc aria-hidden className="relative w-full max-w-56">
          {/* The record turns only while pointed at, and holds its angle when let go. */}
          <div className="relative aspect-square overflow-hidden rounded-full bg-muted ring-8 ring-background motion-safe:animate-[spin_9s_linear_infinite] [animation-play-state:paused] group-hover:[animation-play-state:running] group-focus-visible:[animation-play-state:running]">
            {item.cover_url && (
              // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
              <img src={item.cover_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
            )}
            {[12, 24].map((inset) => (
              <span key={inset} className="absolute rounded-full border border-foreground/20" style={{ inset: `${inset}%` }} />
            ))}
          </div>
          <span className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-card transition-transform duration-300 motion-safe:group-hover:scale-110">
            <PlayIcon className="size-6 fill-current" />
          </span>
        </div>

        <p className="mt-3 min-h-5 text-sm font-semibold text-primary">{show}</p>
        <h3 lang={item.language} dir="auto" className="line-clamp-2 text-xl font-bold leading-normal">{item.title}</h3>

        <span aria-hidden dir="ltr" className="mt-auto flex h-9 w-full items-center justify-center gap-[3px]">
          {wave(item.id).map((height, i) => (
            <span key={i} className="w-[3px] shrink-0 rounded-full bg-muted-foreground/40 transition-colors duration-300 group-hover:bg-primary motion-safe:group-hover:animate-eq group-focus-visible:bg-primary motion-safe:group-focus-visible:animate-eq" style={{ height: `${height}%`, animationDelay: `${i * -0.11}s`, transitionDelay: `${i * 12}ms` }} />
          ))}
        </span>
        <p className="text-sm text-muted-foreground">
          {item.season_number != null && item.episode_number != null && <>{t("seasonEpisode", { season: item.season_number, episode: item.episode_number })} · </>}
          {item.duration_seconds != null && <bdi dir="ltr">{formatDuration(item.duration_seconds)}</bdi>}
        </p>
      </Card>
    </Link>
  );
}
