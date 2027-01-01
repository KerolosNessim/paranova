"use client";

import { useRef } from "react";
import { Logo, LogoMark } from "@/components/logo";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/** The mark spins in and the letters rise. Below `sm` only the mark shows. */
export function AnimatedLogo({ className }: { className?: string }) {
  const scope = useRef<HTMLSpanElement>(null);
  const draw = useRef<gsap.core.Timeline>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        draw.current = gsap
          .timeline({ delay: 0.4 })
          .from("[data-mark]", { scale: 0, rotation: -120, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(1.7)" })
          .from("[data-letter]", { autoAlpha: 0, yPercent: 60, duration: 0.5, stagger: 0.05, ease: "power3.out" }, 0.2);
        return () => (draw.current = null);
      });
    },
    { scope },
  );

  return (
    <span
      ref={scope}
      dir="ltr"
      role="img"
      aria-label="PARANOVA"
      onPointerEnter={() => !draw.current?.isActive() && draw.current?.restart()}
      className={cn("flex items-center text-foreground", className)}
    >
      <LogoMark className="h-8 w-auto sm:hidden" />
      <Logo className="hidden h-8 w-auto sm:block" />
    </span>
  );
}
