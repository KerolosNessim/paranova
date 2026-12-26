import { PlayIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const stripes = "h-6 bg-[repeating-linear-gradient(115deg,var(--primary)_0_18px,var(--foreground)_18px_36px)]";

type Sketch = { id: string; title: string; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null };

/** A sketch as a clapperboard. All one size, so 16:9 and 9:16 covers are cropped to 4:5. */
export function ClapperCard({ item, show }: { item: Sketch; show?: string }) {
  return (
    <Link href={`/watch/${item.id}`} className="group block rounded-2xl outline-offset-4 transition-[translate] duration-300 focus-visible:outline-2 focus-visible:outline-ring motion-safe:hover:-translate-y-2">
      {/* Hinged stick: claps once when pointed at and ends shut, so the board never looks broken. */}
      <div data-stick aria-hidden className="relative z-10 origin-bottom-left rtl:origin-bottom-right">
        <div className={cn(stripes, "origin-bottom-left rounded-t-lg [--clap:-12deg] motion-safe:group-hover:animate-clap motion-safe:group-focus-visible:animate-clap rtl:origin-bottom-right rtl:[--clap:12deg]")} />
      </div>
      <Card className="gap-0 rounded-t-none rounded-b-2xl py-0 ring-inset">
        <div aria-hidden className={cn(stripes, "-scale-x-100 border-t-2 border-background")} />
        <div className="relative aspect-4/5 overflow-hidden bg-muted">
          {item.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
            <img src={item.cover_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-110" />
          )}
          <span aria-hidden className="absolute inset-0 m-auto grid size-16 scale-75 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-[opacity,scale] duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
            <PlayIcon className="size-6 fill-current" />
          </span>
        </div>
        {/* The slate. */}
        <div className="grid gap-1 border-t border-dashed px-4 py-3">
          <h3 lang={item.language} dir="auto" className="line-clamp-2 text-lg leading-normal font-bold">{item.title}</h3>
          <p className="flex justify-between gap-3 text-sm text-muted-foreground">
            <span className="truncate">{show}</span>
            {item.duration_seconds != null && <bdi dir="ltr" className="shrink-0">{formatDuration(item.duration_seconds)}</bdi>}
          </p>
        </div>
      </Card>
    </Link>
  );
}
