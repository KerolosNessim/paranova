import { getLocale, getTranslations } from "next-intl/server";
import { ArrowUpRightIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VideoPlayer } from "@/components/video-player";
import { createSupabase, getSettings } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type { Member, Settings } from "../types";

/** Promo, story, vision, team and links (FR-A-01, FR-A-02). */
export async function AboutView() {
  const t = await getTranslations("about");
  const locale = (await getLocale()) === "en" ? "en" : "ar";
  const settings = (await getSettings()) as Settings;
  const { data } = await (await createSupabase()).from("team_members").select("*").order("sort_order").overrideTypes<Member[], { merge: false }>();
  const team = data ?? [];
  const social = Object.entries(settings.social ?? {}).filter(([, value]) => value);

  return (
    <main className="min-h-dvh px-[4vw] pt-24 pb-20">
      <Reveal>
        <PageHeader
          title={t("heading")}
          lead={settings.about?.intro?.[locale] ?? ""}
          count={team.length ? t("memberCount", { count: team.length }) : undefined}
          art={
            // The team's faces, overlapping.
            <div className="flex">
              {team.slice(0, 4).map((m) =>
                m.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
                  <img key={m.id} src={m.photo_url} alt="" className="size-28 rounded-full object-cover ring-4 ring-primary not-first:-ms-8" />
                ) : null,
              )}
            </div>
          }
        />

        {settings.promo?.url && (
          <section data-card aria-label={t("promo")} className="mx-auto max-w-5xl">
            <VideoPlayer url={settings.promo.url} poster={settings.promo.poster ?? undefined} title={t("promo")} />
          </section>
        )}

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {(["story", "vision"] as const).map((key) =>
            settings.about?.[key]?.[locale] ? (
              <section key={key} data-card className="relative isolate overflow-hidden rounded-3xl border border-foreground/10 bg-card p-8 sm:p-10">
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-primary" />
                <h2 className="text-xl font-bold">{t(key)}</h2>
                <p className="mt-4 leading-loose whitespace-pre-line text-muted-foreground">{settings.about[key][locale]}</p>
              </section>
            ) : null,
          )}
        </div>

        {team.length > 0 && (
          <section aria-labelledby="team-heading" className="mt-20">
            <h2 id="team-heading" className="mb-8 text-2xl font-bold">{t("team")}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-6">
              {team.map((m) => (
                <li key={m.id} data-card>
                  <Card className="group h-full gap-0 rounded-3xl py-0 ring-inset transition-[translate] duration-300 motion-safe:hover:-translate-y-2">
                    <div className="relative aspect-4/5 overflow-hidden bg-muted">
                      {m.photo_url && (
                        // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
                        <img src={m.photo_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover grayscale transition-[filter,scale] duration-500 group-hover:grayscale-0 motion-safe:group-hover:scale-105" />
                      )}
                      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent to-55%" />
                      <div className="absolute inset-x-0 bottom-0 grid gap-1 p-5 text-white">
                        <h3 className="text-lg leading-normal font-bold">{m[`name_${locale}`]}</h3>
                        {m[`role_${locale}`] && <p className="w-fit rounded-full bg-primary px-3 py-0.5 text-sm font-semibold text-primary-foreground">{m[`role_${locale}`]}</p>}
                      </div>
                    </div>
                    {m[`bio_${locale}`] && <p className="px-5 py-4 text-muted-foreground">{m[`bio_${locale}`]}</p>}
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        )}

        {social.length > 0 && (
          <section data-card aria-labelledby="contact-heading" className="relative isolate mt-20 grid justify-items-center gap-6 overflow-hidden rounded-3xl border border-foreground/10 bg-card px-6 py-14 text-center">
            <span aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_50%_110%,var(--primary),transparent)] opacity-30" />
            <h2 id="contact-heading" className="text-2xl font-bold">{t("contact")}</h2>
            <ul className="flex flex-wrap justify-center gap-3">
              {social.map(([key, value]) => (
                <li key={key}>
                  <a href={key === "email" ? `mailto:${value}` : value} {...(key !== "email" && { target: "_blank", rel: "noreferrer" })} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-6")}>
                    {t(`social.${key as "email"}`)}
                    <ArrowUpRightIcon className="rtl:-scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Reveal>
    </main>
  );
}
