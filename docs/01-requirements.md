# PARANOVA requirements (Phase 1)

Every requirement has an ID. Full wording of FR and NFR items is in [SRS.md](SRS.md); they are restated here in short so later documents can trace to them. IDs starting with CON, UI, BR, DATA and AC are added here for SRS items that had none.

## Product
Bilingual (Arabic/English) showcase for Media Academy students' documentaries, podcasts and sketches. Users: **Visitor** (anonymous, view only) and one **Admin** (email + password).

## Functional requirements

| ID | Pri | Requirement |
|---|---|---|
| FR-G-01 | H | Top nav: logo, Home, Documentaries, Podcasts, Sketches, About Us, search |
| FR-G-02 | H | Switch Arabic (RTL) / English (LTR), including date and number formats |
| FR-G-03 | H | Dark (default) and Light themes |
| FR-G-04 | M | Remember language and theme on the device |
| FR-G-05 | H | Content shown in the language it was written in |
| FR-G-06 | H | Responsive, mobile-first |
| FR-H-01 | H | Hero for the promo with "Watch promo" and a two-line team intro |
| FR-H-02 | M | Animated hero that may rotate featured items |
| FR-H-03 | H | Rails: Latest Releases, Documentaries, Podcasts, Sketches |
| FR-H-04 | H | Rails scroll by swipe and by arrows |
| FR-H-05 | M | Card: thumbnail, title, type, duration, hover/focus animation |
| FR-D-01 | H | 16:9 grid with thumbnail, title, duration, year |
| FR-D-02 | H | Detail: player, synopsis, credits card |
| FR-D-03 | L | Sort by newest, filter by year |
| FR-P-01 | H | Episodes grouped by Show and Season |
| FR-P-02 | H | Episode: video or audio player, description, timestamped topics |
| FR-P-03 | M | Timestamp click seeks the player |
| FR-P-04 | M | Links to previous episodes of the Show |
| FR-S-01 | H | Cards in 16:9 or 9:16 by orientation |
| FR-S-02 | M | Classify and filter by series or topic |
| FR-S-03 | M | Player adapts to orientation |
| FR-H-01 | H | "History stories" section (قصص تاريخ): landscape video, optionally in series with numbered episodes; listed, searchable and managed like the other types (added 2027-01-01) |
| FR-A-01 | H | Promo video, story, vision, team with photo and role |
| FR-A-02 | M | Social and contact links |
| FR-SR-01 | H | Search titles, descriptions, crew names |
| FR-SR-02 | M | Results with type, thumbnail, title; filter by type |
| FR-SR-03 | M | Arabic and English partial matching; ignore diacritics where feasible |
| FR-SR-04 | H | Published items only |
| FR-V-01 | H | Watch and listen without sign-in |
| FR-V-02 | M | View counter, once per session per item |
| FR-V-03 | – | No comments, likes or user content |
| FR-AD-01 | H | Email/password sign-in, no public sign-up |
| FR-AD-02 | H | Dashboard in both languages and themes |
| FR-AD-03 | H | Create, edit, delete content without a developer |
| FR-AD-04 | H | Content form: title, type, language, description, cover, media, credits, status |
| FR-AD-05 | H | Extra fields per type |
| FR-AD-06 | H | Upload to Cloudinary (up to 100 MB) or Mux, chosen per item |
| FR-AD-07 | H | Publish, unpublish, feature |
| FR-AD-08 | H | Manage shows, About texts, promo, team, social links |
| FR-AD-09 | M | Content list with search, filters, sort |
| FR-AD-10 | M | Views per item and most-viewed list |
| FR-AD-11 | M | Confirm before delete |
| FR-AD-12 | M | Sign out; sessions expire on inactivity |

## Non-functional requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Performance | Interactive in about 3 s on mobile; optimized lazy thumbnails |
| NFR-02 | Scalability | Stay inside free tiers in phase 1 |
| NFR-03 | Security | Admin-only writes (RLS); secrets in environment variables |
| NFR-04 | Privacy | No visitor personal data; anonymous counter |
| NFR-05 | Usability | Publish a new item in under 3 minutes |
| NFR-06 | Localization | All interface text in translation files |
| NFR-07 | Accessibility | Keyboard, visible focus, contrast, alt text, reduced motion |
| NFR-08 | Compatibility | Latest two browser versions; Android 9+, iOS 16.4+ (D-06) |
| NFR-09 | Reliability | Availability of the free services; no custom guarantee |
| NFR-10 | Maintainability | GitHub repository with a README |
| NFR-11 | SEO | Title, description and social preview per public page |
| NFR-12 | Cost | Zero in phase 1; phase 2 cost to be decided (D-07) |

## Constraints
| ID | Constraint | SRS |
|---|---|---|
| CON-01 | Next.js (full-stack) and Supabase | 2.5 |
| CON-02 | Media only on Cloudinary and Mux (Mux free: 10 assets); no media files in the database | 2.5, 7.1 |
| CON-03 | Hosting on Vercel; no Hostinger (D-07) | 2.7 |
| CON-04 | Source and CI on GitHub | 4.3 |
| CON-05 | HTTPS everywhere | 4.4 |

