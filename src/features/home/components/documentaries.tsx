"use client";

import { Fragment, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeftIcon, ArrowRightIcon, PlayIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { Item } from "../queries";

/** Widescreen panels: the one in focus opens up, the others narrow to their titles. */
export function Documentaries({ items }: { items: Item[] }) {
  const t = useTranslations("home");
  const nav = useTranslations("nav");
  const roles = useTranslations("watch.roles");
  const rtl = useLocale() !== "en";
  const [open, setOpen] = useState(0);
  const scope = useRef<HTMLElement>(null);
  const shown = items.slice(0, 3);
  const Arrow = rtl ? ArrowLeftIcon : ArrowRightIcon;

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        if (!scope.current) return; // an empty section renders nothing
        const head = scope.current.querySelector("header")!;
        gsap
          .timeline({ scrollTrigger: { trigger: head, start: "top 85%", once: true }, defaults: { ease: "expo.out" } })
          .from("[data-word]", { yPercent: 115, rotation: rtl ? -7 : 7, duration: 0.95, stagger: 0.06 })
          .from("[data-count]", { autoAlpha: 0, scale: 0.6, duration: 0.8 }, 0.15)
          .from("[data-rule]", { scaleX: 0, duration: 1.1 }, 0.2)
          .from("[data-lead]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.3);

        // The screens open from the middle outwards, one after another.
        gsap.fromTo(
          "[data-screen]",
          { clipPath: "inset(0% 50% 0% 50%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", stagger: 0.14, scrollTrigger: { trigger: "[data-panels]", start: "top 80%", once: true } },
        );
        // The stills drift against the scroll.
        gsap.fromTo("[data-still]", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: "[data-panels]", start: "top bottom", end: "bottom top", scrub: true } });
        // The two lines draw out from the button, which settles into place between them.
        const more = { trigger: "[data-more]", start: "top 92%", once: true };
        gsap.from("[data-more-line]", { scaleX: 0, duration: 1.1, ease: "expo.out", delay: 0.2, scrollTrigger: more });
        gsap.from("[data-more-button]", { autoAlpha: 0, scale: 0.85, y: 16, duration: 0.8, ease: "back.out(1.6)", scrollTrigger: more });
      });
    },
    { scope },
  );

  if (shown.length === 0) return null;

  return (
    <section ref={scope} aria-labelledby="documentaries-heading" className="px-[4vw] pt-24 pb-4">
      <header className="mb-8 grid gap-4">
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 id="documentaries-heading" className="text-[length:clamp(2.5rem,7vw,5rem)] font-bold leading-[1.2]">
            {nav("documentaries").split(" ").map((word, i) => (
              <Fragment key={i}>
                <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
                  <span data-word className="inline-block">{word}</span>
                </span>{" "}
              </Fragment>
            ))}
          </h2>
          <p data-count className="mb-3 ms-auto shrink-0 rounded-full border border-primary/40 px-4 py-1 text-sm text-primary">
            {t("docCount", { count: items.length })}
          </p>
        </div>
        <span data-rule aria-hidden className="h-px origin-left bg-linear-to-r from-primary via-border to-transparent rtl:origin-right rtl:bg-linear-to-l" />
        <p data-lead className="max-w-xl text-muted-foreground sm:text-lg">{t("docLead")}</p>
      </header>

      <ul data-panels className="flex flex-col gap-3 lg:h-[34rem] lg:flex-row">
        {shown.map((item, i) => {
          const active = i === open;
          const director = item.credits?.find((c) => c.role === "director")?.person_name;
          return (
            <li
              key={item.id}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              onFocus={() => setOpen(i)}
              className={cn("min-w-0 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:basis-0", active ? "lg:grow-[5]" : "lg:grow")}
            >
              <div data-screen className="h-full">
                <Link href={`/watch/${item.id}`} className="group block h-full rounded-2xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
                  <Card className="relative h-80 justify-end overflow-hidden rounded-2xl py-0 lg:h-full">
                    {item.cover_url && (
                      // eslint-disable-next-line @next/next/no-img-element -- Cloudinary asset
                      <img data-still src={item.cover_url} alt="" loading="lazy" className={cn("absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover transition-[filter] duration-700", !active && "lg:brightness-50 lg:grayscale")} />
                    )}
                    <div aria-hidden className="absolute inset-0 bg-linear-to-t from-background via-background/45 to-transparent" />

                    {/* Narrow panels keep only the title. */}
                    {!active && (
                      <p aria-hidden lang={item.language} dir="auto" className="absolute inset-x-0 bottom-0 hidden p-4 text-center text-base font-semibold lg:line-clamp-3">{item.title}</p>
                    )}

                    <div className={cn("relative grid justify-items-start gap-2 p-5 sm:p-8 lg:w-[34rem] lg:max-w-full lg:transition-[opacity,translate] lg:duration-500", active ? "lg:delay-200" : "lg:pointer-events-none lg:translate-y-4 lg:opacity-0")}>
                      <h3 lang={item.language} dir="auto" className="text-xl font-bold leading-normal">{item.title}</h3>
                      <p lang={item.language} dir="auto" className="line-clamp-2 text-foreground/80">{item.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {[item.production_year, item.duration_seconds != null && formatDuration(item.duration_seconds), director && `${roles("director")}: ${director}`]
                          .filter(Boolean)
                          .map((part, n) => (
                            <Fragment key={n}>{n > 0 && " · "}<bdi>{part}</bdi></Fragment>
                          ))}
                      </p>
                      <span className={cn(buttonVariants({ size: "lg" }), "mt-2")}>
                        <PlayIcon data-icon="inline-start" className="fill-current" />
                        {t("watch")}
                      </span>
                    </div>
                  </Card>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      {items.length > shown.length && (
        <div data-more className="mt-12 flex items-center gap-5">
          <span data-more-line aria-hidden className="h-px flex-1 origin-right bg-linear-to-r from-transparent to-primary/60 rtl:origin-left rtl:bg-linear-to-l" />
          <div data-more-button>
            <Button asChild variant="ghost" className="group/more relative h-16 gap-5 rounded-full border border-primary/40 ps-8 pe-2 text-base font-bold hover:bg-transparent hover:text-primary-foreground focus-visible:text-primary-foreground dark:hover:bg-transparent">
              <Link href="/documentaries">
                {/* The red disc behind the arrow grows to fill the pill. */}
                <span aria-hidden className="absolute inset-0 rounded-full bg-primary [clip-path:circle(1.5rem_at_calc(100%-2rem)_50%)] transition-[clip-path] duration-500 ease-out group-hover/more:[clip-path:circle(150%_at_calc(100%-2rem)_50%)] group-focus-visible/more:[clip-path:circle(150%_at_calc(100%-2rem)_50%)] motion-reduce:transition-none rtl:[clip-path:circle(1.5rem_at_2rem_50%)] rtl:group-hover/more:[clip-path:circle(150%_at_2rem_50%)] rtl:group-focus-visible/more:[clip-path:circle(150%_at_2rem_50%)]" />
                <span className="relative">{t("showMore")}</span>
                <span aria-hidden className="relative grid size-12 place-items-center text-primary-foreground">
                  <Arrow className="size-5 transition-transform duration-500 motion-safe:group-hover/more:-translate-x-1 ltr:motion-safe:group-hover/more:translate-x-1" />
                </span>
              </Link>
            </Button>
          </div>
          <span data-more-line aria-hidden className="h-px flex-1 origin-left bg-linear-to-l from-transparent to-primary/60 rtl:origin-right rtl:bg-linear-to-r" />
        </div>
      )}
    </section>
  );
}
