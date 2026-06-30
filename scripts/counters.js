// Impact-stat counters. On first scroll into view, count up once to the target.
// Honors prefers-reduced-motion (leaves the static final number in place).

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/** Value to display at a given animation progress (0..1). */
export function countValue(target, progress) {
  const clamped = Math.min(1, Math.max(0, progress));
  return Math.round(target * easeOutCubic(clamped));
}

/** Format a number with thousands separators, plus an optional suffix. */
export function formatCount(value, suffix = "") {
  return value.toLocaleString("en-US") + suffix;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function animate(el, duration = 1500) {
  const target = Number(el.getAttribute("data-count")) || 0;
  const suffix = el.getAttribute("data-suffix") || "";
  const start = performance.now();
  let done = false;

  function finish() {
    if (done) return;
    done = true;
    el.textContent = formatCount(target, suffix);
  }

  function frame(now) {
    if (done) return;
    const progress = (now - start) / duration;
    if (progress >= 1) return finish();
    el.textContent = formatCount(countValue(target, progress), suffix);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  // Guarantee the final value even if rAF is throttled or the tab is backgrounded.
  setTimeout(finish, duration + 100);
}

export function initCounters(root = document) {
  const nums = Array.from(root.querySelectorAll("[data-count]"));
  if (nums.length === 0) return;

  // Reduced motion or no IntersectionObserver: keep the static HTML value.
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  nums.forEach((el) => observer.observe(el));
}
