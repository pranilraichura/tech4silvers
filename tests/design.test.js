import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (p) => readFileSync(resolve(process.cwd(), p), "utf8");

const tokens = read("styles/tokens.css");
const main = read("styles/main.css");
const css = (tokens + "\n" + main).toLowerCase();
const html = read("index.html").toLowerCase();

describe("anti-AI-slop design rules", () => {
  it("does not use any blacklisted font", () => {
    // Word-boundary matches so "inter" doesn't trip on "pointer"/"counter".
    for (const re of [/\binter\b/, /\bpoppins\b/, /\bspace grotesk\b/, /\bgeist\b/]) {
      expect(css).not.toMatch(re);
      expect(html).not.toMatch(re);
    }
  });

  it("uses the approved warm/humanist pairing", () => {
    expect(css).toContain("atkinson hyperlegible");
    expect(css).toContain("source serif 4");
  });

  it("has no gradients anywhere (no purple→blue, no decorative wallpaper)", () => {
    expect(css).not.toContain("linear-gradient");
    expect(css).not.toContain("radial-gradient");
    expect(css).not.toContain("conic-gradient");
  });

  it("uses no purple/indigo accent values", () => {
    for (const purple of ["#6366f1", "#7c3aed", "#8b5cf6", "#a855f7", "indigo", "blueviolet"]) {
      expect(css).not.toContain(purple);
    }
  });

  it("has no glassmorphism (backdrop blur on surfaces)", () => {
    expect(css).not.toContain("blur(");
  });

  it("never removes focus outlines", () => {
    expect(css).not.toContain("outline: none");
    expect(css).not.toContain("outline:none");
  });

  it("does not set dark mode as the permanent default", () => {
    // Dark mode only applies under an explicit attribute selector.
    expect(tokens).toMatch(/\[data-theme="dark"\]/);
    expect(tokens).not.toMatch(/:root\s*\{[^}]*--color-bg:\s*#1[0-9a-f]/i);
  });

  it("keeps the primary body font at 18px (1.125rem) and uses rem for type", () => {
    expect(tokens).toContain("--font-base: calc(1.125rem");
    // No px-based font-size declarations (rem only), except the 12pt print rule.
    expect(main).not.toMatch(/font-size:\s*\d+px/);
  });

  it("provides a visible, high-contrast focus ring", () => {
    expect(main).toContain("outline: 2px solid var(--color-focus)");
    expect(main).toContain("outline-offset: 3px");
  });
});
