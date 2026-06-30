import { describe, it, expect, beforeEach } from "vitest";
import { evaluateScamChecker, initScamChecker } from "../scripts/scam-checker.js";

describe("evaluateScamChecker", () => {
  it("returns reassuring guidance when nothing is checked", () => {
    const r = evaluateScamChecker(0);
    expect(r.level).toBe("none");
    expect(r.text).toMatch(/trust your gut/i);
  });

  it("returns caution for exactly one warning sign", () => {
    const r = evaluateScamChecker(1);
    expect(r.level).toBe("caution");
    expect(r.text).toMatch(/one warning sign is serious/i);
  });

  it("returns a strong, blame-free warning for two or more", () => {
    for (const n of [2, 3, 7, 10]) {
      const r = evaluateScamChecker(n);
      expect(r.level).toBe("alert");
      expect(r.text).toMatch(/almost certainly a scam/i);
      expect(r.text).toMatch(/not your fault/i);
    }
  });

  it("treats negative or junk input as zero", () => {
    expect(evaluateScamChecker(-3).level).toBe("none");
    expect(evaluateScamChecker(NaN).level).toBe("none");
    expect(evaluateScamChecker(undefined).level).toBe("none");
  });
});

describe("initScamChecker (DOM)", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <form data-scam-checker>
        <input type="checkbox" data-sign>
        <input type="checkbox" data-sign>
        <input type="checkbox" data-sign>
        <div class="result" data-result data-level="none" aria-live="polite">
          <p class="result__head"><svg class="result__icon"></svg><span data-result-title></span></p>
          <p data-result-text></p>
        </div>
      </form>`;
  });

  it("updates the live result as boxes are checked", () => {
    initScamChecker(document);
    const boxes = document.querySelectorAll("[data-sign]");
    const result = document.querySelector("[data-result]");

    expect(result.getAttribute("data-level")).toBe("none");

    boxes[0].checked = true;
    boxes[0].dispatchEvent(new Event("change"));
    expect(result.getAttribute("data-level")).toBe("caution");

    boxes[1].checked = true;
    boxes[1].dispatchEvent(new Event("change"));
    expect(result.getAttribute("data-level")).toBe("alert");
    expect(document.querySelector("[data-result-text]").textContent).toMatch(/scam/i);
  });

  it("keeps the result region announced via aria-live", () => {
    initScamChecker(document);
    const result = document.querySelector("[data-result]");
    expect(result.getAttribute("aria-live")).toBe("polite");
  });
});
