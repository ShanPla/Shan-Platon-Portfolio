import { describe, expect, it } from "vitest";
import { currentStreak, pad, prefersReducedMotion } from "../../src/utils.js";

describe("pad", () => {
  it("gives single digits a leading zero", () => {
    expect(pad(1)).toBe("01");
    expect(pad(9)).toBe("09");
  });

  it("leaves two digits as they are", () => {
    expect(pad(10)).toBe("10");
    expect(pad(42)).toBe("42");
  });
});

describe("currentStreak", () => {
  const days = (...counts) => counts.map((count) => ({ count }));

  it("counts the days in a row up to today", () => {
    expect(currentStreak(days(1, 0, 2, 3, 1))).toBe(3);
  });

  it("doesn't break on a today with nothing yet", () => {
    expect(currentStreak(days(0, 2, 3, 0))).toBe(2);
  });

  it("is zero after a missed day", () => {
    expect(currentStreak(days(2, 0, 0))).toBe(0);
    expect(currentStreak([])).toBe(0);
  });
});

describe("prefersReducedMotion", () => {
  it("is false where there is no window (the build, these tests)", () => {
    expect(prefersReducedMotion()).toBe(false);
  });
});
