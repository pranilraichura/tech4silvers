import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const tokens = readFileSync(resolve(process.cwd(), "styles/tokens.css"), "utf8");

// ---- WCAG relative-luminance contrast ----
function channel(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function ratio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// The palette as declared in tokens.css. Kept in sync via the drift test below.
const light = {
  bg: "#faf9f6",
  surface: "#f3f1ec",
  surfaceAlt: "#ebebe3",
  text: "#1c1a16",
  muted: "#5c5a55",
  faint: "#807d77",
  accent: "#1a6355",
  accentHover: "#0f4a3d",
  onAccent: "#faf9f6",
  danger: "#9a3412",
};
const dark = {
  bg: "#1a1917",
  surface: "#242220",
  text: "#cdcbc6",
  muted: "#a8a59e",
  accent: "#5fbba6",
  onAccent: "#14130f",
  danger: "#e6a07a",
};

describe("WCAG AA contrast — light mode", () => {
  it("body and secondary text clear 4.5:1 on every background", () => {
    expect(ratio(light.text, light.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.text, light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.text, light.surfaceAlt)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.muted, light.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.muted, light.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("accent works as link text and as a button background", () => {
    expect(ratio(light.accent, light.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.onAccent, light.accent)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.onAccent, light.accentHover)).toBeGreaterThanOrEqual(4.5);
  });

  it("danger text clears 4.5:1 and faint clears 3:1 (large/decorative only)", () => {
    expect(ratio(light.danger, light.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(light.faint, light.bg)).toBeGreaterThanOrEqual(3);
  });
});

describe("WCAG AA contrast — dark mode", () => {
  it("text, muted text, and accent all clear 4.5:1", () => {
    expect(ratio(dark.text, dark.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(dark.muted, dark.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(dark.accent, dark.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(dark.onAccent, dark.accent)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("token drift guard", () => {
  it("every hex used in these tests still appears in tokens.css", () => {
    const values = [...Object.values(light), ...Object.values(dark)];
    for (const hex of values) {
      expect(tokens.toLowerCase()).toContain(hex.toLowerCase());
    }
  });
});
