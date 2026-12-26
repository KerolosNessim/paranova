---
name: ui-from-brand
description: Use when building or changing any PARANOVA screen, component composition, style or animation. Covers shadcn, brand tokens, RTL, themes, GSAP and accessibility.
---

# UI from the brand

1. Read `brand/guidelines.md` and find the screen in `brand/design.html`.
2. Pick shadcn components. Missing one: `npx shadcn@latest add <name>`. Restyle with `className` or a variant in `src/components/ui`; do not write a primitive by hand.
3. Compose it in `src/features/<name>/components/`.
4. Colors come from shadcn variables (`bg-background`, `text-muted-foreground`, `bg-primary`). No hex values.
5. Strings go in both `ar.json` and `en.json`.
6. Use logical classes (`ms-`, `pe-`, `start-`, `text-start`). Mirror arrows in RTL, never the play icon or the logo.
7. Animate with `@/lib/gsap` inside `useGSAP` and `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`. Animate a wrapper `div`, not a shadcn component.
8. Check: `/ar` and `/en`, dark and light, 360 / 768 / 1440 px, keyboard focus visible, images have `alt`.
