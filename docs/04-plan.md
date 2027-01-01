# PARANOVA implementation plan (Phase 4)

Inputs: [requirements](01-requirements.md), [tech stack](03-tech-stack.md), [brand guidelines](../brand/guidelines.md), [tokens](../brand/tokens.css).

**Screen reference:** [brand/design.html](../brand/design.html). It follows SRS 2.1 and 4.1 with the PARANOVA identity and replaces the "approved demo", which was not provided (D-08). Its content is sample data. Every UI task uses `brand/tokens.css`.

No dates are given: the discussion date and team size are not known (O-03). Milestones are in build order.

## 1. Milestones and tasks

### M0 – Foundation
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T01 | Next.js + TypeScript project, lint, tests, GitHub repo, CI, README | CON-01, CON-04, NFR-10 | – | CI runs lint, type check, tests and build on every push |
| T02 | Tokens, fonts, Tailwind theme, shadcn base, logo files and favicon | UI-01, UI-02, BR-01 | T01 | Buttons, inputs and cards match the guidelines in both themes; contrast passes AA |
| T03 | Supabase and Vercel projects, environment variables, preview deploys | CON-03, CON-05, NFR-03, NFR-12 | T01 | A preview URL loads over HTTPS; no secret in the repository |

### M1 – Data and sign-in
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T04 | Migrations for all tables, indexes and RLS | DATA-01, NFR-03, NFR-04 | T03 | Anonymous can read published rows only and write nothing; a test proves it |
| T05 | Admin sign-in, sign-out, 60-minute idle expiry, protected routes | FR-AD-01, FR-AD-12 | T04 | No sign-up path; `/admin` redirects when signed out; idle session expires |

### M2 – Shell
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T06 | `/ar` and `/en` routes, translation files, RTL, number and date formats | FR-G-02, FR-G-05, NFR-06 | T01 | Switching flips direction and all interface text; content keeps its own language and `dir` |
| T07 | Theme switch, remembered with language | FR-G-03, FR-G-04 | T02 | Dark by default; both choices survive a reload without a flash |
| T08 | Navbar, footer, responsive layout | FR-G-01, FR-G-06, UI-03 | T06, T07 | Matches the reference at 360, 768 and 1440 px in both directions |

### M3 – Admin
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T09 | Content form with per-type fields, credits and timestamps | FR-AD-02, FR-AD-03, FR-AD-04, FR-AD-05 | T05, T08 | One item of each type can be created and edited |
| T10 | Uploads: Cloudinary signed widget, Mux direct upload and webhook | FR-AD-06, CON-02 | T09 | Files over 100 MB are refused for Cloudinary; duration is filled; bad webhook signatures are rejected; Mux asset count is shown |
| T11 | Publish, unpublish, feature, delete with confirmation | FR-AD-07, FR-AD-11, AC-03 | T09 | A published item appears on the site at once; delete also removes the media asset |
| T12 | Shows/series, About texts, promo, team, social links (Arabic and English) | FR-AD-08 | T09 | All public text in About and the hero is editable |
| T13 | Content list: search, filters, sort | FR-AD-09 | T09 | Filter by type and status; sort by date and views |

### M4 – Public pages
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T14 | Card and rail components | FR-H-04, FR-H-05 | T08 | Swipe and arrows work in RTL and LTR; hover and focus animate; reduced motion respected |
| T15 | Home: hero (promo first, then featured) and four rails | FR-H-01, FR-H-02, FR-H-03 | T11, T12, T14 | 10 latest items; hero pauses on hover and focus and does not rotate with reduced motion |
| T16 | Player component for Mux and Cloudinary, video and audio | FR-V-01, FR-P-03 | T10 | Plays both sources without sign-in; can seek to a given second |
| T17 | Documentaries list and detail | FR-D-01, FR-D-02, FR-D-03 | T14, T16 | Sort by newest and filter by year; credits card shown |
| T18 | Podcasts shows and episode | FR-P-01, FR-P-02, FR-P-04 | T14, T16 | Grouped by show and season; timestamps seek; audio shows the cover |
| T19 | Sketches list and player | FR-S-01, FR-S-02, FR-S-03 | T14, T16 | 16:9 and 9:16 display correctly; filter by series or topic |
| T20 | About page | FR-A-01, FR-A-02 | T12, T16 | Promo, story, vision, team and links in both languages |

