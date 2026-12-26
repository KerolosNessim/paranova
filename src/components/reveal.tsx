"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Scroll entrance for server-rendered content: [data-word] rises, [data-card] arrives as it comes into view. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        if (scope.current!.querySelector("[data-word]")) gsap.from("[data-word]", { yPercent: 115, duration: 0.95, stagger: 0.06, ease: "expo.out" });
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        gsap.set(cards, { autoAlpha: 0, y: 48 });
        ScrollTrigger.batch(cards, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "expo.out" }),
        });
      });
    },
    // The filter swaps the cards without remounting.
    { scope, dependencies: [children], revertOnUpdate: true },
  );

  return <div ref={scope} className={className}>{children}</div>;
}
