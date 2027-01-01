# PARANOVA brand guidelines

Direction "A · Projector": a dark screening room, black and red. Design values live in [tokens.css](tokens.css); use the variables, not raw hex.

## Logo

| File | Use |
|---|---|
| `logo/horizontal.svg` | Full logo: navbar, footer, dashboard. One color (`currentColor`) |
| `logo/icon.svg` | Favicon, app icon, avatar: white mark on logo red |

- The same mark is used in both interface languages (SRS 7.2). In code use `src/components/logo.tsx`.
- Clear space: half the height of the letter O on every side.
- Minimum width: horizontal 140 px. Below that use the mark alone.
- The logo takes the text color: white on dark, near-black on light. `--brand-logo` `#E5202E` is the icon tile.

## Colors

| Token | Dark (default) | Light | Use |
|---|---|---|---|
| `--brand-bg` | `#0B0B0C` | `#EDF0F2` | Page |
| `--brand-surface` | `#17171A` | `#FFFFFF` | Cards, inputs, menus |
| `--brand-text` | `#F3F4F5` | `#141518` | Body and headings, focus ring |
| `--brand-muted` | `#A2A4A9` | `#54575E` | Secondary text |
| `--brand-accent` | `#FF4D55` | `#B80F1F` | Primary buttons, links, active state |
| `--brand-on-accent` | `#140002` | `#FFFFFF` | Text on accent |

Contrast (WCAG 2.x, AA needs 4.5:1 for normal text):

| Pair | Dark | Light |
|---|---|---|
| Text on background | 17.87 | 15.95 |
| Muted on surface | 7.17 | 7.24 |
| Accent on background | 6.04 | 5.87 |
| Button text on accent | 6.25 | 6.72 |

`--brand-logo` is for the logo only (4.29 on dark, 4.01 on light): not for body text.

- Red means "act here". One primary button per view.
- Because the accent is red, errors and delete actions never rely on color: add an icon and words, and confirm deletes (FR-AD-11).

## Typography

| Role | Family | Notes |
|---|---|---|
| Display (large Latin) | Anybody, width 129% | Headlines 32 px and up only |
| Arabic and all UI text | Alexandria 400 / 700 | Covers Arabic and Latin (SRS 4.1) |

Both are under the SIL Open Font License. No letter-spacing on Arabic. Arabic line height 1.6 for body, 1.35 for headings.

## Spacing, radius, motion

- 4 px base: use `--space-*`.
- `--brand-radius-sm` for chips and inputs, `--brand-radius-md` for cards and buttons.
- `--duration-fast` for hover and focus, `--duration-slow` for the hero. Both become 0 with reduced motion.
- Use logical properties (`margin-inline-start`, not `margin-left`) so RTL mirrors without extra CSS.

## Icons

Outline icons on a 24 px grid, round joins, one color (`currentColor`). Mirror directional icons in RTL; never mirror play, pause or the logo.

## Components

All primitives are shadcn components in `src/components/ui`, restyled through the tokens (D-09).

- **Primary button:** accent fill, on-accent text, `--brand-radius-md`, at least 44 px high.
- **Secondary button:** transparent, 1 px muted border.
- **Card:** 16:9 (or 9:16 for portrait sketches) thumbnail, title, type and duration below. No shadow; on hover or focus the thumbnail scales slightly.
- **Focus:** 3 px `--brand-focus` outline with 3 px offset on every interactive element.
- **Inputs:** surface fill, visible label above, error text below.

## Do and don't

| Do | Don't |
|---|---|
| Let film stills provide the other colors | Add a second accent color |
| Keep large flat black areas | Use glow, neon or gradient text |
| Use the logo files as they are | Retype, stretch or outline the logo |
| Set red on near-black or light | Set red text on photos without a solid scrim |
