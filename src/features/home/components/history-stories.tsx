"use client";

import { Fragment, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { StoryCard } from "@/components/story-card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Item } from "../queries";

const arrow = "static inset-auto m-0 size-12 rounded-full";

/** History stories along one thread of time: the thread is drawn, then each gateway opens from the ground up. */
export function HistoryStories({ items }: { items: Item[] }) {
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

        gsap
          .timeline({ scrollTrigger: { trigger: "[data-road]", start: "top 80%", once: true } })
          .from("[data-thread]", { scaleX: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%", duration: 0.35, stagger: 0.14, ease: "none" })
          .fromTo("[data-arch]", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, stagger: 0.14, ease: "power3.out", clearProps: "clipPath" }, 0.1);
      });
    },
    { scope },
  );

  if (items.length === 0) return null;

  return (
    <section ref={scope} aria-labelledby="history-heading" className="px-[4vw] pt-24 pb-4">
      <Carousel opts={{ align: "start", containScroll: "trimSnaps", dragFree: true, direction: rtl ? "rtl" : "ltr" }}>
        <header className="mb-8 flex flex-wrap items-end gap-x-6 gap-y-4">
          <div className="me-auto grid gap-3">
            <h2 id="history-heading" className="text-[length:clamp(2.5rem,7vw,5rem)] font-bold leading-[1.2]">
              {nav("history").split(" ").map((word, i) => (
                <Fragment key={i}>
                  <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                    <span data-word className="inline-block">{word}</span>
                  </span>{" "}
                </Fragment>
              ))}
            </h2>
            <p data-lead className="max-w-xl text-muted-foreground sm:text-lg">{t("historyLead")}</p>
          </div>
          <div className="flex gap-2">
            <CarouselPrevious aria-label={t("previous")} className={arrow} />
            <CarouselNext aria-label={t("next")} className={arrow} />
          </div>
        </header>

        <CarouselContent data-road className="-ms-3 pt-3 pb-2">
          {items.map((item) => (
            <CarouselItem key={item.id} aria-label={item.title} className="basis-auto px-3">
              <div className="w-[clamp(220px,68vw,280px)]">
                <StoryCard item={item} show={item.shows?.[`name_${locale}`]} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
