# SRS – PARANOVA (v1.1)

> Copy of the Notion page "SRS – PARANOVA (v1.1)", read on 2026-12-26 through Chrome. Notion is the source of truth. Record decisions in [01-requirements.md](01-requirements.md), not here.

**Project:** PARANOVA – Independent Media Platform
**Version:** 1.1 (Draft)
**Date:** December 25, 2026
**Prepared for:** Media Academy graduation project

## 1. Introduction

### 1.1 Purpose
This document specifies the requirements for a bilingual (Arabic/English) video and audio showcase platform. It is intended for the project team, the supervisor and the client, and serves as the reference for design, development and acceptance.

### 1.2 Scope
The system has two parts:

1. **Public Website** – open to all visitors with no sign-in. Visitors browse and watch/listen to documentaries, podcasts and sketches, search the catalog, and read about the team.
2. **Admin Dashboard** – a protected area where a single Admin account manages all content without programming.

The platform presents work by Media Academy students. It does not host commercial streaming, payments or user accounts for visitors.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Visitor | Any anonymous user of the public website |
| Admin | The single privileged account with full control |
| Content item | A documentary, podcast episode or sketch |
| Show | A podcast programme or sketch series/season grouping episodes |
| RTL / LTR | Right-to-left (Arabic) / left-to-right (English) layout |
| Credits | Crew roles attached to a content item (director, camera, editing, writing) |
| Hero | The large banner at the top of the home page |
| Rail | A horizontal scrolling row of content cards |

### 1.4 Document Overview
Section 2 describes the product in general. Section 3 lists functional requirements. Section 4 covers interfaces, Section 5 non-functional requirements, Section 6 the data model, and Section 7 decisions and future work.

## 2. Overall Description

### 2.1 Product Perspective
A new, self-contained web application. The look and feel follows the approved demo: a cinematic dark interface inspired by streaming platforms (full-width hero with auto-rotation, horizontal rails, animated cards), with a light theme available.

### 2.2 Product Functions (summary)
- Browse content by type: Documentaries, Podcasts, Sketches.
- Watch video / play audio through an embedded player.
- Search across titles, descriptions and crew names.
- View content details, crew credits and podcast timestamps.
- About page with promo video, team story and contacts.
- Admin: create, edit, delete, publish/unpublish content and manage site information.

### 2.3 User Classes

| User | Description | Access |
|---|---|---|
| Visitor | Anonymous, any device | Public website, view-only, no sign-in |
| Admin | One account, email + password | Full control of all content and settings |

No other roles exist in version 1.0.

### 2.4 Operating Environment
- Modern browsers (latest two versions of Chrome, Safari, Edge, Firefox) on Android, iOS, Windows and macOS.
- Phase 1 (demo) is hosted on Vercel and phase 2 (production) on Hostinger; database and authentication are on Supabase and source code on GitHub in both phases.

### 2.5 Constraints
- **Cost:** phase 1 must run entirely on free tiers; in phase 2 the only paid item is the Hostinger hosting plan chosen by the client, while Supabase, Cloudinary and Mux stay on free tiers while their limits allow.
- **Stack:** Next.js (full-stack) and Supabase.
- **Media hosting:** external providers only: Cloudinary for files up to 100 MB and Mux for larger, high-quality files (see Section 7.1). Media files are not stored in the database.
- **Sign-in:** none for visitors in this phase.

### 2.6 Assumptions and Dependencies
- Free-tier limits of Vercel, Supabase, Cloudinary and Mux are sufficient for the phase 1 demo.
- The client confirms the final project name, logo and brand colors before launch.
- Content is supplied by students and is owned by them/the academy.

### 2.7 Deployment Phases

| Phase | Purpose | Hosting | Database and auth | Media |
|---|---|---|---|---|
| 1 – Demo | Graduation project discussion | Vercel (free) | Supabase (free) | Cloudinary (free) and Mux (free) |
| 2 – Production | Public launch by the client | Hostinger plan with Node.js web app support | Supabase | Cloudinary and Mux, reviewed against real usage |

