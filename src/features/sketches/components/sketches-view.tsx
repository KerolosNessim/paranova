import { getLocale, getTranslations } from "next-intl/server";
import { ClapperCard, stripes } from "@/components/clapper-card";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type Row = { id: string; title: string; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null; show_id: string | null; shows: { name_ar: string; name_en: string } | null };

/** Published sketches, newest first, filtered by series (FR-S-02, A-09). */
export async function SketchesView({ series }: { series?: string }) {
  const [t, home, nav, locale] = await Promise.all([getTranslations("catalog"), getTranslations("home"), getTranslations("nav"), getLocale()]);
  const lang = locale === "en" ? "en" : "ar";
  const { data } = await (await createSupabase())
    .from("contents")
    .select("id, title, language, cover_url, duration_seconds, show_id, shows(name_ar, name_en)")
    .eq("status", "published")
    .eq("type", "sketch")
    .order("published_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();
  const all = data ?? [];
  const shows = [...new Map(all.flatMap((s) => (s.show_id && s.shows ? [[s.show_id, s.shows[`name_${lang}`]] as const] : [])))];
  const sketches = series ? all.filter((s) => s.show_id === series) : all;

  return (
    <main className="min-h-dvh px-[4vw] pt-24 pb-20">
      <Reveal>
        <PageHeader
          title={nav("sketches")}
          lead={home("sketchLead")}
          count={t("sketchCount", { count: sketches.length })}
          art={
            // A large clapperboard that claps once as the page opens.
            <div className="w-56">
              <div className={cn(stripes, "h-8 origin-bottom-left rounded-t-lg [--clap:-18deg] motion-safe:animate-clap motion-safe:[animation-delay:0.6s] rtl:origin-bottom-right rtl:[--clap:18deg]")} />
              <div className={cn(stripes, "h-8 -scale-x-100 border-t-2 border-background")} />
              <div className="h-24 rounded-b-2xl border border-t-0 bg-card" />
            </div>
          }
        />

        {shows.length > 1 && (
          <nav aria-label={t("series")} className="mb-10 flex flex-wrap gap-2">
            {[undefined, ...shows.map(([id]) => id)].map((id) => (
              <Link key={id ?? "all"} href={id ? `/sketches?series=${id}` : "/sketches"} scroll={false} aria-current={id === series ? "page" : undefined} className={cn(buttonVariants({ variant: id === series ? "default" : "outline" }), "rounded-full px-5")}>
                {id ? shows.find(([key]) => key === id)![1] : t("allSeries")}
              </Link>
            ))}
          </nav>
        )}

        {sketches.length === 0 ? (
          <p className="text-muted-foreground">{t("noSketches")}</p>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-x-6 gap-y-10">
            {sketches.map((sketch) => (
              <li key={sketch.id} data-card>
                <ClapperCard item={sketch} show={sketch.shows?.[`name_${lang}`]} />
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </main>
  );
}
