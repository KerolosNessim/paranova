import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "lucide-react";
import { ClapperCard } from "@/components/clapper-card";
import { EpisodeCard } from "@/components/episode-card";
import { FilmCard } from "@/components/film-card";
import { Reveal } from "@/components/reveal";
import { StoryCard } from "@/components/story-card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { createSupabase } from "@/lib/supabase";
import { nextStories, previousEpisodes } from "../previous";
import { ViewCounter } from "./view-counter";
import { WatchStage } from "./watch-stage";

type Row = {
  id: string;
  type: "documentary" | "podcast" | "sketch" | "history";
  title: string;
  description: string | null;
  language: "ar" | "en";
  cover_url: string | null;
  duration_seconds: number | null;
  production_year: number | null;
  season_number: number | null;
  episode_number: number | null;
  show_id: string | null;
  orientation: "landscape" | "portrait";
  media_url: string | null;
  media_kind: "video" | "audio";
  media_source: "cloudinary" | "mux";
  credits: { person_name: string; role: "director" | "camera" | "editing" | "writing" }[];
  timestamps: { time_seconds: number; label: string }[];
  shows: { name_ar: string; name_en: string } | null;
};

const listing = { documentary: ["/documentaries", "documentaries", "moreFilms"], podcast: ["/podcasts", "podcasts", "previous"], sketch: ["/sketches", "sketches", "moreSketches"], history: ["/history", "history", "moreStories"] } as const;

/** One published item, staged by its type, with more of the same below (FR-D-02, FR-P-02..04, FR-S-03). */
export async function Watch({ id }: { id: string }) {
  const [t, home, nav, locale] = await Promise.all([getTranslations("watch"), getTranslations("home"), getTranslations("nav"), getLocale()]);
  const lang = locale === "en" ? "en" : "ar";
  const supabase = await createSupabase();
  const { data } = await supabase
    .from("contents")
    .select("*, credits(person_name, role), timestamps(time_seconds, label), shows(name_ar, name_en)")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (!data) notFound();
  const c = data as Row;

  const { data: others } = await supabase
    .from("contents")
    .select("id, type, title, description, language, cover_url, duration_seconds, production_year, season_number, episode_number, show_id, shows(name_ar, name_en)")
    .eq("status", "published")
    .eq("type", c.type)
    .neq("id", c.id)
    .order("published_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();
  // Podcasts link back through their own show only (FR-P-04).
  const related = (c.type === "podcast" ? previousEpisodes(c, (others ?? []).filter((o) => c.show_id && o.show_id === c.show_id)) : c.type === "history" ? nextStories(c, others ?? []) : (others ?? [])).slice(0, 4);

  const [href, key, moreKey] = listing[c.type];
  const show = c.shows?.[`name_${lang}`];
  const poster = c.cover_url ?? undefined;
  const topics = [...c.timestamps].sort((a, b) => a.time_seconds - b.time_seconds);

  const info = (
    <article data-card className="grid content-start gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{home(`types.${c.type}`)}</Badge>
        {c.season_number != null && c.episode_number != null && <Badge variant="outline">{home("seasonEpisode", { season: c.season_number, episode: c.episode_number })}</Badge>}
        {c.type === "history" && c.episode_number != null && <Badge variant="outline">{home("episode", { episode: c.episode_number })}</Badge>}
        {c.production_year && <Badge variant="outline">{c.production_year}</Badge>}
        {c.duration_seconds != null && <Badge variant="outline"><bdi dir="ltr">{formatDuration(c.duration_seconds)}</bdi></Badge>}
      </div>
      {show && <p className="font-semibold text-primary">{show}</p>}
      <h1 lang={c.language} dir="auto" className="text-2xl leading-normal font-bold">{c.title}</h1>
      {c.description && <p lang={c.language} dir="auto" className="max-w-[65ch] leading-loose whitespace-pre-line text-muted-foreground">{c.description}</p>}
    </article>
  );

  // Credits laid out like the end of a film: role on one side of the line, name on the other.
  const credits = c.credits.length > 0 && (
    <section data-card aria-labelledby="credits-heading" className="rounded-3xl border border-foreground/10 bg-card px-6 py-8 text-center">
      <h2 id="credits-heading" className="mb-5 text-lg font-bold">{t("credits")}</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
        {c.credits.map((person, i) => (
          <div key={i} className="contents">
            <dt className="text-end text-muted-foreground">{t(`roles.${person.role}`)}</dt>
            <dd className="text-start font-bold"><bdi>{person.person_name}</bdi></dd>
          </div>
        ))}
      </dl>
    </section>
  );

  return (
    <main className="relative isolate min-h-dvh overflow-hidden px-[4vw] pt-24 pb-20">
      {/* The projector's light: the cover, blurred, spilling behind the screen. */}
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
        <img src={poster} alt="" aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[34rem] w-full scale-110 object-cover opacity-25 blur-3xl [mask-image:linear-gradient(black_40%,transparent)]" />
      )}
      <ViewCounter id={c.id} />
      <Reveal className="mx-auto max-w-6xl">
        <Link href={href} className="mb-4 inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowRightIcon aria-hidden className="size-4 ltr:-scale-x-100" />
          {nav(key)}
        </Link>

        {/* Keyed so moving to another item starts a fresh player. */}
        <WatchStage key={c.id} url={c.media_url} title={c.title} poster={poster} mux={c.media_source === "mux"} kind={c.media_kind} orientation={c.orientation} clapper={c.type === "sketch"} topics={topics} aside={credits}>
          {info}
        </WatchStage>

        {related.length > 0 && (
          <section aria-labelledby="more-heading" className="mt-20">
            <h2 id="more-heading" className="mb-8 text-2xl font-bold">{t(moreKey)}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-x-6 gap-y-10">
              {related.map((item) => (
                <li key={item.id} data-card>
                  {item.type === "documentary" ? <FilmCard film={item} /> : item.type === "podcast" ? <EpisodeCard item={item} show={item.shows?.[`name_${lang}`]} /> : item.type === "sketch" ? <ClapperCard item={item} show={item.shows?.[`name_${lang}`]} /> : <StoryCard item={item} show={item.shows?.[`name_${lang}`]} />}
                </li>
              ))}
            </ul>
          </section>
        )}
      </Reveal>
    </main>
  );
}
