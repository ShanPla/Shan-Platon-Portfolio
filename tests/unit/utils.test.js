import { describe, expect, it } from "vitest";
import { pad, prefersReducedMotion } from "../../src/utils.js";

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

describe("prefersReducedMotion", () => {
  it("is false where there is no window (the build, these tests)", () => {
    expect(prefersReducedMotion()).toBe(false);
  });
});
