"use client";

import { Fragment, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { EpisodeCard } from "@/components/episode-card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Item } from "../queries";

const arrow = "static inset-auto m-0 size-12 rounded-full";
const HEADER_BARS = [0.5, 0.85, 0.35, 1, 0.6, 0.9, 0.45];

export function Podcasts({ items }: { items: Item[] }) {
  const t = useTranslations("home");
  const nav = useTranslations("nav");
  const locale = useLocale() === "en" ? "en" : "ar";
  const rtl = locale === "ar";
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        if (!scope.current) return; // an empty section renders nothing
        const head = scope.current.querySelector("header")!;
        gsap
          .timeline({ scrollTrigger: { trigger: head, start: "top 85%", once: true }, defaults: { ease: "expo.out" } })
          .from("[data-word]", { yPercent: 115, rotation: rtl ? -7 : 7, duration: 0.95, stagger: 0.06 })
          .from("[data-eq]", { autoAlpha: 0, scaleY: 0, duration: 0.6, stagger: 0.05 }, 0.2)
          .from("[data-lead]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.3);

        // Records roll in from the end side, turning as they arrive.
        const shelf = { trigger: "[data-shelf]", start: "top 85%", once: true };
        gsap.from("[data-episode]", { autoAlpha: 0, x: rtl ? -90 : 90, duration: 1, stagger: 0.12, ease: "expo.out", scrollTrigger: shelf });
        gsap.from("[data-disc]", { rotation: rtl ? -140 : 140, duration: 1.4, stagger: 0.12, ease: "expo.out", scrollTrigger: shelf });
      });
    },
    { scope },
  );

  if (items.length === 0) return null;

  return (
    <section ref={scope} aria-labelledby="podcasts-heading" className="px-[4vw] pt-24 pb-4">
      <Carousel opts={{ align: "start", containScroll: "trimSnaps", direction: rtl ? "rtl" : "ltr" }}>
        <header className="mb-10 flex flex-wrap items-end gap-x-6 gap-y-4">
          <div className="me-auto grid gap-3">
            <div className="flex items-center gap-4">
              <h2 id="podcasts-heading" className="text-[length:clamp(2.5rem,7vw,5rem)] font-bold leading-[1.2]">
                {nav("podcasts").split(" ").map((word, i) => (
                  <Fragment key={i}>
                    <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                      <span data-word className="inline-block">{word}</span>
                    </span>{" "}
                  </Fragment>
                ))}
              </h2>
              <span aria-hidden className="flex h-10 items-center gap-1 sm:h-14">
                {HEADER_BARS.map((height, i) => (
                  <span key={i} data-eq className="flex h-full items-center">
                    <span className="w-1.5 rounded-full bg-primary motion-safe:animate-eq" style={{ height: `${height * 100}%`, animationDelay: `${i * -0.23}s` }} />
                  </span>
                ))}
              </span>
            </div>
            <p data-lead className="max-w-xl text-muted-foreground sm:text-lg">{t("podLead")}</p>
          </div>
          <div className="flex gap-2">
            <CarouselPrevious aria-label={t("previous")} className={arrow} />
            <CarouselNext aria-label={t("next")} className={arrow} />
          </div>
        </header>

        <CarouselContent data-shelf className="-ms-5 py-2">
          {items.map((item) => {
            const show = item.shows?.[`name_${locale}`];
            return (
              <CarouselItem key={item.id} aria-label={item.title} className="basis-[clamp(250px,78vw,330px)] ps-5">
                <div data-episode className="h-full">
                  <EpisodeCard item={item} show={show} />
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
