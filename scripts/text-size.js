// Text-size control: "Normal" / "Larger".
// Larger mode sets data-text-size="larger" on <html>, which raises the
// --type-scale token in tokens.css so every rem-based font grows together.
// Persisted in sessionStorage (iframe-safe).

const STORAGE_KEY = "t4s-text-size";

/** Normalise any input to a valid size name. */
export function normalizeSize(value) {
  return value === "larger" ? "larger" : "normal";
}

/**
 * Apply a text size to the document root and persist it.
 * Returns the size that was applied.
 */
export function setTextSize(value, { root = document.documentElement, storage } = {}) {
  const size = normalizeSize(value);
  if (size === "larger") {
    root.setAttribute("data-text-size", "larger");
  } else {
    root.removeAttribute("data-text-size");
  }
  try {
    (storage ?? window.sessionStorage).setItem(STORAGE_KEY, size);
  } catch (e) {
    /* storage blocked — the in-page attribute still works for this visit */
  }
  return size;
}

/** Read the current size from the root element. */
export function getTextSize(root = document.documentElement) {
  return root.getAttribute("data-text-size") === "larger" ? "larger" : "normal";
}

/** Reflect the active size on the two toggle buttons via aria-pressed. */
export function syncButtons(buttons, size) {
  buttons.forEach((btn) => {
    const isActive = btn.getAttribute("data-text-size-set") === size;
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

export function initTextSize(root = document) {
  const buttons = Array.from(root.querySelectorAll("[data-text-size-set]"));
  if (buttons.length === 0) return;
  syncButtons(buttons, getTextSize(document.documentElement));
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const applied = setTextSize(btn.getAttribute("data-text-size-set"));
      syncButtons(buttons, applied);
    });
  });
}
