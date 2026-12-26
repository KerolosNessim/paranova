import { getTranslations } from "next-intl/server";
import { FilmCard, type Film } from "@/components/film-card";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";


/** Every published documentary, newest first, filtered by year (FR-D-01, FR-D-03). */
export async function DocumentariesView({ year }: { year?: string }) {
  const t = await getTranslations("catalog");
  const home = await getTranslations("home");
  const nav = await getTranslations("nav");
  const { data } = await (await createSupabase())
    .from("contents")
    .select("id, title, description, language, cover_url, duration_seconds, production_year")
    .eq("status", "published")
    .eq("type", "documentary")
    .order("published_at", { ascending: false })
    .overrideTypes<Film[], { merge: false }>();
  const all = data ?? [];
  const years = [...new Set(all.flatMap((f) => (f.production_year ? [f.production_year] : [])))].sort((a, b) => b - a);
  const films = year ? all.filter((f) => String(f.production_year) === year) : all;

  return (
    <main className="min-h-dvh px-[4vw] pt-24 pb-20">
      <Reveal>
        <PageHeader
          title={nav("documentaries")}
          lead={home("docLead")}
          count={home("docCount", { count: films.length })}
          art={
            // A film reel, slowly turning.
            <div className="relative size-40 rounded-full bg-primary ring-8 ring-primary/25 motion-safe:animate-[spin_14s_linear_infinite]">
              {[0, 72, 144, 216, 288].map((angle) => (
                <span key={angle} className="absolute inset-0 m-auto size-10 rounded-full bg-card" style={{ transform: `rotate(${angle}deg) translateY(-3.1rem)` }} />
              ))}
              <span className="absolute inset-0 m-auto size-6 rounded-full bg-card" />
            </div>
          }
        />

        {years.length > 1 && (
          <nav aria-label={t("year")} className="mb-8 flex flex-wrap gap-2">
            {[undefined, ...years.map(String)].map((value) => (
              <Link
                key={value ?? "all"}
                href={value ? `/documentaries?year=${value}` : "/documentaries"}
                aria-current={value === year ? "page" : undefined}
                className={cn(buttonVariants({ variant: value === year ? "default" : "outline" }), "rounded-full px-5")}
              >
                {value ?? t("allYears")}
              </Link>
            ))}
          </nav>
        )}

        {films.length === 0 ? (
          <p className="text-muted-foreground">{t("noFilms")}</p>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-6">
            {films.map((film) => (
              <li key={film.id} data-card>
                <FilmCard film={film} />
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </main>
  );
}
