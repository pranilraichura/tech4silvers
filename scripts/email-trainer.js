// Spot-the-scam email trainer: four hotspots; reveal an explanation when each
// is activated; track progress; show a completion message at 4 of 4.
// createTrainerState holds the logic and is unit-tested without a DOM.

export function createTrainerState(total = 4) {
  const found = new Set();
  return {
    /** Mark a hotspot found. Returns a snapshot of progress. */
    find(id) {
      const isNew = !found.has(id);
      found.add(id);
      return {
        id,
        isNew,
        count: found.size,
        total,
        complete: found.size >= total,
      };
    },
    has(id) {
      return found.has(id);
    },
    get count() {
      return found.size;
    },
    get complete() {
      return found.size >= total;
    },
  };
}

export function initEmailTrainer(root = document) {
  const trainer = root.querySelector("[data-trainer]");
  if (!trainer) return;
  const hotspots = Array.from(trainer.querySelectorAll("[data-hotspot]"));
  const counter = trainer.querySelector("[data-counter]");
  const done = trainer.querySelector("[data-done]");
  const state = createTrainerState(hotspots.length || 4);

  function activate(button) {
    const id = button.getAttribute("data-hotspot");
    const snapshot = state.find(id);
    button.setAttribute("aria-pressed", "true");

    const revealId = button.getAttribute("aria-controls");
    const reveal = revealId ? root.getElementById?.(revealId) ?? document.getElementById(revealId) : null;
    if (reveal) reveal.hidden = false;

    if (counter) counter.textContent = String(snapshot.count);
    if (done && snapshot.complete) done.hidden = false;
  }

  hotspots.forEach((button) => {
    button.addEventListener("click", () => activate(button));
  });
}