The application is a standard Next.js app, so moving from phase 1 to phase 2 needs no rewrite: only environment variables and the domain change. Supabase stays external in both phases. The client must choose a Hostinger plan that supports Node.js web apps; Hostinger documentation lists support on web and cloud plans, though some pages name only Business and Cloud plans, so this must be confirmed before purchase.

## 3. Functional Requirements

Priority: H = High, M = Medium, L = Low.

### 3.1 Public Website

#### 3.1.1 Global

| ID | Requirement | Priority |
|---|---|---|
| FR-G-01 | The site shall provide a top navigation bar with the logo, links (Home, Documentaries, Podcasts, Sketches, About Us) and a search icon. | H |
| FR-G-02 | The site shall let the visitor switch between Arabic (RTL) and English (LTR) at any time; all interface text, layout direction and date/number formats follow the chosen language. | H |
| FR-G-03 | The site shall let the visitor switch between Dark and Light themes. Dark is the default. | H |
| FR-G-04 | The system shall remember language and theme choices on the visitor’s device. | M |
| FR-G-05 | Content titles and descriptions shall be displayed in the language they were authored in (Arabic items appear in Arabic, English items in English), regardless of the interface language. | H |
| FR-G-06 | The site shall be fully responsive and designed mobile-first. | H |

#### 3.1.2 Home Page

| ID | Requirement | Priority |
|---|---|---|
| FR-H-01 | The home page shall show a large Hero banner dedicated to the platform promo, with a “Watch promo” button and a two-line introduction about the team. | H |
| FR-H-02 | The Hero shall support animated transitions and may rotate between featured items selected by the Admin. | M |
| FR-H-03 | Below the Hero, the page shall show rails in this order: Latest Releases, Documentaries, Podcasts, Sketches. | H |
| FR-H-04 | Each rail shall scroll horizontally by touch/swipe, and by arrow buttons on devices with a pointer. | H |
| FR-H-05 | Cards shall show thumbnail, title, content type and duration, with hover/focus animation. | M |

#### 3.1.3 Documentaries

| ID | Requirement | Priority |
|---|---|---|
| FR-D-01 | The listing page shall show a grid of 16:9 cards with thumbnail, title, duration and production year. | H |
| FR-D-02 | The detail page shall include a full video player, story synopsis and a Credits card (director, camera, editing, writing). | H |
| FR-D-03 | The listing page shall support sorting by newest and filtering by year. | L |

#### 3.1.4 Podcasts

| ID | Requirement | Priority |
|---|---|---|
| FR-P-01 | Episodes shall be grouped by Show and, where applicable, by Season. | H |
| FR-P-02 | The episode page shall include a video or audio player, episode description and discussion topics with timestamps. | H |
| FR-P-03 | Clicking a timestamp shall seek the player to that time (where the player supports it). | M |
| FR-P-04 | The episode page shall list links to previous episodes of the same Show. | M |

#### 3.1.5 Sketches

| ID | Requirement | Priority |
|---|---|---|
| FR-S-01 | The listing shall show lightweight cards supporting both 16:9 (landscape) and 9:16 (portrait) according to each sketch’s orientation. | H |
| FR-S-02 | Sketches shall be classifiable by series or topic, with filtering on the listing page. | M |
| FR-S-03 | The player shall adapt to the sketch’s orientation. | M |

#### 3.1.6 About Us

| ID | Requirement | Priority |
|---|---|---|
| FR-A-01 | The page shall display the promo video, the founding story, the content vision, and team members with photo and role. | H |
| FR-A-02 | The page shall show social media / contact links. | M |

#### 3.1.7 Search

| ID | Requirement | Priority |
|---|---|---|
| FR-SR-01 | The search icon shall open a search field that queries titles, descriptions and crew names. | H |
| FR-SR-02 | Results shall show type, thumbnail and title and be filterable by content type. | M |
| FR-SR-03 | Search shall work for Arabic and English text, tolerating partial matches. Arabic matching should ignore diacritics where feasible. | M |
| FR-SR-04 | Only published items shall appear in results. | H |

#### 3.1.8 Viewing

| ID | Requirement | Priority |
|---|---|---|
| FR-V-01 | Visitors shall watch/listen without any account or sign-in. | H |
| FR-V-02 | The system shall increase a view counter when a visitor starts playback (one count per session per item). | M |
| FR-V-03 | The platform shall not offer comments, likes or user-generated content in v1.0. | – |

