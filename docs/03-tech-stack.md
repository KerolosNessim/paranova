# PARANOVA tech stack (Phase 3)

Versions are the latest on npm on 2026-12-26 unless a reason is given. Inputs: [requirements](01-requirements.md), [brand](../brand/guidelines.md), a full-stack JavaScript developer.

## Stack

| Layer | Choice | Why | Rejected |
|---|---|---|---|
| Runtime | Node.js 24, npm | Meets Next.js (20.9+) | Node 22: older line |
| Language | TypeScript 6.0.3 (D-05) | Latest version the lint tools accept | TypeScript 7.1: typescript-eslint requires below 6.1 |
| Framework | Next.js 16.5.3 (App Router), React 19.3.1 | Required by CON-01; server rendering for SEO (NFR-11) and speed (NFR-01) | Pages Router: older model |
| Styling | Tailwind CSS 4.3.5, fed by `brand/tokens.css` | Logical utilities for RTL; CSS variables map to the tokens | CSS Modules only: more hand work for RTL and states |
| Components | shadcn CLI 4.24.1 (Radix, RTL on), restyled with the tokens (D-09) | Copied into the repo, so fully themeable; accessible (NFR-07) | MUI: heavy theme to override |
| Theme | next-themes 0.4.6, `data-theme` | Matches the tokens file; remembers the choice without a flash (FR-G-03, FR-G-04) | Own script: rewrites the same thing |
| Languages | next-intl 4.17.5, `/ar` and `/en` routes | Translation files (NFR-06), per-language URLs, number and date formats | react-i18next: weaker fit with server components |
| Fonts | `next/font`: Alexandria, Anybody | Self-hosted, no extra request to Google | Google Fonts link: extra request |
| Icons | lucide-react 1.96.0 | Outline, one color, as the guidelines ask | Icon font: loads unused glyphs |
| Database | Supabase PostgreSQL, `@supabase/supabase-js` 2.121.0, `@supabase/ssr` 0.12.7 | Required by CON-01; RLS (NFR-03) | Prisma: a direct connection skips RLS by default |
| Migrations | Supabase CLI 3.8.0, SQL files | Schema, policies and functions in one place | Dashboard edits: not reproducible |
| Auth | Supabase Auth, sign-up disabled | FR-AD-01, password reset built in | Auth.js: second auth system |
| Search | `pg_trgm` plus a normalizing SQL function for Arabic diacritics | DATA-02, FR-SR-03 | Algolia: another service and copy of the data |
| Forms | react-hook-form 7.94.0, Zod 4.6.7 | Repeating credits and timestamps; one schema for client and server | Hand-written state: error-prone here |
| Mux | `@mux/ts` 16.8.0, `@mux/mux-player-react` 3.14.1, `@mux/mux-uploader-react` 1.6.1 | Direct upload from the browser; webhook reports duration | `@mux/mux-node`: deprecated, renamed to `@mux/ts` |
| Cloudinary | `next-cloudinary` 7.1.2, `cloudinary` 2.12.1 | Signed direct upload widget, optimized thumbnails | Vercel image optimization: a second quota to watch |
| Cloudinary playback | Native `<video>` / `<audio>` | Same `currentTime` API as Mux Player for timestamps (FR-P-03) | Cloudinary video player: extra weight |
| Rails and motion | shadcn Carousel (Embla); GSAP 3 with `@gsap/react` (D-10) | Carousel is themeable and RTL-aware; GSAP respects reduced motion through `matchMedia` | CSS only: not enough for the requested animation |
| View counter | SQL function plus `sessionStorage` | Anonymous (NFR-04, FR-V-02) | Analytics service: third party |
| Lint | ESLint 9.39.5, `eslint-config-next` | Plugins it depends on stop at ESLint 9 | ESLint 10: not yet supported by those plugins |
| Tests | Jest 30 with Testing Library; Playwright 1.66.1 (added with T24) | Jest requested (D-10); `next/jest` handles the setup | Vitest: not chosen |
| CI and hosting | GitHub Actions; Vercel (D-07) | CON-03, CON-04 | VPS: server upkeep for the client |

## Browser support
Safari and iOS 16.4+ (D-06), Chrome and Edge 111+. Tailwind 4 needs Firefox 128+, which is within "latest two versions".

## Free-plan limits (NFR-02, NFR-12)
Checked by web search on 2026-12-26. Several sources are third-party; confirm on the official pricing pages before launch.

| Service | Limit | Effect on the design |
|---|---|---|
| Mux | 10 stored videos, 100,000 delivery minutes a month | Promo and main documentaries only; show the count in the dashboard |
| Cloudinary | 25 credits a month shared by storage, bandwidth and transformations; video up to 100 MB | Reject larger files before upload; keep thumbnail sizes few. The SRS 7.1 line "1 GB per 250 s of HD" was not confirmed |
| Supabase | 500 MB database; project pauses after a week of low activity; no automatic backups | Scheduled keep-alive request; manual export before the discussion |
| Vercel Hobby | Non-commercial personal use only | Fine for the graduation demo (Assumption); a commercial launch needs a paid plan |

Not checked: Vercel's Node 24 support, and the maximum video length on Mux free.

## Sources
- [Next.js 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Vercel fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
- [Supabase free tier summary (third party)](https://fastero.com/blog/supabase-free-tier)
- [Mux pricing summary (third party)](https://freetier.co/directory/products/mux)
- [Cloudinary pricing summary (third party)](https://www.ffmpeg-micro.com/blog/cloudinary-pricing-in-2026-what-a-credit-actually-buys-for-video)
- Versions and peer requirements: `npm view`
