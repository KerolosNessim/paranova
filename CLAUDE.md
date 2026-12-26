@AGENTS.md

# PARANOVA

Bilingual (Arabic/English) showcase for Media Academy students' documentaries, podcasts and sketches. Public site with no visitor accounts, plus a dashboard for one Admin.

## Commands
| Command | Does |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm test` | Jest |
| `npm run typecheck` | Route types + `tsc` |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run check:env` | Lists empty variables in `.env.local` without printing values |

## Rules
- **UI:** shadcn only. Add with `npx shadcn@latest add <name>` and restyle; never hand-write a primitive (D-09).
- **Colors, radius, type:** only from `brand/tokens.css` (through the shadcn variables in `globals.css`). No hex values in components.
- **Structure:** feature-driven. `src/app` holds routes only; code lives in `src/features/<name>` (D-11). A feature does not import another feature's internals.
- **Animation:** GSAP from `@/lib/gsap`, inside `gsap.matchMedia` for reduced motion. Animate a wrapper, not a shadcn component (its CSS transition conflicts).
- **Text:** every interface string goes in `src/i18n/messages/ar.json` and `en.json` (NFR-06).
- **RTL:** logical classes (`ms-`, `pe-`, `start-`), never `ml-` / `pr-` / `left-`.
- **Tests:** Jest, next to the code in `__tests__/`.
- **Secrets:** only in `.env.local`. Never print or commit them. Add new names to `.env.example`.
- Do not edit Notion. Do not invent requirements; ask, and label assumptions.

## Documents
- [Requirements](docs/01-requirements.md) (IDs, decisions, assumptions) and [SRS copy](docs/SRS.md)
- [Tech stack](docs/03-tech-stack.md)
- [Plan](docs/04-plan.md) (tasks T01–T26, schema, API)
- [Brand guidelines](brand/guidelines.md), [tokens](brand/tokens.css), [logos](brand/logo/)
- [Screen reference](brand/design.html): open in a browser

## Skills
| Skill | Use for | Milestones |
|---|---|---|
| `ui-from-brand` | Any screen or visual change | M0, M2, M3, M4 |
| `new-feature` | Starting or extending a feature, Server Actions, API routes | M1, M3, M4, M5 |
| `db-migration` | Schema, RLS and SQL functions | M1, M5 |
| `testing` | Writing and running tests | M0–M6 |