### 3.2 Admin Dashboard

| ID | Requirement | Priority |
|---|---|---|
| FR-AD-01 | The Admin shall sign in with email and password. Public sign-up shall not exist. | H |
| FR-AD-02 | The dashboard shall support Arabic/English interface and Dark/Light themes, as the public site does. | H |
| FR-AD-03 | The Admin shall create, edit and delete any content item without developer involvement. | H |
| FR-AD-04 | Content form fields: title, type (documentary / podcast / sketch), language of the content, description, cover image, media (uploaded file or link), crew names and roles, publish status (draft / published). | H |
| FR-AD-05 | Additional fields by type: documentary – duration, production year; podcast – show, season, timestamps; sketch – series/topic, orientation (16:9 or 9:16). | H |
| FR-AD-06 | The Admin shall upload cover images and media files from the dashboard, to Cloudinary (files up to 100 MB) or to Mux (larger, high-quality files), choosing the provider per item (Section 7.1). | H |
| FR-AD-07 | The Admin shall publish, unpublish and feature items (selected for the Hero). | H |
| FR-AD-08 | The Admin shall manage Shows/Series, About Us texts, promo video, team members and social links. | H |
| FR-AD-09 | The dashboard shall list all content with search, filter by type/status and sort. | M |
| FR-AD-10 | The dashboard shall show total views per item and a list of most-viewed items (basic analytics). | M |
| FR-AD-11 | Deleting an item shall require confirmation. | M |
| FR-AD-12 | The Admin shall be able to sign out, and sessions shall expire after inactivity. | M |

## 4. External Interface Requirements

### 4.1 User Interfaces
- **Visual identity:** dark cinematic theme by default, accent color for actions and highlights, high contrast text, smooth animations that respect the “reduce motion” setting.
- **Typography:** a typeface supporting Arabic and Latin scripts.
- **Layout:** mobile-first, with breakpoints for tablet and desktop; full RTL mirroring in Arabic.
- **Site map:** Home, Documentaries (listing, detail), Podcasts (shows, episode), Sketches (listing, detail), About Us, Search results, Admin (login, content list, content form, shows, site settings, analytics).

### 4.2 Hardware Interfaces
None beyond standard user devices (phones, tablets, computers).

### 4.3 Software Interfaces

| Component | Use |
|---|---|
| Next.js (React) | Front end and server-side logic |
| Supabase – PostgreSQL | Content database and search |
| Supabase – Auth | Admin email/password authentication |
| Supabase – Storage (optional) | Cover images and team photos |
| Media providers (Cloudinary and Mux) | Video and audio hosting and playback |
| Vercel | Hosting and deployment: phase 1 on Vercel, phase 2 on Hostinger Node.js hosting |
| GitHub | Version control and CI |

### 4.4 Communications Interfaces
All traffic over HTTPS. Content is delivered through the Next.js server/API routes and the media provider’s embed or streaming URLs.

## 5. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Performance | Pages should become interactive within about 3 seconds on a typical mobile connection; thumbnails shall be optimized and lazy-loaded. |
| NFR-02 | Scalability | Phase 1 shall remain within free-tier limits for the expected demo traffic. |
| NFR-03 | Security | Admin routes and write operations shall be accessible only to the authenticated Admin (Supabase Row Level Security). Secrets shall be stored in environment variables, never in the repository. |
| NFR-04 | Privacy | No personal data is collected from visitors; the view counter is anonymous. |
| NFR-05 | Usability | The Admin shall be able to publish a new item in under 3 minutes without technical help. |
| NFR-06 | Localization | All interface text shall be stored in translation files, so a language can be edited without code changes. |
| NFR-07 | Accessibility | Keyboard navigation, visible focus, sufficient color contrast, alt text for images, and reduced-motion support. |
| NFR-08 | Compatibility | Latest two versions of Chrome, Safari, Edge and Firefox; Android 9+ and iOS 15+. |
| NFR-09 | Reliability | Targets the availability of the underlying free services; no custom uptime guarantee. |
| NFR-10 | Maintainability | Code in a GitHub repository, with a README covering setup, environment variables and deployment. |
| NFR-11 | SEO | Each public page shall have a title, description and social preview data. |
| NFR-12 | Cost | Phase 1 running cost is zero; in phase 2 the only paid item is the Hostinger hosting plan. |

