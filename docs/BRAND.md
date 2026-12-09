# NorthBridge brand guide

The identity is built on one idea: **a bridge connects two sides through one strong point.** Employers are on one
side, professionals on the other, and NorthBridge is the gold node where they meet. The idea shows up in the logo, the
two-colour system and the line illustrations. Everything else stays quiet and precise.

## Logo

The symbol is a capital **N** whose two uprights read as bridge towers, crossed by a deck line that ends in two nodes:
one in the employer or candidate colour, one in Champagne gold.

| File (`public/brand/`) | Use |
| --- | --- |
| `northbridge-logo-horizontal-on-light.svg` / `-on-dark.svg` | Main logo: symbol, NorthBridge and Consultancy |
| `northbridge-logo-compact-on-light.svg` / `-on-dark.svg` | Symbol and NorthBridge only, for tight spaces |
| `northbridge-symbol-on-light.svg` / `-on-dark.svg` | Symbol alone: avatars, stamps, small sizes |
| `favicon.svg` | Browser tab icon |
| `northbridge-symbol-512.png` | Square PNG used as the logo in search-engine data |
| `northbridge-social.png` | 1200 × 630 preview image used when a link is shared |

The wordmark is converted to outlines, so it looks the same everywhere without the fonts installed.

- Use the `on-dark` files on Midnight, Ocean or photography; `on-light` on Porcelain or white.
- Keep clear space around the logo at least the height of the "N".
- Minimum size: 24 px tall for the symbol, 32 px tall for the horizontal logo.
- Don't recolour, stretch, rotate, outline or add shadows to the logo, and don't place it on busy imagery.

If the logo changes, run `npm run brand:assets` to regenerate the favicon, app icons, 512 px symbol and social image.

## Colour

| Name | Hex | Role |
| --- | --- | --- |
| Midnight | `#081426` | Primary dark background, headings on light |
| Ocean | `#10233E` | Secondary dark background |
| Porcelain | `#F7F9FC` | Primary light background, text on dark |
| Mist | `#EBF0F6` | Alternate light background |
| Ink | `#142033` | Body text on light |
| Slate | `#536075` | Secondary text on light |
| **Signal** | `#315EFB` | **Employers**: buttons, accents, the employer side of every illustration |
| **Glacier** | `#55D6E8` | **Candidates** on dark backgrounds |
| **Lagoon** | `#0A6F80` | **Candidates** on light backgrounds (Glacier is too pale for text there) |
| **Champagne** | `#C8A96B` | **NorthBridge** itself: the meeting node, small highlights. Never for large areas |
| Champagne deep | `#85672C` | Champagne for text on light backgrounds |

Blue always means employers and aqua always means candidates, on every page. Keep that consistent in anything new
(presentations, social posts, job adverts) so the two audiences can always tell which path is theirs.

### Contrast (measured, WCAG 2.2)

All text pairings used on the site meet AA (4.5:1 for normal text). The lowest are white on Signal (5.09:1), Lagoon on
Mist (5.09:1) and Lagoon on its tint (5.12:1). Ink on Porcelain is 15.5:1. Don't place Glacier or Champagne text on
light backgrounds.

## Typography

| Font | Use | Source |
| --- | --- | --- |
| **Sora** | Headings, display text, numbers | Open source (SIL OFL), self-hosted via `@fontsource-variable/sora` |
| **Manrope** | Body text, forms, buttons | Open source (SIL OFL), self-hosted via `@fontsource-variable/manrope` |

Both fonts are served from the site itself; no requests go to Google Fonts. Sora's geometric construction echoes the
engineered lines of the bridge illustrations; Manrope keeps long passages and forms easy to read.

- Headings are set tight (negative letter-spacing) and in sentence case.
- Body text stays at 1.05–1.15 rem with generous line height; lines are kept under about 70 characters.
- No all-caps labels, and no single highlighted word inside headings.

## Illustration: the bridge system

The site uses no stock photography. Instead, each service and industry has a **line-drawn bridge** (`BridgeArt`) built
in code: `arch`, `cable`, `truss`, `suspension` and `beam`, plus a `broken` bridge used only on the 404 page.
Each one draws itself in once when it first appears, with a gold node at the meeting point.

- Lines are thin and single-colour, with the cable or deck picking up the audience colour.
- Animation happens once, is short, and is turned off for visitors who prefer reduced motion. The homepage hero has a
  pause button.
- The illustrations represent structure and connection, never specific places, people or clients.

## Photography (optional, later)

If NorthBridge wants photography in future:

- Use **licensed** images (your own shoots, or stock with a licence covering web use). Keep licences on file.
- Prefer real NorthBridge people, offices and events, with written consent from anyone identifiable.
- Avoid clichés: handshakes, people pointing at screens, staged "diverse team laughing" shots.
- Treatment: natural light, cool tones that sit well beside Midnight and Ocean; avoid heavy filters.
- Place images in `public/images/`, always with meaningful `alt` text, and size them before uploading (around 1600 px wide
  is enough for full-width sections). Team photos go in `public/team/` (see the content guide).

## Voice

- **Plain and specific.** "Share your hiring requirement", not "Unlock talent synergies".
- **Honest.** Never promise a placement, an interview or a time to hire. Never imply something was sent when the visitor
  still has to send it.
- **Two audiences, one tone.** Speak to employers about clarity, quality and time; to candidates about respect, fit
  and honest communication.
- **Active, sentence-case buttons** that say exactly what happens: "Prepare Hiring Inquiry Email", "Copy Email Address".

Taglines:

- Primary: **Great connections. Greater futures.**
- Footer and sign-off: **Building bridges. Connecting futures.**
- Section lines used on the site: "Two ambitions. One powerful connection.", "Meaningful connections. Lasting
  possibilities.", "The next great connection starts here."

## Decisions and assumptions

- The previous website's identity was not carried over; this is a new identity built for the brief.
- No client logos, testimonials, statistics or team photographs are used, because none were confirmed for publication.
- Champagne gold is reserved for NorthBridge's own "node" so it stays meaningful; it isn't used as a general accent.
