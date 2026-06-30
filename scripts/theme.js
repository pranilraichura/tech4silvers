// Dark / light theme toggle.
// Light is the default by design. The choice persists in sessionStorage
// (not localStorage, which can fail inside some embedded iframes).

const STORAGE_KEY = "t4s-theme";

/** Pure helper: given the current theme, return the one to switch to. */
export function nextTheme(current) {
  return current === "dark" ? "light" : "dark";
}

/** Normalise any input to a valid theme name. */
export function normalizeTheme(value) {
  return value === "dark" ? "dark" : "light";
}

/**
 * Apply a theme to the document root and persist it.
 * Returns the theme that was applied.
 */
export function setTheme(value, { root = document.documentElement, storage } = {}) {
  const theme = normalizeTheme(value);
  root.setAttribute("data-theme", theme);
  try {
    (storage ?? window.sessionStorage).setItem(STORAGE_KEY, theme);
  } catch (e) {
    /* storage blocked — the in-page attribute still works for this visit */
  }
  return theme;
}

/** Read the current theme from the root element. */
export function getTheme(root = document.documentElement) {
  return normalizeTheme(root.getAttribute("data-theme"));
}

/** Reflect the active theme on the toggle button (icon, label, ARIA). */
function syncButton(button, theme) {
  const isDark = theme === "dark";
  const moon = button.querySelector('[data-theme-icon="dark"]');
  const sun = button.querySelector('[data-theme-icon="light"]');
  const label = button.querySelector("[data-theme-label]");
  if (moon) moon.hidden = isDark;
  if (sun) sun.hidden = !isDark;
  if (label) label.textContent = isDark ? "Light" : "Dark";
  button.setAttribute("aria-pressed", String(isDark));
  button.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

export function initTheme(root = document) {
  const button = root.querySelector("[data-theme-toggle]");
  if (!button) return;
  syncButton(button, getTheme(document.documentElement));
  button.addEventListener("click", () => {
    const applied = setTheme(nextTheme(getTheme(document.documentElement)));
    syncButton(button, applied);
  });
}