### M5 – Search and views
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T21 | Search function and results page | FR-SR-01, FR-SR-02, FR-SR-03, FR-SR-04, DATA-02, AC-02 | T04, T14 | Partial Arabic and English matches; diacritics ignored; drafts never returned |
| T22 | View counter and analytics page | FR-V-02, FR-AD-10 | T13, T16 | One count per session per item; most-viewed list |

### M6 – Quality and release
| Task | Goal | Requirements | Depends on | Accepted when |
|---|---|---|---|---|
| T23 | SEO: titles, descriptions, social images, sitemap | NFR-11 | M4 | Each public page has its own metadata in both languages |
| T24 | Accessibility and end-to-end pass | NFR-07, NFR-08, FR-V-03, AC-01, AC-04 | M5 | Keyboard reaches everything; checked on real Android and iOS 16.4+; no comment or like features |
| T25 | Performance and free-tier check, keep-alive job | NFR-01, NFR-02, NFR-09 | M5 | Interactive in about 3 s on a throttled mobile; keep-alive runs on schedule |
| T26 | Production release and handover: real content, usage check | NFR-05, AC-05 | T24, T25 | Admin publishes a new item in under 3 minutes; demo live at zero cost |

## 2. Database schema
All tables have `id uuid` and `created_at`.

| Table | Columns |
|---|---|
| `contents` | `type` (documentary, podcast, sketch, history), `title`, `description`, `language` (ar, en), `status` (draft, published), `published_at`, `cover_url`, `media_source` (cloudinary, mux), `media_kind` (video, audio), `media_asset_id`, `media_url`, `duration_seconds`, `production_year`, `orientation` (landscape, portrait), `show_id` → shows, `season_number`, `episode_number`, `is_featured`, `view_count`, `search_text` |
| `shows` | `kind` (podcast, sketch_series, history_series), `name_ar`, `name_en`, `description_ar`, `description_en` |
| `credits` | `content_id` → contents (cascade), `person_name`, `role` |
| `timestamps` | `content_id` → contents (cascade), `time_seconds`, `label` |
| `team_members` | `name_ar`, `name_en`, `role_ar`, `role_en`, `bio_ar`, `bio_en`, `photo_url`, `sort_order` |
| `site_settings` | `key` (primary), `value jsonb` (`{ "ar": …, "en": … }` for text) |

Changes from SRS 6: two-language columns (D-02), `media_kind` for audio players, `search_text` for search.

- **RLS:** public reads published `contents` and the `credits` and `timestamps` of published items, plus `shows`, `team_members` and `site_settings`. Writes require a user whose `app_metadata.role` is `admin`.
- **Search:** `normalize_ar(text)` strips diacritics and unifies أإآ/ا, ى/ي, ة/ه. A trigger fills `search_text` from title, description and crew names; a trigram GIN index covers it. `search_contents(q, type)` returns published rows only.
- **Views:** `increment_view(content_id)` is a `security definer` function that only adds one to a published item.
- **Indexes:** `(type, status, published_at)`, `(show_id, season_number, episode_number)`, `(is_featured)`.

## 3. API design
Pages read Supabase in Server Components. Admin changes are Server Actions that check the admin session, validate with Zod and revalidate the affected pages.

| Endpoint | Caller | Purpose |
|---|---|---|
| Server Actions `saveContent`, `deleteContent`, `setStatus`, `setFeatured`, `saveShow`, `saveTeamMember`, `saveSettings` | Admin | All content writes |
| `POST /api/cloudinary/sign` | Admin | Sign an upload |
| `POST /api/mux/upload` | Admin | Create a direct upload URL |
| `POST /api/mux/webhook` | Mux (signature checked) | Store playback ID and duration |
| `GET /api/health` | GitHub Actions | Keep Supabase awake |
| RPC `search_contents`, `increment_view` | Visitor | Search and view count |

Errors: actions return `{ ok, errors }` with field messages taken from translation files.

## 4. Folder structure
Feature-driven (D-11): routes stay thin, each feature owns its code.
```
src/
  app/[locale]/        routes only; they import from features
  app/api/             cloudinary, mux, health
  features/<name>/     components/ actions/ queries/ schemas/ __tests__/
                       (home, content, documentaries, podcasts, sketches,
                        about, search, player, admin, auth)
  components/ui/       shadcn only
  lib/                 shared helpers (format, gsap, supabase, media)
  i18n/                routing, request, messages/
  proxy.ts             locale (and admin session)
supabase/migrations/
brand/  docs/  scripts/
```

