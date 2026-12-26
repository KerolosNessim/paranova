"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PauseIcon, PlayIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Link } from "@/i18n/navigation";
import { gsap, useGSAP } from "@/lib/gsap";
import type { Item } from "../queries";

const SECONDS_PER_SLIDE = 6;

export function Hero({ intro, poster, featured }: { intro?: { ar: string; en: string }; poster: string | null; featured: Item[] }) {
  const t = useTranslations("home");
  const locale = useLocale() === "en" ? "en" : "ar";
  const rtl = locale === "ar";
  // The promo comes first (D-01), then what the admin featured.
  const slides = [
    { id: "promo", href: "/about", action: "watchPromo" as const, title: t("promoTitle"), label: t("promoLabel"), text: intro?.[locale] || t("intro"), image: poster, lang: locale },
    ...featured.map((c) => ({ id: c.id, href: `/watch/${c.id}`, action: "watch" as const, title: c.title, label: t(`types.${c.type}`), text: c.description, image: c.cover_url, lang: c.language })),
  ];
  const scope = useRef<HTMLElement>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // pointer or keyboard focus inside

  useEffect(() => {
    if (!api) return;
    const select = () => setIndex(api.selectedScrollSnap());
    api.on("select", select);
    return () => void api.off("select", select);
  }, [api]);

  // Per slide: the photo settles, the title rises word by word, then the rest; the active dot times the next slide.
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const slide = `[data-slide="${index}"]`;
        gsap.fromTo(`${slide} [data-photo]`, { scale: 1.14 }, { scale: 1, duration: 1.8, ease: "expo.out" });
        gsap.fromTo(`${slide} [data-word]`, { yPercent: 115, rotation: rtl ? -7 : 7 }, { yPercent: 0, rotation: 0, duration: 0.95, delay: 0.13, stagger: 0.045, ease: "expo.out" });
        gsap.fromTo(`${slide} [data-reveal]`, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.35, stagger: 0.1, ease: "expo.out" });
        timer.current = gsap.fromTo(
          `[data-progress="${index}"]`,
          { scaleX: 0 },
          { scaleX: 1, duration: SECONDS_PER_SLIDE, ease: "none", onComplete: () => api?.scrollNext() },
        );
      });
    },
    { scope, dependencies: [index, api, rtl], revertOnUpdate: true },
  );

  useEffect(() => {
    timer.current?.paused(paused || held);
  }, [paused, held, index, api]);

  return (
    <section
      ref={scope}
      aria-label={t("featured")}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      className="relative"
    >
      <Carousel setApi={setApi} opts={{ loop: true, direction: rtl ? "rtl" : "ltr" }}>
        <CarouselContent className="ms-0">
          {slides.map((slide, i) => (
            <CarouselItem
              key={slide.id}
              data-slide={i}
              inert={i !== index}
              aria-label={slide.title}
              className="relative grid h-svh max-h-[56rem] min-h-[36rem] place-items-center overflow-hidden bg-card ps-0"
            >
              {slide.image && (
                // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
                <img data-photo src={slide.image} alt="" fetchPriority={i === 0 ? "high" : "low"} className="absolute inset-0 size-full object-cover" />
              )}
              {/* Scrim for the text, then a red glow rising from the bottom edge. */}
              <div aria-hidden className="absolute inset-0 bg-linear-to-b from-background/80 via-background/55 to-background/80" />
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(75%_55%_at_50%_108%,var(--primary),transparent_70%)] opacity-55" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background to-transparent" />
              <div className="relative grid w-full max-w-5xl justify-items-center gap-6 px-[5vw] pt-16 pb-20 text-center">
                <Badge data-reveal variant="outline" className="h-auto bg-background/40 px-4 py-1.5 text-sm backdrop-blur-md">{slide.label}</Badge>
                <h2 lang={slide.lang} dir="auto" className="text-balance text-[length:clamp(2.5rem,7vw,5.5rem)] font-bold leading-[1.25]">
                  {slide.title.split(" ").map((word, w) => (
                    <Fragment key={w}>
                      {/* Each word rises out of its own mask; the padding keeps Arabic dots and tails unclipped. */}
                      <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                        <span data-word className="inline-block">{word}</span>
                      </span>{" "}
                    </Fragment>
                  ))}
                </h2>
                <p data-reveal lang={slide.lang} dir="auto" className="line-clamp-3 max-w-xl text-balance text-foreground/85 sm:text-lg">{slide.text}</p>
                <div data-reveal>
                  <Button asChild variant="ghost" className="group/watch relative h-16 gap-4 rounded-full bg-foreground ps-2 pe-9 text-lg font-bold text-background shadow-2xl hover:bg-foreground hover:text-primary-foreground focus-visible:text-primary-foreground dark:hover:bg-foreground">
                    <Link href={slide.href}>
                      {/* The red disc behind the play mark grows to fill the pill. */}
                      <span aria-hidden className="absolute inset-0 rounded-full bg-primary [clip-path:circle(1.5rem_at_2rem_50%)] transition-[clip-path] duration-500 ease-out group-hover/watch:[clip-path:circle(150%_at_2rem_50%)] group-focus-visible/watch:[clip-path:circle(150%_at_2rem_50%)] motion-reduce:transition-none rtl:[clip-path:circle(1.5rem_at_calc(100%-2rem)_50%)] rtl:group-hover/watch:[clip-path:circle(150%_at_calc(100%-2rem)_50%)] rtl:group-focus-visible/watch:[clip-path:circle(150%_at_calc(100%-2rem)_50%)]" />
                      <span aria-hidden className="relative grid size-12 place-items-center text-primary-foreground">
                        {/* A slow ring invites the click. */}
                        <span className="absolute inset-0 rounded-full border-2 border-primary group-hover/watch:hidden motion-safe:animate-ping motion-safe:[animation-duration:2.2s] motion-reduce:hidden" />
                        <PlayIcon className="size-5 fill-current" />
                      </span>
                      <span className="relative">{t(slide.action)}</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
        <div className="pointer-events-auto flex items-center rounded-full border bg-background/50 px-2 backdrop-blur-md">
          {slides.map((slide, i) => (
            <Button
              key={slide.id}
              variant="ghost"
              aria-label={slide.title}
              aria-current={i === index}
              onClick={() => api?.scrollTo(i)}
              className="h-11 min-w-6 px-1.5 hover:bg-transparent dark:hover:bg-transparent"
            >
              <span className={`relative block h-2 overflow-hidden rounded-full transition-[width,background-color] duration-500 motion-reduce:transition-none ${i === index ? "w-12 bg-foreground/25 motion-reduce:bg-primary" : "w-2 bg-foreground/45 group-hover/button:bg-foreground"}`}>
                <span data-progress={i} className={`absolute inset-0 origin-left rounded-full bg-primary motion-reduce:hidden rtl:origin-right ${i === index ? "" : "hidden"}`} />
              </span>
            </Button>
          ))}
          <Button variant="ghost" size="icon" className="ms-1 rounded-full motion-reduce:hidden" aria-label={t(paused ? "resume" : "pause")} onClick={() => setPaused(!paused)}>
            {paused ? <PlayIcon /> : <PauseIcon />}
          </Button>
        </div>
      </div>
    </section>
  );
}
