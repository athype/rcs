# RCS Clans: design

Status: draft 1, 2026-12-29
Scope: public site (home, clan directory, wiki) and admin
Stack context: Vue 3, Vue Router, Pinia in `apps/web` (Vite+ monorepo)

## Direction

RCS Clans should feel like the official league ledger for the Reddit Clan System: a dark board lit in red, built on red-shade blacks, with the RCS shield as the anchor. It is the subreddit's permanent home, not a fan site and not a generic SaaS dashboard.

Personality: authoritative, communal, sharp, a little ceremonial.

- Authoritative: clear rules, verified data, readable tables, no clutter.
- Communal: the clans are the content. Names, tags and people are on display.
- Sharp: squared corners, hairlines, compact labels, scoreboard rhythm.
- Ceremonial: the shield and the red carry the identity. Red is an accent, not wallpaper.

## Brand

Wordmark: `RCS CLANS`, Sora 700, uppercase, tight tracking. Long form in copy: "Reddit Clan System" or "RCS Clan System". Do not use bare "RCS" as the only name in titles or metadata; it collides with Google RCS.

Mark: the existing RCS shield, white with red squares. Ship a simplified version at 24, 32 and 48 px, plus a favicon. The checker pattern can appear as low-contrast crops or dividers, never behind body copy.

Voice: short, plain, direct. Community tone, not corporate. Labels like "Verified clans", "Accepting applications", "Contact the clan".

## Color

Dark only for v1. Set `color-scheme: dark` and `<html class="dark">`. No light theme until it is properly designed.

Source: Radix Red dark scale (`@radix-ui/colors/red-dark.css`, `red-dark-alpha.css`). Reds are used as shipped. Blacks are red-tinted: two custom deep tones sit below Radix red-1, and the remaining surfaces use red-1, red-2 and red-3.

### Surfaces

| Token             | Value                    | Use                                                                         |
| ----------------- | ------------------------ | --------------------------------------------------------------------------- |
| `--bg-deep`       | `#0d0808`                | Deepest red-shade black. Hero backdrop, footer, admin sidebar, inset panels |
| `--bg-page`       | `#120b0b`                | Page background                                                             |
| `--surface-1`     | `var(--red-1)` `#191111` | Cards, panels, header                                                       |
| `--surface-2`     | `var(--red-2)` `#201314` | Inputs, dropdowns, raised panels, table header                              |
| `--surface-3`     | `var(--red-3)` `#3b1219` | Selected tab, featured block, sparingly                                     |
| `--surface-hover` | `var(--red-a3)`          | Hover overlay on surface-1 and surface-2                                    |

### Borders

| Token              | Value           | Use                             |
| ------------------ | --------------- | ------------------------------- |
| `--border-subtle`  | `var(--red-a4)` | Table row separators, hairlines |
| `--border-default` | `var(--red-a6)` | Card and input borders          |
| `--border-strong`  | `var(--red-a8)` | Hover edges, emphasized borders |

### Text

| Token             | Value                     | Use                              |
| ----------------- | ------------------------- | -------------------------------- |
| `--text-strong`   | `var(--red-12)` `#ffd1d9` | Headings and primary body        |
| `--text-body`     | `var(--red-12)`           | Body copy                        |
| `--text-muted`    | `var(--red-11)` `#ff9592` | Secondary text, labels, metadata |
| `--text-on-brand` | `#120b0b`                 | Labels and icons on solid red    |

### Brand

| Token             | Value                     | Use                                                            |
| ----------------- | ------------------------- | -------------------------------------------------------------- |
| `--brand`         | `var(--red-9)` `#e5484d`  | Primary buttons, active nav underline, focus ring, small marks |
| `--brand-hover`   | `var(--red-10)` `#ec5d5e` | Primary hover                                                  |
| `--brand-pressed` | `var(--red-8)` `#b54548`  | Pressed state                                                  |
| `--link`          | `var(--red-11)` `#ff9592` | Inline links                                                   |
| `--focus-ring`    | `var(--red-9)`            | Focus outline                                                  |