## 5. Testing
| Level | Tool | Covers |
|---|---|---|
| Unit | Jest | Zod schemas, Arabic normalization, formatting, upload limits |
| Database | SQL tests on a local Supabase | RLS, `search_contents`, `increment_view` |
| End to end | Playwright (mobile and desktop) | AC-01 to AC-04, sign-in, publish flow |
| Manual | Real devices | iOS, Android, screen reader spot check |

Uploads and webhooks are mocked in automated tests so free quotas are not used.

## 6. Deployment
1. GitHub `main` deploys to Vercel; pull requests get previews.
2. Migrations are applied with `supabase db push` after review.
3. Environment variables: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_WEBHOOK_SECRET`.
4. In Supabase: disable sign-up, create the Admin by hand (A-05), set the reset-password URL.
5. In Mux: point the webhook at the deployed URL.
6. Export the database before the discussion (no automatic backups on the free plan).

## 7. Risks
| Risk | Effect | Response |
|---|---|---|
| Mux free holds 10 videos | Uploads stop | Count shown in the dashboard; use Cloudinary for smaller files |
| Cloudinary credits run out | Media stops loading | Few thumbnail sizes, compressed uploads, watch usage |
| Supabase project pauses | Site down at the discussion | Keep-alive job and a check the day before |
| Vercel Hobby is non-commercial | Commercial launch not allowed | Paid plan before launch (O-06) |
| View counts can be inflated | Analytics less accurate | Accepted: per-session limit only (NFR-04) |
| No real footage yet | Design looks empty | Ask students for stills and the promo early |
| Webhooks need a public URL | Mux flow not testable locally | Test on a preview deploy |

## 8. Traceability
| Requirement | Task | Requirement | Task | Requirement | Task |
|---|---|---|---|---|---|
| FR-G-01 | T08 | FR-S-01 | T19 | FR-AD-10 | T22 |
| FR-G-02 | T06 | FR-S-02 | T19 | FR-AD-11 | T11 |
| FR-G-03 | T07 | FR-S-03 | T19 | FR-AD-12 | T05 |
| FR-G-04 | T07 | FR-A-01 | T20 | NFR-01 | T25 |
| FR-G-05 | T06 | FR-A-02 | T20 | NFR-02 | T25 |
| FR-G-06 | T08 | FR-SR-01 | T21 | NFR-03 | T03, T04 |
| FR-H-01 | T15 | FR-SR-02 | T21 | NFR-04 | T04 |
| FR-H-02 | T15 | FR-SR-03 | T21 | NFR-05 | T26 |
| FR-H-03 | T15 | FR-SR-04 | T21 | NFR-06 | T06 |
| FR-H-04 | T14 | FR-V-01 | T16 | NFR-07 | T24 |
| FR-H-05 | T14 | FR-V-02 | T22 | NFR-08 | T24 |
| FR-D-01 | T17 | FR-V-03 | T24 | NFR-09 | T25 |
| FR-D-02 | T17 | FR-AD-01 | T05 | NFR-10 | T01 |
| FR-D-03 | T17 | FR-AD-02 | T09 | NFR-11 | T23 |
| FR-P-01 | T18 | FR-AD-03 | T09 | NFR-12 | T03 |
| FR-P-02 | T18 | FR-AD-04 | T09 | CON-01 | T01 |
| FR-P-03 | T16 | FR-AD-05 | T09 | CON-02 | T10 |
| FR-P-04 | T18 | FR-AD-06 | T10 | CON-03 | T03 |
| CON-04 | T01 | FR-AD-07 | T11 | CON-05 | T03 |
| UI-01 | T02 | FR-AD-08 | T12 | UI-02 | T02 |
| UI-03 | T08 | FR-AD-09 | T13 | UI-04 | T08–T22 |
| BR-01 | T02 | DATA-01 | T04 | DATA-02 | T21 |
| AC-01 | T24 | AC-02 | T21 | AC-03 | T11 |
| AC-04 | T24 | AC-05 | T26 | | |
