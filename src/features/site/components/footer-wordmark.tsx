"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** The giant name the page ends on: letters rise out of a red glow. Click to go back up. */
export function FooterWordmark({ label }: { label: string }) {
  const scope = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-letter]", {
          yPercent: 100,
          duration: 1,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { trigger: scope.current, start: "top 95%", once: true },
        });
      });
    },
    { scope },
  );

  return (
    <a
      ref={scope}
      href="#top"
      dir="ltr"
      aria-label={label}
      className="relative mt-10 flex justify-between overflow-hidden px-[3vw] pt-[4vw] font-[family-name:var(--font-anybody)] text-[15.5vw] leading-[0.74] font-extrabold text-foreground select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
    >
      <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-full bg-[radial-gradient(60%_100%_at_50%_100%,var(--primary),transparent_75%)]" />
      {[..."PARANOVA"].map((letter, i) => (
        // The negative margin cuts the feet of the letters off at the page edge.
        <span key={i} data-letter aria-hidden className="-mb-[0.09em] inline-block">
          {letter}
        </span>
      ))}
    </a>
  );
}
