import { getLocale, getTranslations } from "next-intl/server";
import { EpisodeCard, type Episode } from "@/components/episode-card";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { groupEpisodes } from "../group";

type Show = { name_ar: string; name_en: string; description_ar: string | null; description_en: string | null };
type Row = Episode & { show_id: string | null; shows: Show | null };

const BARS = [0.35, 0.7, 0.5, 1, 0.6, 0.85, 0.4, 0.95, 0.55, 0.75, 0.3];

/** Published episodes grouped by show and season, optionally one show at a time. */
export async function PodcastsView({ show }: { show?: string }) {
  const [t, home, nav, locale] = await Promise.all([getTranslations("catalog"), getTranslations("home"), getTranslations("nav"), getLocale()]);
  const lang = locale === "en" ? "en" : "ar";
  const { data } = await (await createSupabase())
    .from("contents")
    .select("id, title, language, cover_url, duration_seconds, season_number, episode_number, show_id, shows(name_ar, name_en, description_ar, description_en)")
    .eq("status", "published")
    .eq("type", "podcast")
    .order("published_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();
  const all = data ?? [];
  const shows = [...new Map(all.flatMap((e) => (e.show_id && e.shows ? [[e.show_id, e.shows] as const] : [])))];
  const episodes = show ? all.filter((e) => e.show_id === show) : all;

  return (
    <main className="min-h-dvh px-[4vw] pt-24 pb-20">
      <Reveal>
        <PageHeader
          title={nav("podcasts")}
          lead={home("podLead")}
          count={t("episodeCount", { count: episodes.length })}
          art={
            <span className="flex h-32 items-center gap-2">
              {BARS.map((height, i) => (
                <span key={i} className="w-2.5 rounded-full bg-primary motion-safe:animate-eq" style={{ height: `${height * 100}%`, animationDelay: `${i * -0.19}s` }} />
              ))}
            </span>
          }
        />

        {shows.length > 1 && (
          <nav aria-label={t("show")} className="mb-10 flex flex-wrap gap-2">
            {[undefined, ...shows.map(([id]) => id)].map((id) => (
              <Link key={id ?? "all"} href={id ? `/podcasts?show=${id}` : "/podcasts"} scroll={false} aria-current={id === show ? "page" : undefined} className={cn(buttonVariants({ variant: id === show ? "default" : "outline" }), "rounded-full px-5")}>
                {id ? shows.find(([key]) => key === id)![1][`name_${lang}`] : t("allShows")}
              </Link>
            ))}
          </nav>
        )}

        {episodes.length === 0 ? (
          <p className="text-muted-foreground">{t("noEpisodes")}</p>
        ) : (
          groupEpisodes(episodes).map(({ showId, seasons }) => {
            const info = shows.find(([id]) => id === showId)?.[1];
            const name = info?.[`name_${lang}`] ?? t("otherEpisodes");
            const about = info?.[`description_${lang}`];
            return (
              <section key={showId ?? "none"} aria-label={name} className="mb-14">
                <h2 className="text-2xl font-bold sm:text-3xl">{name}</h2>
                {about && <p className="mt-1 max-w-2xl text-muted-foreground">{about}</p>}
                {seasons.map(({ season, episodes: list }) => (
                  <div key={season ?? "none"} className="mt-6">
                    {season != null && (
                      <p className="mb-4 flex items-center gap-4 text-sm font-semibold text-primary">
                        {t("season", { season })}
                        <span aria-hidden className="h-px flex-1 bg-border" />
                      </p>
                    )}
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-5">
                      {list.map((episode) => (
                        <li key={episode.id} data-card>
                          <EpisodeCard item={episode} show={info?.[`name_${lang}`]} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            );
          })
        )}
      </Reveal>
    </main>
  );
}