## Interface and brand
| ID | Requirement | SRS |
|---|---|---|
| UI-01 | Dark cinematic identity, accent for actions, high-contrast text, respects reduced motion | 4.1 |
| UI-02 | Typeface covering Arabic and Latin | 4.1 |
| UI-03 | Mobile, tablet, desktop layouts; full RTL mirroring | 4.1 |
| UI-04 | Pages: Home; Documentaries list/detail; Podcasts shows/episode; Sketches list/detail; About; Search; Admin login, content list, content form, shows, site settings, analytics | 4.1 |
| BR-01 | Name PARANOVA; custom wordmark, same mark in navbar, hero, favicon, footer in both languages | 7.2 |

## Data
| ID | Requirement | SRS |
|---|---|---|
| DATA-01 | Tables: contents, shows, credits, timestamps, team_members, site_settings | 6 |
| DATA-02 | Search uses PostgreSQL text search plus trigram matching | 6 |

## Acceptance criteria
| ID | Criterion | Checks |
|---|---|---|
| AC-01 | On Android and iOS: switch language and theme, watch without sign-in | FR-G-02, FR-G-03, FR-V-01 |
| AC-02 | Arabic and English queries return relevant published items | FR-SR-01, FR-SR-03, FR-SR-04 |
| AC-03 | Admin adds and publishes one item of each type and sees it at once | FR-AD-03, FR-AD-07 |
| AC-04 | All pages correct in RTL/LTR and Dark/Light | FR-G-02, FR-G-03, UI-03 |
| AC-05 | Demo live on Vercel with Supabase, Cloudinary, Mux, at zero cost | CON-03, NFR-12 |

## Out of scope (v1.0)
Visitor accounts, comments, likes, ratings; multiple admin roles; payments, subscriptions, ads; native apps; live streaming.

## Decisions (accepted by the project owner, 2026-12-26)
| # | Decision | Affects |
|---|---|---|
| D-01 | The first hero slide is the promo; featured items follow | FR-H-01, FR-H-02 |
| D-02 | About texts, team and show names/roles are entered in Arabic and English. This needs more fields than the SRS data model has | FR-AD-08, DATA-01 |
| D-03 | Media is uploaded to Cloudinary or Mux only; no external links such as YouTube | FR-AD-04, FR-AD-06 |
| D-04 | Identity: direction "A · Projector", black and red, name PARANOVA. See [brand guidelines](../brand/guidelines.md). The client's final confirmation (SRS 7.2) is not recorded | BR-01, UI-01 |
| D-05 | The code is written in TypeScript | CON-01 |
| D-06 | The minimum iOS / Safari version is 16.4. This replaces "iOS 15+" in NFR-08; the Notion SRS still says 15+ | NFR-08 |
| D-07 | No Hostinger. This drops the Hostinger phase in SRS 2.4, 2.7, 4.3, 8 and NFR-12; the Notion SRS still mentions it | CON-03, NFR-12, AC-05 |
| D-08 | No demo is provided; screens follow the SRS description with the PARANOVA identity, see [design reference](../brand/design.html) | UI-01, UI-04 |
| D-09 | UI primitives come from shadcn only and are restyled, not rewritten; feature files only compose them | UI-01 |
| D-10 | Animation uses GSAP; unit tests use Jest | UI-01, NFR-07 |
| D-11 | Feature-driven folder structure | NFR-10 |

## Assumptions (proposed, not explicitly confirmed)
| # | Assumption | Affects |
|---|---|---|
| A-01 | Duration is shown for every type and read from the media provider | FR-H-05, FR-AD-05 |
| A-02 | Numbers use 123 digits in Arabic too | FR-G-02 |
| A-03 | Admin session expires after 60 minutes of inactivity | FR-AD-12 |
| A-04 | Removed: there is no password reset in the app (decided 2026-12-26). The Admin changes the password on `/admin/change-password` with the email and current password (added 2027-01-01). | FR-AD-01 |
| A-05 | The Admin account is created manually in Supabase | FR-AD-01 |
| A-06 | "Latest Releases" shows 10 items | FR-H-03 |
| A-07 | Audio episodes show the cover image in the player | FR-P-02 |
| A-08 | Cover images and team photos are stored on Cloudinary | FR-AD-06 |
| A-09 | A sketch has one "series or topic" grouping, not two separate fields | FR-S-02 |
| A-10 | Production (phase 2) also runs on Vercel | CON-03 |

## Open items
| # | Item | Needed by |
|---|---|---|
| O-06 | Vercel Hobby is non-commercial only; a commercial public launch by the client needs a paid Vercel plan | Before launch |
| O-03 | Graduation discussion date and team size | Phase 4 |
| O-05 | Verify Cloudinary, Mux, Supabase and Vercel free-plan limits (the SRS 7.1 bandwidth figure looks doubtful) | Phase 3 |