### Status

The only non-red hues on the site. Use them as icon and text color only, never as large fills.

| Token              | Value                       | Meaning                                    |
| ------------------ | --------------------------- | ------------------------------------------ |
| `--status-open`    | `var(--green-11)` `#3dd68c` | Accepting applications, check icon         |
| `--status-contact` | `var(--amber-11)` `#ffca16` | Contact the clan, message or question icon |
| `--status-closed`  | `var(--red-11)` `#ff9592`   | Not actively accepting, minus or x icon    |

Import `green-dark.css` and `amber-dark.css` alongside the red scales when these are used.

### Color rules

- 90% of the screen is red-shade blacks with red-12 and red-11 text. Brand red is about 5% of the viewport: primary CTA, active nav, focus ring, key marks.
- No pure `#000` or `#fff`. Every neutral is tinted red.
- No gradients from red into orange or purple. At most a subtle vertical vignette from `--bg-deep` to `--bg-page`.
- Body copy never uses red-9. Links and small red text use red-11. red-9 on `--bg-page` is 4.98:1, acceptable for large text and icons only.
- Primary buttons use a `--text-on-brand` label, not white. White on red-9 is 3.91:1 and fails AA for normal text. `#120b0b` on red-9 is 4.98:1, and 5.84:1 on red-10 hover.
- Destructive actions cannot rely on hue because red is the brand. Use an icon and an explicit verb label ("Delete clan"), outline style by default, solid red-9 only inside the confirmation dialog.
- Status never relies on color alone. Icon plus text, always.

### Measured contrast

| Pair                   | Ratio   | Result                        |
| ---------------------- | ------- | ----------------------------- |
| `#ffd1d9` on `#120b0b` | 14.26:1 | AAA                           |
| `#ffd1d9` on `#191111` | 13.61:1 | AAA                           |
| `#ffd1d9` on `#201314` | 13.20:1 | AAA                           |
| `#ff9592` on `#120b0b` | 9.24:1  | AAA                           |
| `#ff9592` on `#191111` | 8.82:1  | AAA                           |
| `#ff9592` on `#201314` | 8.56:1  | AAA                           |
| `#120b0b` on `#e5484d` | 4.98:1  | AA                            |
| `#120b0b` on `#ec5d5e` | 5.84:1  | AA                            |
| `#3dd68c` on `#191111` | 9.91:1  | AAA                           |
| `#ffca16` on `#191111` | 12.14:1 | AAA                           |
| `#ffffff` on `#e5484d` | 3.91:1  | Fails normal text, do not use |

## Typography

Families, loaded locally with Fontsource variable packages:

- Display and headings: Sora, weights 600 and 700. Tracking -0.03em on the hero, -0.02em on section titles.
- Body and UI: Inter, weights 400, 500 and 600.
- Data and labels: JetBrains Mono, weight 500. Uppercase for clan tags, table headers, status labels and counters.

| Role       | Size                            | Line height | Use                           |
| ---------- | ------------------------------- | ----------- | ----------------------------- |
| Display    | `clamp(2.75rem, 6vw, 4.5rem)`   | 1.02        | Hero heading                  |
| H1         | `clamp(2rem, 4vw, 3rem)`        | 1.08        | Page titles                   |
| H2         | `clamp(1.5rem, 2.6vw, 2.25rem)` | 1.15        | Section headings              |
| H3         | `1.25rem`                       | 1.3         | Card titles, subsections      |
| Body       | `1rem`                          | 1.65        | Paragraphs, UI copy, max 68ch |
| Small      | `0.875rem`                      | 1.5         | Table cells, helper text      |
| Mono label | `0.75rem`                       | 1.4         | Uppercase, tracking 0.08em    |

Prose measure is 68ch. Hero paragraphs cap at 46ch. No text below 12px. Paragraphs never run wider than 68ch, even in wide sections.

Fallbacks: `"Sora", "Segoe UI", sans-serif`; `"Inter", "Segoe UI", sans-serif`; `"JetBrains Mono", Consolas, monospace`.

