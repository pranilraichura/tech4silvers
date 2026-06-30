# Tech4Silvers

The official website for **Tech4Silvers** — a free, youth-run nonprofit helping
seniors in Northern California stay safe, connected, and confident with the
technology they already have.

🌐 **Live site:** https://pranilraichura.github.io/tech4silvers/

## What's here

A single, accessible, framework-free static page covering:

- **Learn to spot scams** — scam emails, phishing, spam, phone & text scams, the
  STOP / ASK / HANG UP / NEVER GIVE / THINK FAMILY safety motto, and a calm,
  blame-free guide for anyone who was scammed.
- **Computer & device safety** — strong passwords, software updates, remote-control
  scams, data breaches, and two-step login.
- **Emergency alerts** — step-by-step sign-up for Sacramento County alerts, SMUD
  outage alerts, and the Watch Duty wildfire app.
- **Stay connected** — FaceTime, WhatsApp, Zoom, and telehealth basics.
- **Interactive tools** — a scam checker, a spot-the-scam email trainer, a Have I
  Been Pwned guide, and a Do Not Call registry guide.
- **Workshops** and a **printable quick-reference card**.

## Built for the audience

- **Accessible by design:** WCAG AA contrast (verified in tests), 18px base type, a
  Larger-text control, a designed dark mode, full keyboard support, visible focus
  rings, 44px touch targets, and `prefers-reduced-motion` support.
- **Fast and robust:** no framework, no build step, no raster images, under 10 KB
  of JavaScript. All content is reachable with JavaScript disabled.
- **Deliberately human:** a warm civic palette and the Atkinson Hyperlegible +
  Source Serif 4 pairing — not an AI template.

## Develop

No build step is required to view the site — open `index.html`, or:

```bash
npm install      # dev dependencies (test harness only)
npm run serve    # static server on http://localhost:4173
npm test         # run the Vitest suite
```

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for the stack and file map, and
**[CLAUDE.md](CLAUDE.md)** for the design and content rulebook.

## Deploy

Pushes to `main` run the test suite and deploy to GitHub Pages automatically via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## License

[MIT](LICENSE). Built by high school students who care. All workshops free.

Contact: tech4silvers@gmail.com
