import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import axe from "axe-core";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");

// Rules that are meaningful without a rendering engine (we exclude
// color-contrast, which needs real layout; contrast is verified separately
// in contrast.test.js against the actual token values).
const RUN_ONLY = [
  "document-title",
  "html-has-lang",
  "html-lang-valid",
  "image-alt",
  "label",
  "button-name",
  "link-name",
  "list",
  "listitem",
  "definition-list",
  "dlitem",
  "heading-order",
  "empty-heading",
  "duplicate-id-aria",
  "aria-allowed-attr",
  "aria-required-attr",
  "aria-required-children",
  "aria-valid-attr",
  "aria-valid-attr-value",
  "aria-roles",
  "landmark-one-main",
  "form-field-multiple-labels",
];

describe("axe-core accessibility audit", () => {
  beforeAll(() => {
    // Carry the source <html> attributes (lang) onto the test document, since
    // injecting innerHTML replaces only the element's contents, not its tag.
    const langMatch = html.match(/<html[^>]*\blang="([^"]+)"/i);
    document.documentElement.setAttribute("lang", langMatch ? langMatch[1] : "");
    const inner = html
      .replace(/^[\s\S]*?<html[^>]*>/i, "")
      .replace(/<\/html>[\s\S]*$/i, "");
    document.documentElement.innerHTML = inner;
  });

  it("reports no violations for structural/ARIA rules", async () => {
    const results = await axe.run(document, {
      runOnly: { type: "rule", values: RUN_ONLY },
    });
    const summary = results.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.html).slice(0, 3),
    }));
    expect(summary).toEqual([]);
  });

  // Guards the wiring: each interactive control must live inside its component
  // root, or the init code can't find it (regression guard for the counter bug).
  it("wires the email trainer inside its root", () => {
    expect(document.querySelector("[data-trainer] [data-counter]")).not.toBeNull();
    expect(document.querySelector("[data-trainer] [data-reveal]")).not.toBeNull();
    expect(document.querySelector("[data-trainer] [data-done]")).not.toBeNull();
    for (const id of ["sender", "subject", "bcc", "link"]) {
      const btn = document.querySelector(`[data-hotspot="${id}"]`);
      expect(btn).not.toBeNull();
      expect(document.getElementById(btn.getAttribute("aria-controls"))).not.toBeNull();
    }
  });

  it("wires the scam-checker result inside its form", () => {
    expect(document.querySelector("[data-scam-checker] [data-result]")).not.toBeNull();
    expect(document.querySelector("[data-scam-checker] [data-result-text]")).not.toBeNull();
    expect(document.querySelectorAll("[data-scam-checker] [data-sign]").length).toBe(10);
  });
});
