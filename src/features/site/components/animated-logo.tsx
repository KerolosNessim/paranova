"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import icon from "../../../../brand/logo/icon.svg";

// The artwork of brand/logo/horizontal.svg, inlined so its lines can draw themselves.
// The first letter is left out: the icon tile is the P.
const LATIN: [number, string][] = [
  [79.21, "M0 100V36 C0 16 15 1 35 1 C55 1 70 16 70 36 V100 M0 59H70"],
  [165.97, "M0 100V2H36 C55 2 67 14 67 30 C67 46 55 59 36 59 H0 M39 59L72 100"],
  [250.42, "M0 100V36 C0 16 15 1 35 1 C55 1 70 16 70 36 V100 M0 59H70"],
  [337.09, "M0 100V2L70 98V0"],
  [421.41, "M76 62 C76 83 60 99 38 99 C16 99 0 83 0 62 V38 C0 17 16 1 38 1 C60 1 76 17 76 38 Z"],
  [498.63, "M0 0L40 98L80 0"],
  [580.42, "M0 100V36 C0 16 15 1 35 1 C55 1 70 16 70 36 V100 M0 59H70"],
];
const ARABIC = "M320 42V70H280V5M258 45V70C258 86 246 98 228 98M235 70V5M213 42V70H167M180 57V72C180 88 168 98 150 98M122 70H80V5";

/** The icon tile reads as the P of the wordmark beside it. Below `sm` only the tile shows. */
export function AnimatedLogo({ className }: { className?: string }) {
  const scope = useRef<HTMLSpanElement>(null);
  const draw = useRef<gsap.core.Timeline>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        draw.current = gsap
          .timeline({ delay: 0.4 })
          .from("[data-tile]", { scale: 0, rotation: -120, duration: 0.7, ease: "back.out(1.7)" })
          .fromTo("[data-line]", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.07, ease: "power2.inOut" }, 0.2)
          .from("[data-dot]", { autoAlpha: 0, duration: 0.25, stagger: 0.08 }, "-=0.3");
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
      aria-label="PARANOVA بارانوفا"
      onPointerEnter={() => !draw.current?.isActive() && draw.current?.restart()}
      className={cn("group/logo flex items-center gap-1.5", className)}
    >
      <span data-tile className="block shrink-0">
        <Image src={icon} alt="" priority className="size-9 transition-transform duration-300 motion-safe:group-hover/logo:-rotate-8" />
      </span>
      <svg aria-hidden viewBox="71 -4 883 134" className="hidden h-6 w-auto shrink-0 text-foreground sm:block" fill="none" stroke="currentColor" strokeLinejoin="round">
        <g transform="translate(6.38 13)" strokeWidth="11">
          {LATIN.map(([x, d]) => (
            <path key={x} data-line pathLength={1} transform={`translate(${x} 0)`} d={d} />
          ))}
        </g>
        <g transform="translate(625 8)" strokeWidth="9">
          <path data-line pathLength={1} d={ARABIC} />
          <circle data-line pathLength={1} cx="167" cy="57" r="13" />
          <circle data-line pathLength={1} cx="122" cy="57" r="13" />
          <g fill="currentColor" stroke="none">
            <circle data-dot cx="301" cy="92" r="7" />
            <circle data-dot cx="213" cy="23" r="7" />
            <circle data-dot cx="122" cy="23" r="7" />
          </g>
        </g>
      </svg>
    </span>
  );
}
