import { PlayIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";

const sprockets = "mx-2 my-2 block h-2.5 bg-[linear-gradient(90deg,transparent_8px,var(--background)_8px_20px,transparent_20px)] bg-[length:28px_100%] motion-safe:group-hover:animate-reel motion-safe:group-focus-visible:animate-reel";

export type Film = { id: string; title: string; description: string | null; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null; production_year: number | null };

/** A documentary as a frame cut from a film strip. */
export function FilmCard({ film }: { film: Film }) {
  return (
    <Link href={`/watch/${film.id}`} className="group block h-full rounded-2xl outline-offset-4 transition-[translate] duration-300 focus-visible:outline-2 focus-visible:outline-ring motion-safe:hover:-translate-y-2">
      <Card className="h-full gap-0 rounded-2xl py-0 ring-inset transition-shadow duration-300 group-hover:ring-primary/60">
        <span aria-hidden className={sprockets} />
        <div className="relative mx-2 aspect-video overflow-hidden rounded-lg bg-muted">
          {film.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
            <img src={film.cover_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-110" />
          )}
          <span aria-hidden className="absolute inset-0 m-auto grid size-16 scale-75 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-[opacity,scale] duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
            <PlayIcon className="size-6 fill-current" />
          </span>
          {film.duration_seconds != null && (
            <bdi dir="ltr" className="absolute end-2 bottom-2 rounded-full bg-background/70 px-3 py-0.5 text-sm font-semibold backdrop-blur-md">{formatDuration(film.duration_seconds)}</bdi>
          )}
        </div>
        <span aria-hidden className={sprockets} />
        <div className="grid content-start gap-2 px-5 pt-1 pb-5">
          {film.production_year && <p className="text-sm font-semibold text-primary"><bdi>{film.production_year}</bdi></p>}
          <h3 lang={film.language} dir="auto" className="line-clamp-2 text-xl leading-normal font-bold">{film.title}</h3>
          {film.description && <p lang={film.language} dir="auto" className="line-clamp-2 text-muted-foreground">{film.description}</p>}
        </div>
      </Card>
    </Link>
  );
}
