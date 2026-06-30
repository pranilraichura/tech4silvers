import { describe, it, expect, beforeEach } from "vitest";
import { createTrainerState, initEmailTrainer } from "../scripts/email-trainer.js";

describe("createTrainerState", () => {
  it("counts unique hotspots and reports completion at the total", () => {
    const state = createTrainerState(4);
    expect(state.count).toBe(0);
    expect(state.complete).toBe(false);

    expect(state.find("sender").count).toBe(1);
    expect(state.find("subject").count).toBe(2);
    expect(state.find("bcc").count).toBe(3);
    const last = state.find("link");
    expect(last.count).toBe(4);
    expect(last.complete).toBe(true);
  });

  it("does not double-count the same hotspot", () => {
    const state = createTrainerState(4);
    state.find("sender");
    const again = state.find("sender");
    expect(again.isNew).toBe(false);
    expect(state.count).toBe(1);
  });
});

describe("initEmailTrainer (DOM)", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div data-trainer>
        <span data-counter>0</span>
        <button data-hotspot="sender" aria-pressed="false" aria-controls="r-sender"></button>
        <button data-hotspot="subject" aria-pressed="false" aria-controls="r-subject"></button>
        <button data-hotspot="bcc" aria-pressed="false" aria-controls="r-bcc"></button>
        <button data-hotspot="link" aria-pressed="false" aria-controls="r-link"></button>
        <div id="r-sender" hidden></div>
        <div id="r-subject" hidden></div>
        <div id="r-bcc" hidden></div>
        <div id="r-link" hidden></div>
        <div data-done hidden></div>
      </div>`;
  });

  it("reveals an explanation and advances the counter on activation", () => {
    initEmailTrainer(document);
    const sender = document.querySelector('[data-hotspot="sender"]');
    sender.dispatchEvent(new Event("click"));

    expect(sender.getAttribute("aria-pressed")).toBe("true");
    expect(document.getElementById("r-sender").hidden).toBe(false);
    expect(document.querySelector("[data-counter]").textContent).toBe("1");
    expect(document.querySelector("[data-done]").hidden).toBe(true);
  });

  it("shows the completion message only after all four are found", () => {
    initEmailTrainer(document);
    ["sender", "subject", "bcc", "link"].forEach((id) => {
      document.querySelector(`[data-hotspot="${id}"]`).dispatchEvent(new Event("click"));
    });
    expect(document.querySelector("[data-counter]").textContent).toBe("4");
    expect(document.querySelector("[data-done]").hidden).toBe(false);
  });
});
