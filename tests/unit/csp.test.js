// The Content-Security-Policy in vercel.json allows the inline scripts in
// index.html by their hash. Editing such a script changes its hash and
// would block it on the live site; this test catches that first.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

// Browsers hash a script's text after turning CRLF into LF, so this does too
// (a Windows checkout has CRLF; the files in git have LF).
const html = read("index.html").replace(/\r\n/g, "\n");
const vercel = JSON.parse(read("vercel.json"));

const csp = vercel.headers
  .flatMap((rule) => rule.headers)
  .find((header) => header.key === "Content-Security-Policy").value;
const scriptSrc = csp.split(";").map((part) => part.trim()).find((part) => part.startsWith("script-src"));

// Inline scripts that run: no src, and not a data block like the JSON-LD.
const inline = [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)]
  .filter(([, attrs = ""]) => !/\bsrc=/.test(attrs) && !/type="application\/ld\+json"/.test(attrs))
  .map(([, , body]) => body);

describe("Content-Security-Policy", () => {
  it("has a script-src without unsafe-inline", () => {
    expect(scriptSrc).toBeTruthy();
    expect(scriptSrc).not.toContain("unsafe-inline");
  });

  it("allows each inline script in index.html by its current hash", () => {
    expect(inline.length).toBeGreaterThan(0);
    for (const body of inline) {
      const hash = createHash("sha256").update(body).digest("base64");
      expect(scriptSrc, `index.html script needs 'sha256-${hash}' in vercel.json`).toContain(`'sha256-${hash}'`);
    }
  });

  it("blocks framing and plugins", () => {
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });
});
