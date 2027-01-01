import { useTranslations } from "next-intl";
import { LandmarkIcon, PlayIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export type Story = { id: string; title: string; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null; episode_number: number | null };

/** A semicircular top on a 4:5 box, with barely rounded feet. */
export const arch = "rounded-[50%_50%_var(--radius-lg)_var(--radius-lg)/40%_40%_var(--radius-lg)_var(--radius-lg)]";

/**
 * A story seen through a gateway, standing on the thread of time.
 * The thread reaches 0.75rem past the card on both sides, so neighbours in a list with that padding join up.
 */
export function StoryCard({ item, show }: { item: Story; show?: string }) {
  const t = useTranslations("home");

  return (
    <Link href={`/watch/${item.id}`} className="group block rounded-lg text-center outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">
      <div data-arch className={cn(arch, "border border-primary/40 bg-card p-2 transition-[translate,border-color] duration-300 group-hover:border-primary motion-safe:group-hover:-translate-y-2")}>
        <div className={cn(arch, "relative aspect-4/5 overflow-hidden bg-muted")}>
          {item.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
            <img src={item.cover_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-110" />
          )}
          <span aria-hidden className="absolute inset-0 m-auto grid size-16 scale-75 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-[opacity,scale] duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
            <PlayIcon className="size-6 fill-current" />
          </span>
        </div>
      </div>

      <div aria-hidden className="relative flex h-16 items-center justify-center">
        <span data-thread className="absolute -inset-x-3 top-1/2 h-px bg-primary/50" />
        <span className="relative grid size-9 rotate-45 place-items-center rounded-md border border-primary bg-background text-primary ring-4 ring-background transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
          <span className="-rotate-45 text-sm font-bold">{item.episode_number ?? <LandmarkIcon className="size-4" />}</span>
        </span>
      </div>

      {item.episode_number != null && <span className="sr-only">{t("episode", { episode: item.episode_number })}</span>}
      <h3 lang={item.language} dir="auto" className="line-clamp-2 text-lg leading-normal font-bold">{item.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {show}
        {show && item.duration_seconds != null && " · "}
        {item.duration_seconds != null && <bdi dir="ltr">{formatDuration(item.duration_seconds)}</bdi>}
      </p>
    </Link>
  );
}
