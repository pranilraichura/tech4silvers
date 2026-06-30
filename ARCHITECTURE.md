# Tech4Silvers Website — Architecture

## Stack Choice

**A framework-free static site: semantic HTML, design-token CSS, and a handful of
small vanilla-JavaScript ES modules. No build step is required to serve it.**

The repository was empty, so the stack was chosen for this project rather than
inherited. The site is ~95% content (a curriculum for seniors) with four small,
self-contained interactive widgets. For that shape, a static site is the right
tool:

- **Robustness for the audience.** The primary users are older adults, sometimes
  on older devices or slower connections. Plain HTML renders instantly and never
  white-screens on a JS error. All primary content is reachable with **no
  JavaScript at all** — navigation is just in-page anchor links, and a `<noscript>`
  rule keeps the mobile menu open when scripting is off.
- **Performance.** No framework runtime ships to the browser. Total JavaScript is
  well under 10 KB (the spec's ceiling is 100 KB gzipped). There are no raster
  images and no layout-shifting assets, so Largest Contentful Paint is essentially
  first paint.
- **Maintainability without a toolchain.** Design decisions live in CSS custom
  properties, not scattered through components. A future contributor can edit the
  site with a text editor and a browser.
- **Deployment simplicity.** It deploys to GitHub Pages as-is. No bundler output,
  no SSR server, nothing to break in CI.

### Alternatives considered

- **Astro / Eleventy (SSG).** Genuinely good fits for a content site, and Astro's
  island model would suit the four widgets. Rejected because the content volume
  (one page) does not justify a build pipeline, component compiler, or the extra
  failure surface in CI for a site this size. The simpler artifact is more robust
  for this audience.
- **Next.js / SvelteKit.** Overkill. SSR and a client framework add bundle weight
  and complexity with no benefit for a single static page.
- **A component library (shadcn/ui etc.).** Explicitly avoided. The brief requires
  a look that is *not* a library default, and hand-written CSS guarantees that.

Node.js is used **only for the test harness** (Vitest). It is not needed to build
or serve the site.

## Project Structure

```
.
├── index.html              The entire site — one page, anchor-navigated
├── styles/
│   ├── tokens.css          Design tokens (color, type, space, radius, shadow, motion)
│   └── main.css            All component and layout styles; @media print lives here
├── scripts/                Vanilla ES modules; each has a pure, testable core
│   ├── main.js             Entry point — wires everything up on DOMContentLoaded
│   ├── theme.js            Dark / light toggle (sessionStorage)
│   ├── text-size.js        Normal / Larger text toggle (sessionStorage)
│   ├── nav.js              Mobile menu disclosure + scroll-spy
│   ├── counters.js         Animated impact stats (IntersectionObserver)
│   ├── scam-checker.js     Scam-checker logic + DOM wiring
│   ├── email-trainer.js    Email-trainer state machine + DOM wiring
│   └── fade-in.js          Opacity-only scroll reveal
├── assets/
│   ├── favicon.svg         Custom broadcast/connection mark
│   └── img/                Optimized real workshop photography (JPEG, ≤1280px)
├── tests/                  Vitest (jsdom) — logic, content, contrast, design, axe
├── .github/workflows/
│   └── deploy.yml          CI: run tests, then deploy to GitHub Pages
├── ARCHITECTURE.md         This file
├── CLAUDE.md               Design + content rulebook for future contributors
└── package.json            Test scripts and dev dependencies only
```

Content, presentation, and behavior are separated: content in `index.html`,
presentation in `styles/`, behavior in `scripts/`. Each script isolates its
logic (e.g. `evaluateScamChecker`, `createTrainerState`) from DOM glue so the
logic can be unit-tested directly.

## Design System

- **Design tokens:** `styles/tokens.css`, as CSS custom properties on `:root`.
  Dark mode overrides them under `:root[data-theme="dark"]`. The "Larger text"
  control raises a single `--type-scale` multiplier that every font token tracks.
- **Colors:** warm off-white background (`#FAF9F6`), near-black warm text
  (`#1C1A16`), a single calm dark-teal accent (`#1A6355`). No gradients, no
  purple, no colored glows. Every text/background pair is verified for WCAG AA in
  `tests/contrast.test.js`.
- **Fonts:** **Atkinson Hyperlegible** for body text (designed for low vision),
  **Source Serif 4** for headings (warm, editorial). Loaded via Google Fonts with
  `display: swap` and system fallback stacks. Neither is on the AI-slop blacklist
  (no Inter, Poppins, Space Grotesk, or Geist).
- **Base body font size:** `1.125rem` (18px); `~1.27rem` (~20px) in Larger mode.
- **Spacing:** 8px base grid, `--space-1` through `--space-24`. Section padding
  varies deliberately by section.
- **Border radius:** `--radius-sm` (4px) through `--radius-full`, used as a
  hierarchy — never one large radius on everything.

## Interactive Components

- **Scam Checker:** `scripts/scam-checker.js`, markup `#scam-checker` in
  `index.html`. Pure logic: `evaluateScamChecker(count)`.
- **Email Trainer:** `scripts/email-trainer.js`, markup `#email-trainer`. Pure
  logic: `createTrainerState(total)`.
- **Data Breach Guide:** static content, `#data-breach-guide`.
- **Do Not Call Guide:** static content, `#do-not-call-guide`.
- **Text Size Toggle:** `scripts/text-size.js`, controls in the header.
- **Dark Mode Toggle:** `scripts/theme.js`, control in the header.
- **Impact counters:** `scripts/counters.js`.

## Accessibility Approach

- All interactive components are keyboard accessible (native `<button>`,
  `<input>`, `<a>`; Tab + Enter/Space; Escape closes the mobile menu).
- Focus styles: `outline: 2px solid var(--color-focus); outline-offset: 3px` on
  `:focus-visible`, never removed.
- `aria-live="polite"` on the scam-checker result region.
- Skip link to `#main-content`, visually hidden until focused.
- `prefers-reduced-motion` disables all transitions, animations, smooth scroll,
  counters, and fade-ins globally.
- Touch targets are ≥ 44×44px; body copy defaults to 18px.
- Verified by `tests/a11y.test.js` (axe-core) and `tests/contrast.test.js`.

## Testing

`npm test` runs Vitest (jsdom):

- **Logic:** scam checker, email trainer, counters, theme + text-size toggles.
- **Content completeness:** `tests/content.test.js` asserts every curriculum
  module, the motto, impact numbers, guides, workshops, and cheat sheet are
  present — a direct check against the deliverables list.
- **Contrast:** `tests/contrast.test.js` computes WCAG ratios for the real token
  values.
- **Anti-slop design rules:** `tests/design.test.js` guards against blacklisted
  fonts, gradients, glassmorphism, removed focus outlines, and px font sizes.
- **Accessibility:** `tests/a11y.test.js` runs axe-core over the real page markup.

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) runs the test suite, then
publishes the repository as a static site to GitHub Pages. Because the site needs
no build, deployment is a direct upload of the static files. Asset paths are
relative so the site works from the project sub-path
(`/tech4silvers/`).

## Content Guidelines

See **CLAUDE.md** for the full voice, terminology, and design rulebook.