## 6. Data Model (Logical)

| Table | Main fields |
|---|---|
| contents | id, type (documentary/podcast/sketch), title, description, language (ar/en), cover_url, media_source (cloudinary/mux), media_asset_id, media_url, duration_seconds, production_year, orientation (landscape/portrait), show_id, season_number, episode_number, is_featured, status (draft/published), published_at, view_count, created_at |
| shows | id, name, description, kind (podcast/sketch series), language |
| credits | id, content_id, person_name, role (director, camera, editing, writing, …) |
| timestamps | id, content_id, time_seconds, label |
| team_members | id, name, role, photo_url, bio, language, sort_order |
| site_settings | key, value (promo video URL, about story, vision, social links, intro lines) |

Authentication is handled by Supabase Auth; a single Admin user exists. Search uses PostgreSQL text search combined with partial-match (trigram) queries, since PostgreSQL has no built-in Arabic dictionary.

## 7. Decisions and Future Work

### 7.1 Decision – Media Hosting (Cloudinary + Mux)
The free tier of Supabase is not suitable for hosting large video files, so an external provider is needed. The team has chosen two providers: Cloudinary for files up to 100 MB and Mux for larger, high-quality files.

| Criteria | Cloudinary (free plan) | Mux (free plan) |
|---|---|---|
| Used for | Videos and audio up to 100 MB, cover images | Large, high-quality videos: promo and main documentaries |
| Free allowance | 25 monthly credits shared by storage, bandwidth and transformations | Up to 10 video assets and 100,000 delivery minutes per month |
| File size limit | 100 MB per video | Not a stated limit on the free plan; confirm before upload |
| Player | Cloudinary player or HTML5 player | Mux Player with adaptive streaming |
| Branding | None | Small Mux badge in the player; removed by adding a payment card |
| Main limit | About 1 GB of video delivery per 250 seconds of HD, so heavy viewing uses credits fast | Only 10 assets in total |
| Upload flow | Admin uploads from the dashboard widget | Admin uploads from the dashboard or the Mux console |

Sources: [Cloudinary pricing](https://cloudinary.com/pricing), [Cloudinary credits FAQ](https://cloudinary.com/documentation/developer_onboarding_faq_credits), [Mux Free plan announcement](https://www.mux.com/docs/changelog/video-free-plan). Figures as of December 2026; verify before launch.

- The Admin selects the provider per item through the `media_source` field, so the site can switch providers without code changes. Decision owner: project team.
- Mux free allows only 10 assets, so it is reserved for the flagship items.
- Cloudinary free credits are shared across storage, bandwidth and transformations, so heavy viewing can exhaust the monthly allowance. This is acceptable for the phase 1 demo audience.
- Both limits are reviewed before the phase 2 launch.

### 7.2 Decision – Project Name and Branding
The project name is PARANOVA. The logo and wordmark shall have a creative, custom treatment, and the same mark is used in the navbar, hero, favicon and footer in both languages. The client confirms the final logo and brand colors.

### 7.3 Out of Scope for v1.0
- Visitor accounts, comments, likes, ratings.
- Multiple admin roles or permissions.
- Payments, subscriptions or ads.
- Native mobile apps (the site is a responsive web app).
- Live streaming.

### 7.4 Possible Future Extensions
Editor role with limited permissions, watch history and favorites, newsletter, advanced analytics, and subtitles/translations per item.

## 8. Acceptance Criteria (summary)
- A visitor can open the site on Android and iOS, switch language and theme, and watch a published item without signing in.
- Search returns relevant published items for Arabic and English queries.
- The Admin can sign in, add a new item of each type, publish it, and see it on the site immediately.
- All pages display correctly in RTL and LTR, and in Dark and Light themes.
- The phase 1 demo is deployed on Vercel, connected to Supabase, Cloudinary and Mux, with code on GitHub, at zero cost, and the app can be deployed to Hostinger Node.js hosting for phase 2.