## Layout

- Grid: 12 columns on desktop, 8 on tablet, 4 on mobile. 24px gutter desktop, 16px mobile.
- Public content width: 1200px. Prose width: 720px. Admin: 1440px with a 240px sidebar.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Breakpoints: 640, 768, 1024, 1280.
- Radii: 6px controls, 10px cards, 14px feature panels, 999px status pills. Not everything pill-shaped.
- Header: 64px tall, sticky, bottom hairline. Anchor targets get `scroll-margin-top: 88px`.
- Section rhythm: 80px desktop, 48px mobile.

## Pages

### Home

1. Header: shield plus `RCS CLANS`, links Home, Clans, Wiki, Rules, and a secondary "Join Discord" button. Active link is red-12 with a 2px red-9 underline.
2. Hero: eyebrow `REDDIT CLAN SYSTEM` in mono red-11, H1, one short paragraph, primary "Browse verified clans", secondary "How to join". Backdrop `--bg-deep` with a faint shield crop. No stock art. On the right, a live board card: compact clan table excerpt or category counts inside a red-black panel with hairlines.
3. Stats strip: verified clans, categories, family clans, last updated. Mono numerals.
4. How it works: three steps, numbered 01, 02, 03 in mono. Check the rules, find or verify a clan, join the Discord.
5. Clan categories: five cards with row count and one-line description: Tournament, Competitive War, Social, Clan Focused, War Farm.
6. Rules and FairPlay panel: two or three key rules and a link to the full wiki.
7. Wiki resources: Prospective clans, Promoted leaders, Unban, Other associations.
8. Discord CTA band: `--surface-3` or `--surface-1` panel, strong headline, one button.
9. Footer: `--bg-deep`, site links, Discord link, "Community-run site for the Reddit Clan System", last data refresh.

### Clan directory `/clans`

- Header with result count and last updated date.
- Controls: search, category tabs, status filters (All, Accepting, Contact, Not accepting). Tabs use text plus underline. Filter chips use outline plus state.
- Desktop table columns: Clan, Tag, Leader, Members, Status, Family, Socials. Mono for tags and member counts. Row hover uses `--surface-hover`. Expand a row for Notes.
- Mobile: cards with the same fields, status pill top right, 44px tap targets.
- Official Family Clans section below: separate table with Home Clan, Clan Name, Clan Tag, Members, Contact, Notes. Anchorable from the clan table's Family link.

### Wiki `/wiki/:page`

- Two columns at 1024 and up: 220px sticky page nav, body capped at 68ch. Mobile: collapsible "On this page".
- Body red-12, links red-11 with a 1px underline, hover red-10. Headings Sora. Inline code mono on `--surface-2`.
- Callouts: rule callout with a 2px red-9 left border on `--surface-1`; warning callout with amber icon and text. Keep both rare.
- Footer of each page: "Last revised" in mono small, plus prev and next wiki links.
- Wiki tables use the same table component as the directory.

### Admin

- `/admin/login`: centered card on `--bg-deep`, shield, "Moderator sign in", provider-agnostic OAuth button(s) (v1: "Continue with Discord"), small note about authorized RCS Discord server roles. No password form in v1.
- Shell: 240px left sidebar on `--bg-deep` with Overview, Clans, Family clans, Wiki pages, Sync. Top bar with page title, "View site", account menu. Main content on `--bg-page` with `--surface-1` cards.
- Density: 14px base, 36px table rows. Numeric columns use mono with `tabular-nums`.
- Editing: slide-over drawer for clan edits, inline status select, bottom dirty-state bar with Cancel and Save. Destructive actions are outlined with icon and verb, then a confirmation dialog.
- Sync panel: last wiki sync, revision, pending changes, primary "Push to wiki" with explicit confirmation. Failures render as an inline error panel, not toast only.

## Components

