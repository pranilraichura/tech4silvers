// Gentle opacity-only fade-in for sections as they enter the viewport.
// No translation, no parallax. Disabled entirely under prefers-reduced-motion
// (the CSS @media rule also forces these elements visible as a backstop).

export function initFadeIn(root = document) {
  const els = Array.from(root.querySelectorAll(".fade-in"));
  if (els.length === 0) return;

  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  els.forEach((el) => observer.observe(el));
}
