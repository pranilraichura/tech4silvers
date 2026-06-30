# Tech4Silvers — Development Guidelines for AI Assistants & Contributors

This file tells you everything you need to know before touching this codebase.
Read it fully before editing. The test suite (`npm test`) enforces much of it.

## What This Project Is

Tech4Silvers is a free, youth-run nonprofit that helps seniors in Northern
California stay safe, connected, and confident with technology. This repository is
its public website: a single static HTML page with design-token CSS and small
vanilla-JS modules. See `ARCHITECTURE.md` for the stack rationale and file map.

The measure of success: a 70-year-old worried about scams opens this on her phone,
reads the safety motto, uses the scam checker, and leaves more confident and less
alone. A designer sees deliberate, warm, accessible work — not an AI template. A
security researcher reads the scam content and recommends it to their relatives.

## Voice and Tone

- Warm, direct, honest — not corporate, not startup-y.
- Plain language: 6th–8th grade reading level. Short sentences (under ~20 words).
  One idea per paragraph. Active voice. No idioms that confuse non-native readers.
- Never condescending. Never "even you can do this" or "it's easy, don't worry."
  Just give the instructions.
- Always blame-free about scams: "Scammers are professionals. It is not your fault."
- We are high school volunteers, not IT professionals — let that honesty show.
- Be specific. Not "stay safe online" but "here is how to check if your email
  address was stolen. It takes about one minute." Specificity builds trust.

## Terms

- Use **"seniors"** or **"older adults"** — NOT "the elderly" or "elders".
- Use **"scam"** or **"phishing scam"** — NOT "fraud incident".
- Use **"two-step login"** / **"two-step verification"** — NOT "MFA" or "2FA"
  without explanation.
- Use **"personal information"** — NOT "PII" or "credentials".
- Define **"data breach"** in plain language on first use.
- Always define any technical term the first time it appears.

## Design Anti-Patterns — NEVER DO THESE

(These are checked by `tests/design.test.js`.)

- Do NOT use **Inter** as the headline font (or Poppins, Space Grotesk, Geist
  anywhere).
- Do NOT use purple→blue or any decorative **gradients**. No gradient buttons, no
  gradient orbs/blobs behind sections.
- Do NOT use **"VibeCode Purple"** (lavender/indigo) as an accent.
- Do NOT add **colored left-border strips** to cards (the single most reliable AI
  tell).
- Do NOT use **glassmorphism** (`backdrop-filter: blur` on card backgrounds).
- Do NOT put a **badge or pill directly above the H1**.
- Do NOT set **dark mode as the permanent default** — light is the default; dark
  is opt-in via the toggle and only applies under `[data-theme="dark"]`.
- Do NOT add decorative **blob/orb** shapes.
- Do NOT use **identical three-column icon-card grids** as the default section
  layout. Vary section layouts: some prose + aside, some two-column, some a single
  statement, some a card grid where it semantically fits.
- Do NOT use **giant decorative numbered circles** for step sequences (keep step
  numbers small and functional).
- Do NOT use **stat banner rows** — impact numbers live in a quiet "at a glance"
  panel, not a full-width colored band.
- Do NOT use **ALL-CAPS section labels** throughout the UI, or **emoji** in nav.
- Do NOT add **gradient/glow/scale/translation** to hover states. Buttons darken
  in solid color only. Cards lift from `--shadow-sm` to `--shadow-md` and shift
  background very slightly. Nothing else.
- Do NOT add generic **fade-in animations to every element**. The opt-in
  `.fade-in` is opacity-only and is disabled under reduced motion.
- Do NOT center body text. Only the look of the hero may be loosened; headings and
  body content are left-aligned.

## Accessibility Rules — Always Active

(Checked by `tests/a11y.test.js` and `tests/contrast.test.js`.)

- One `<h1>` per page; headings in order, never skip levels.
- Use native elements: `<button>` not `<div role="button">`; `<ul>`/`<ol>` for
  lists; a `<label>` explicitly paired with every `<input>`.
- All interactive elements keyboard accessible (Tab + Enter/Space; Escape closes
  the menu). Tab order follows reading order.
- Focus outlines visible on every interactive element — never `outline: none`.
- WCAG AA contrast: 4.5:1 normal text, 3:1 large text and UI. Re-run the contrast
  test after changing any color token.
- Touch targets minimum 44×44px; ≥8px between adjacent targets.
- `prefers-reduced-motion` disables ALL animation, transitions, smooth scroll,
  counters, and fade-ins.
- `aria-live="polite"` on dynamic result areas (scam checker).
- `aria-expanded` on the nav disclosure; `aria-pressed` on toggle buttons and
  email-trainer hotspots; `aria-label` on icon-only controls.
- `alt` text on meaningful images; `alt=""` / `aria-hidden="true"` on decorative
  SVGs.
- Calm, non-blaming error messages. Never rely on color alone to signal state.

## Font Sizes

Base body text is `1.125rem` (18px). **All font sizes use rem** (never px). When
"Larger text" mode is active, `--type-scale` rises to ~1.13 so the base becomes
~20px and every token scales with it. The 12pt print size is the only non-rem
exception, inside `@media print`.

## Color Tokens (quick reference)

Light: bg `#FAF9F6`, surface `#F3F1EC`, text `#1C1A16`, muted `#5C5A55`, accent
`#1A6355`, accent-hover `#0F4A3D`. Dark (`[data-theme="dark"]`): bg `#1A1917`,
text `#CDCBC6`, accent `#5FBBA6`. Borders are alpha-blended, never solid grey.

## Interactive Components

When modifying any interactive component, always:

1. Verify keyboard accessibility still works (Tab, Enter/Space, Escape).
2. Verify `aria-live` regions still announce results.
3. Verify all checkbox/toggle/hotspot states are reflected in ARIA attributes.
4. Verify `prefers-reduced-motion` is respected for any animation.
5. Test at 375px mobile width (no horizontal scroll).
6. Keep logic in a pure function separate from DOM wiring, and add/extend a test.

## Photos

Real workshop photography lives in `assets/img/` and is used editorially — a hero
image, a workshops feature, and figures in the About section — never as a generic
stock-photo grid. Every `<img>` must have descriptive `alt` text, explicit
`width`/`height` (to prevent layout shift), and `decoding="async"`. Lazy-load
every image (`loading="lazy"`) except the single above-the-fold hero image, which
uses `loading="eager" fetchpriority="high"`. Optimize new photos before committing
(JPEG, ≤1280px on the long edge, ~60–75 quality; keep each well under ~200 KB).
The image rules are enforced by `tests/content.test.js`.

## External Links

All external links use `target="_blank" rel="noopener noreferrer"`. The
`tests/content.test.js` suite fails if any `target="_blank"` is missing the `rel`.

## Print Stylesheet

The Quick Reference Card (`#quick-reference`, class `.print-cheatsheet`) must
print as a clean single page. `@media print` hides the header, footer, nav, skip
link, accessibility bar, hero, buttons, and every section except the cheat sheet;
sets body to 12pt black-on-white; and applies `page-break-inside: avoid`.

## Workflow

- `npm test` — run the full suite. Keep it green before committing.
- No build step is needed to view the site; open `index.html` or run
  `npm run serve` (a plain static file server on port 4173).
- Deployment is automatic via `.github/workflows/deploy.yml` on push to `main`.
