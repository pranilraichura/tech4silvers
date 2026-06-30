// Entry point. Wires up every interactive piece once the DOM is ready.
// Each feature lives in its own module with a pure, testable core.

import { initTheme } from "./theme.js";
import { initTextSize } from "./text-size.js";
import { initNav } from "./nav.js";
import { initCounters } from "./counters.js";
import { initScamChecker } from "./scam-checker.js";
import { initEmailTrainer } from "./email-trainer.js";
import { initFadeIn } from "./fade-in.js";

function initPrint(root = document) {
  const button = root.querySelector("[data-print-button]");
  if (button) button.addEventListener("click", () => window.print());
}

function ready(fn) {
  if (document.readyState !== "loading") fn();
  else document.addEventListener("DOMContentLoaded", fn);
}

ready(() => {
  initTheme();
  initTextSize();
  initNav();
  initCounters();
  initScamChecker();
  initEmailTrainer();
  initFadeIn();
  initPrint();
});
