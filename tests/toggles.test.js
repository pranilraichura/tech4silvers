import { describe, it, expect, beforeEach } from "vitest";
import {
  setTextSize,
  normalizeSize,
  getTextSize,
  syncButtons,
  initTextSize,
} from "../scripts/text-size.js";
import { setTheme, nextTheme, normalizeTheme, getTheme, initTheme } from "../scripts/theme.js";

/** A minimal in-memory storage stand-in. */
function fakeStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

describe("text size", () => {
  it("normalises unknown values to 'normal'", () => {
    expect(normalizeSize("larger")).toBe("larger");
    expect(normalizeSize("huge")).toBe("normal");
    expect(normalizeSize(undefined)).toBe("normal");
  });

  it("sets and clears the root attribute and persists the choice", () => {
    const root = document.createElement("html");
    const storage = fakeStorage();

    setTextSize("larger", { root, storage });
    expect(root.getAttribute("data-text-size")).toBe("larger");
    expect(storage.getItem("t4s-text-size")).toBe("larger");
    expect(getTextSize(root)).toBe("larger");

    setTextSize("normal", { root, storage });
    expect(root.hasAttribute("data-text-size")).toBe(false);
    expect(storage.getItem("t4s-text-size")).toBe("normal");
  });

  it("reflects state on the buttons via aria-pressed", () => {
    document.body.innerHTML = `
      <button data-text-size-set="normal" aria-pressed="true"></button>
      <button data-text-size-set="larger" aria-pressed="false"></button>`;
    const buttons = Array.from(document.querySelectorAll("[data-text-size-set]"));
    syncButtons(buttons, "larger");
    expect(buttons[0].getAttribute("aria-pressed")).toBe("false");
    expect(buttons[1].getAttribute("aria-pressed")).toBe("true");
  });

  it("wires button clicks end-to-end", () => {
    document.documentElement.removeAttribute("data-text-size");
    document.body.innerHTML = `
      <button data-text-size-set="normal" aria-pressed="true"></button>
      <button data-text-size-set="larger" aria-pressed="false"></button>`;
    initTextSize(document);
    const larger = document.querySelector('[data-text-size-set="larger"]');
    larger.dispatchEvent(new Event("click"));
    expect(document.documentElement.getAttribute("data-text-size")).toBe("larger");
    expect(larger.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("theme", () => {
  it("toggles between light and dark", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("light");
    expect(normalizeTheme("nonsense")).toBe("light");
  });

  it("applies and persists the theme", () => {
    const root = document.createElement("html");
    const storage = fakeStorage();
    setTheme("dark", { root, storage });
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(storage.getItem("t4s-theme")).toBe("dark");
    expect(getTheme(root)).toBe("dark");
  });

  it("updates the toggle button label and ARIA on click", () => {
    document.documentElement.setAttribute("data-theme", "light");
    document.body.innerHTML = `
      <button data-theme-toggle aria-pressed="false" aria-label="Switch to dark mode">
        <svg data-theme-icon="dark"></svg>
        <svg data-theme-icon="light" hidden></svg>
        <span data-theme-label>Dark</span>
      </button>`;
    initTheme(document);
    const btn = document.querySelector("[data-theme-toggle]");
    btn.dispatchEvent(new Event("click"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    expect(btn.querySelector("[data-theme-label]").textContent).toBe("Light");
  });
});
