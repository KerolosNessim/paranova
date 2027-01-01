import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { arch, StoryCard, type Story } from "@/components/story-card";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { groupStories } from "../group";

type Show = { name_ar: string; name_en: string; description_ar: string | null; description_en: string | null };
type Row = Story & { show_id: string | null; shows: Show | null };

/** Published history stories, one thread of time per series. */
export async function HistoryView({ series }: { series?: string }) {
  const [t, home, nav, locale] = await Promise.all([getTranslations("catalog"), getTranslations("home"), getTranslations("nav"), getLocale()]);
  const lang = locale === "en" ? "en" : "ar";
  const { data } = await (await createSupabase())
    .from("contents")
    .select("id, title, language, cover_url, duration_seconds, episode_number, show_id, shows(name_ar, name_en, description_ar, description_en)")
    .eq("status", "published")
    .eq("type", "history")
    .order("published_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();
  const all = data ?? [];
  const shows = [...new Map(all.flatMap((s) => (s.show_id && s.shows ? [[s.show_id, s.shows] as const] : [])))];
  const stories = series ? all.filter((s) => s.show_id === series) : all;

  return (
    <main className="min-h-dvh px-[4vw] pt-24 pb-20">
      <Reveal>
        <PageHeader
          title={nav("history")}
          lead={home("historyLead")}
          count={t("storyCount", { count: stories.length })}
          art={
            // Gateways one inside the other, with the sun coming up in the last.
            <div className="relative h-48 w-40 overflow-hidden rounded-t-full">
              {["inset-0", "inset-x-4 top-4 bottom-0", "inset-x-8 top-8 bottom-0"].map((place) => (
                <span key={place} className={cn("absolute rounded-t-full border-2 border-b-0 border-primary/60", place)} />
              ))}
              <span className="absolute inset-x-12 bottom-0 aspect-square translate-y-1/3 rounded-full bg-primary motion-safe:animate-rise" />
              <span className="absolute inset-x-0 bottom-0 h-px bg-primary" />
            </div>
          }
        />

        {shows.length > 1 && (
          <nav aria-label={t("series")} className="mb-10 flex flex-wrap gap-2">
            {[undefined, ...shows.map(([id]) => id)].map((id) => (
              <Link key={id ?? "all"} href={id ? `/history?series=${id}` : "/history"} scroll={false} aria-current={id === series ? "page" : undefined} className={cn(buttonVariants({ variant: id === series ? "default" : "outline" }), "rounded-full px-5")}>
                {id ? shows.find(([key]) => key === id)![1][`name_${lang}`] : t("allSeries")}
              </Link>
            ))}
          </nav>
        )}

        {stories.length === 0 ? (
          <div className="grid justify-items-center gap-6 py-10 text-center">
            <span aria-hidden className={cn(arch, "block aspect-4/5 w-40 border border-dashed border-primary/50")} />
            <p className="text-muted-foreground">{t("noStories")}</p>
          </div>
        ) : (
          groupStories(stories).map(({ showId, stories: list }) => {
            const info = shows.find(([id]) => id === showId)?.[1];
            const name = info?.[`name_${lang}`] ?? t("singleStories");
            const about = info?.[`description_${lang}`];
            return (
              <section key={showId ?? "none"} aria-label={name} className="mb-16">
                <h2 className="text-xl font-bold">{name}</h2>
                {about && <p className="mt-1 max-w-2xl text-muted-foreground">{about}</p>}
                <ul className="-mx-3 mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-y-10">
                  {list.map((story) => (
                    <li key={story.id} data-card className="px-3">
                      <StoryCard item={story} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </Reveal>
    </main>
  );
}
