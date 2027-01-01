"use client";

import { Fragment, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpLeftIcon, ArrowUpRightIcon, CheckIcon, ClapperboardIcon, FilmIcon, LandmarkIcon, MicIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { Item } from "../queries";

const ICONS = { documentary: FilmIcon, podcast: MicIcon, sketch: ClapperboardIcon, history: LandmarkIcon };
const DOTS = ["bg-primary", "bg-foreground", "bg-muted-foreground"];

/** The newest five as a bento: one lead, one beside it, three underneath. */
export function Latest({ items }: { items: Item[] }) {
  const t = useTranslations("home");
  const roles = useTranslations("watch.roles");
  const locale = useLocale() === "en" ? "en" : "ar";
  const Arrow = locale === "ar" ? ArrowUpLeftIcon : ArrowUpRightIcon;
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const once = (trigger: Element) => ({ trigger, start: "top 82%", once: true });
        const head = scope.current!.querySelector("header")!;
        gsap
          .timeline({ scrollTrigger: once(head), defaults: { ease: "expo.out" } })
          .from("[data-word]", { yPercent: 115, rotation: locale === "ar" ? -7 : 7, duration: 0.95, stagger: 0.06 })
          .from("[data-line]", { scaleX: 0, duration: 0.9 }, 0.2)
          .from("[data-lead]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.3);

        // Cards that scroll in together arrive one after the other: card, then its picture wipes open, then the chips.
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        gsap.set(cards, { autoAlpha: 0, y: 56 });
        ScrollTrigger.batch(cards, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            batch.forEach((card, i) => {
              gsap
                .timeline({ delay: i * 0.12, defaults: { ease: "expo.out" } })
                .to(card, { autoAlpha: 1, y: 0, duration: 0.9 })
                .fromTo(card.querySelectorAll("[data-frame]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0.15)
                .from(card.querySelectorAll("[data-chip]"), { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.07 }, 0.4);
            }),
        });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="latest-heading" className="px-[4vw] pt-20 pb-4">
      <header className="mb-10 grid justify-items-center gap-3 text-center">
        <h2 id="latest-heading" className="text-[length:clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1.3]">
          {t("latest").split(" ").map((word, i) => (
            <Fragment key={i}>
              <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                <span data-word className="inline-block">{word}</span>
              </span>{" "}
            </Fragment>
          ))}
        </h2>
        <span data-line aria-hidden className="h-1 w-24 rounded-full bg-primary" />
        <p data-lead className="max-w-xl text-muted-foreground sm:text-lg">{t("latestLead")}</p>
      </header>

      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {items.slice(0, 5).map((item, i) => {
          const lead = i === 0;
          const Icon = ICONS[item.type];
          const show = item.shows?.[`name_${locale}`];
          const chips = [
            t(`types.${item.type}`),
            item.duration_seconds != null && <bdi dir="ltr">{formatDuration(item.duration_seconds)}</bdi>,
            item.language === "ar" ? "العربية" : "English",
            item.production_year,
            show,
          ].filter(Boolean);
          const picture = (
            <div data-frame className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
              {item.cover_url && (
                // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
                <img src={item.cover_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 motion-safe:group-hover/item:scale-105" />
              )}
            </div>
          );

          return (
            <li key={item.id} data-card className={cn("group/item", lead ? "md:col-span-2 lg:col-span-4" : "lg:col-span-2")}>
              <Card
                className={cn(
                  "relative h-full gap-4 rounded-2xl p-5 transition-[translate,box-shadow] duration-300 sm:p-7 motion-safe:group-hover/item:-translate-y-1 group-hover/item:ring-primary/50 group-focus-within/item:ring-2 group-focus-within/item:ring-ring",
                  lead && "bg-[radial-gradient(55%_60%_at_0%_0%,color-mix(in_oklab,var(--primary)_28%,transparent),transparent)] ring-primary/30",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <span aria-hidden className={cn("grid size-12 place-items-center rounded-xl", lead ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")}>
                    <Icon className="size-6" />
                  </span>
                  <span aria-hidden className={cn("grid size-10 place-items-center rounded-full transition-colors duration-300", lead ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary group-hover/item:bg-primary group-hover/item:text-primary-foreground")}>
                    <Arrow className="size-4" />
                  </span>
                </div>

                <h3 lang={item.language} dir="auto" className={cn("text-start font-bold leading-normal", lead ? "text-xl" : "text-lg")}>
                  {/* The title link covers the whole card. */}
                  <Link href={`/watch/${item.id}`} className="outline-none after:absolute after:inset-0 after:z-10">{item.title}</Link>
                </h3>
                {item.description && (
                  <p lang={item.language} dir="auto" className={cn("leading-loose text-muted-foreground", lead ? "line-clamp-3 text-base" : "line-clamp-2")}>{item.description}</p>
                )}

                <div className={cn("mt-auto grid gap-4", lead && "lg:grid-cols-[1fr_1.15fr] lg:items-end lg:gap-6")}>
                  <div className="grid content-end gap-4">
                    {lead && !!item.credits?.length && (
                      <ul className="grid gap-3">
                        {item.credits.slice(0, 4).map((c) => (
                          <li key={`${c.role}-${c.person_name}`} data-chip className="flex items-center gap-2 text-base">
                            <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><CheckIcon className="size-3" /></span>
                            <span>{roles(c.role)}: <bdi>{c.person_name}</bdi></span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <ul className="flex flex-wrap gap-2">
                      {chips.map((chip, n) => (
                        <li key={n} data-chip>
                          <Badge variant="outline" className="h-auto gap-2 px-3 py-1 text-sm">
                            <span aria-hidden className={cn("size-2 rounded-full", DOTS[n % DOTS.length])} />
                            {chip}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {picture}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