- Buttons: primary, secondary, ghost, danger. Heights 32, 40, 48. Radius 6px. Sentence case.
- Inputs, selects, textareas: `--surface-2` fill, 1px `--border-default`, focus border red-8 plus 2px red-9 ring. 14px labels in Inter 500. Errors use red-11 text with an icon.
- Nav: 64px bar. Wordmark left, links right. Mobile uses a sheet.
- Status pill: icon plus text, mono 12px uppercase. `--surface-2` fill, `--border-subtle`, status token for icon and text. No solid green or amber fills.
- Table: header `--surface-2`, mono 11px uppercase red-11. Rows separated by `--border-subtle`. Hover `--surface-hover`. Sticky header only in admin.
- Card: `--surface-1`, 1px `--border-default`, radius 10px. Hover changes border to `--border-strong` and lifts at most 2px.
- Callout: `--surface-1` with a 2px left border in brand or status color.
- Dialog and drawer: overlay `rgba(13, 8, 8, 0.72)`, panel `--surface-1`, 1px `--border-default`.
- Toast: `--surface-2`, `--border-strong`, one short sentence.
- Shield mark: 24, 32 and 48px sizes.

## Motion

- 150ms ease-out for hover and press, 200ms for menus and drawers, 120ms fade on route change.
- Card hover lifts 2px. Button press moves 1px. Nav underline transitions width.
- No pulsing glows, no looping background animation, no confetti.
- `prefers-reduced-motion: reduce` removes transforms and non-essential transitions.

## Accessibility

- WCAG 2.2 AA for all text and UI. Pairs above are measured, not guessed.
- Focus visible: 2px red-9 ring, 2px offset, on every interactive element.
- Skip link, logical DOM order, dialogs trap focus and close on Esc, route changes move focus to the main heading.
- Status always has icon plus word. Prose links are underlined, not color alone.
- Touch targets 44x44.
- Inputs always have visible labels. Errors are linked with `aria-describedby` and include text plus icon.
- Admin tables use real table markup with captions. Check at 200% zoom and with reduced motion.

## Implementation

Dependencies:

```bash
pnpm -C apps/web add @radix-ui/colors @fontsource-variable/sora @fontsource-variable/inter @fontsource-variable/jetbrains-mono lucide-vue-next
```

Set the dark class in `apps/web/index.html`:

```html
<html lang="en" class="dark">
```

Import the scales in `apps/web/src/main.ts`, before the app styles:

```ts
import "@radix-ui/colors/red-dark.css";
import "@radix-ui/colors/red-dark-alpha.css";
import "@radix-ui/colors/green-dark.css";
import "@radix-ui/colors/amber-dark.css";
import "./assets/tokens.css";
import "./assets/main.css";
```

`apps/web/src/assets/tokens.css`:

```css
:root {
  color-scheme: dark;

  --bg-deep: #0d0808;
  --bg-page: #120b0b;

  --surface-1: var(--red-1);
  --surface-2: var(--red-2);
  --surface-3: var(--red-3);
  --surface-hover: var(--red-a3);

  --border-subtle: var(--red-a4);
  --border-default: var(--red-a6);
  --border-strong: var(--red-a8);

  --text-strong: var(--red-12);
  --text-body: var(--red-12);
  --text-muted: var(--red-11);
  --text-on-brand: #120b0b;

  --brand: var(--red-9);
  --brand-hover: var(--red-10);
  --brand-pressed: var(--red-8);
  --link: var(--red-11);
  --focus-ring: var(--red-9);

  --status-open: var(--green-11);
  --status-contact: var(--amber-11);
  --status-closed: var(--red-11);
}

html {
  background: var(--bg-page);
  color: var(--text-body);
}
```

Rules for the codebase:

- Components read semantic tokens only. No raw hex values in Vue files.
- Radix alpha steps are for overlays and borders. Solid steps are for fills.
- `--red-9` is the single brand red. Do not add nearby reds.
- Status colors are isolated to the status component and callout warnings.

## Open decisions

- Final wordmark: `RCS CLANS` is the recommendation, with "Reddit Clan System" in metadata and long copy.
- Hero headline and tagline copy.
- Whether the admin uses the public header or its own compact shell only.
- Light theme: deferred, not part of v1.
