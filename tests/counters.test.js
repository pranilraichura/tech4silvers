import { describe, it, expect } from "vitest";
import { easeOutCubic, countValue, formatCount } from "../scripts/counters.js";

describe("counter math", () => {
  it("eases from 0 to 1", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5); // ease-out front-loads
  });

  it("clamps progress and rounds to the target", () => {
    expect(countValue(1000, 0)).toBe(0);
    expect(countValue(1000, 1)).toBe(1000);
    expect(countValue(1000, 2)).toBe(1000); // clamped
    expect(countValue(1000, -1)).toBe(0); // clamped
  });

  it("formats with separators and suffix", () => {
    expect(formatCount(1000, "+")).toBe("1,000+");
    expect(formatCount(15, "+")).toBe("15+");
    expect(formatCount(50)).toBe("50");
  });
});
