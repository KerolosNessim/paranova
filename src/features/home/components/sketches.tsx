"use client";

import { Fragment, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ClapperCard } from "@/components/clapper-card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Item } from "../queries";

const arrow = "static inset-auto m-0 size-12 rounded-full";

/** Each sketch is a clapperboard. */
export function Sketches({ items }: { items: Item[] }) {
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
          .from("[data-lead]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.25);

        // Boards drop in with their sticks up, then clap shut one after another.
        const set = { trigger: "[data-set]", start: "top 85%", once: true };
        gsap.from("[data-board]", { autoAlpha: 0, y: 70, rotation: (i) => (i % 2 ? 5 : -5), duration: 0.8, stagger: 0.12, ease: "back.out(1.4)", scrollTrigger: set });
        gsap.from("[data-stick]", { rotation: rtl ? 28 : -28, duration: 0.45, delay: 0.55, stagger: 0.12, ease: "bounce.out", scrollTrigger: set });
      });
    },
    { scope },
  );

  if (items.length === 0) return null;

  return (
    <section ref={scope} aria-labelledby="sketches-heading" className="px-[4vw] pt-24 pb-20">
      <Carousel opts={{ align: "start", containScroll: "trimSnaps", dragFree: true, direction: rtl ? "rtl" : "ltr" }}>
        <header className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
          <div className="me-auto grid gap-3">
            <h2 id="sketches-heading" className="text-[length:clamp(2.5rem,7vw,5rem)] font-bold leading-[1.2]">
              {nav("sketches").split(" ").map((word, i) => (
                <Fragment key={i}>
                  <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                    <span data-word className="inline-block">{word}</span>
                  </span>{" "}
                </Fragment>
              ))}
            </h2>
            <p data-lead className="max-w-xl text-muted-foreground sm:text-lg">{t("sketchLead")}</p>
          </div>
          <div className="flex gap-2">
            <CarouselPrevious aria-label={t("previous")} className={arrow} />
            <CarouselNext aria-label={t("next")} className={arrow} />
          </div>
        </header>

        {/* The padding leaves room for the raised sticks, which the carousel would otherwise cut. */}
        <CarouselContent data-set className="-ms-6 pt-14 pb-4">
          {items.map((item) => {
            const show = item.shows?.[`name_${locale}`];
            return (
              <CarouselItem key={item.id} aria-label={item.title} className="basis-auto ps-6">
                <div data-board className="w-[clamp(240px,72vw,300px)]">
                  <ClapperCard item={item} show={show} />
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
