import { describe, expect, it } from "vitest";
import { copyPath, copyWidths, isCopy, srcSet } from "../../src/imageCopies.js";

const WIDE = { width: 1900, height: 790 };
const PHONE = { width: 780, height: 1688 };

describe("copyWidths", () => {
  it("makes three copies of a wide shot", () => {
    expect(copyWidths(WIDE)).toEqual([640, 1024, 1280]);
  });

  it("makes two copies of a portrait phone shot", () => {
    expect(copyWidths(PHONE)).toEqual([360, 480]);
  });

  it("never makes a copy as wide as the original or wider", () => {
    expect(copyWidths({ width: 1024, height: 640 })).toEqual([640]);
    expect(copyWidths({ width: 600, height: 400 })).toEqual([]);
  });
});

describe("copyPath and isCopy", () => {
  it("names a copy after its original and width", () => {
    expect(copyPath("/projects/a/shot.webp", 640)).toBe("/projects/a/shot-640w.webp");
  });

  it("gives copies of other formats the .webp extension", () => {
    expect(copyPath("/projects/a/photo.jpg", 1024)).toBe("/projects/a/photo-1024w.webp");
  });

  it("tells copies from originals", () => {
    expect(isCopy("/projects/a/shot-640w.webp")).toBe(true);
    expect(isCopy("/projects/a/shot.webp")).toBe(false);
  });
});

describe("srcSet", () => {
  it("lists the copies, then the original at its real width", () => {
    expect(srcSet("/p/s.webp", WIDE)).toBe(
      "/p/s-640w.webp 640w, /p/s-1024w.webp 1024w, /p/s-1280w.webp 1280w, /p/s.webp 1900w"
    );
  });

  it("is undefined without a size or a source", () => {
    expect(srcSet("/p/s.webp", undefined)).toBeUndefined();
    expect(srcSet("/p/s.webp", { width: 1900 })).toBeUndefined();
    expect(srcSet(null, WIDE)).toBeUndefined();
  });
});
