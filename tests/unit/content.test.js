// Checks src/data/content.js against the files in public/, so a typo in a
// path, a missing screenshot copy or a wrong shotSize fails `npm test`
// instead of showing up as a broken picture on the site.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { profile, projects, skills } from "../../src/data/content.js";
import { logos } from "../../src/data/logos.js";
import { copyPath, copyWidths } from "../../src/imageCopies.js";

const publicFile = (path) => fileURLToPath(new URL(`../../public${path}`, import.meta.url));
const size = async (path) => {
  const { width, height } = await sharp(publicFile(path)).metadata();
  return { width, height };
};

// The statuses StatusBadge has a dot colour for, and the project accents.
const STATUSES = ["SHIPPED", "COMPLETED", "IN PROGRESS"];
const ACCENTS = ["signal", "ok", "amber"];

describe("profile", () => {
  it("links to GitHub and LinkedIn over https", () => {
    expect(profile.github).toMatch(/^https:\/\/github\.com\//);
    expect(profile.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\/in\//);
  });

  it("has a phone link in international form", () => {
    expect(profile.phoneHref).toMatch(/^tel:\+63\d{10}$/);
  });

  it("points to files that exist", () => {
    for (const path of [profile.resume, profile.image].filter(Boolean)) {
      expect(existsSync(publicFile(path)), path).toBe(true);
    }
  });
});

describe("skills", () => {
  it("only uses logos that logos.js has", () => {
    for (const item of skills.flatMap((group) => group.items)) {
      if (item.logo) expect(logos, `${item.name} logo`).toHaveProperty(item.logo);
    }
  });
});

describe("projects", () => {
  it("have unique ids made of lowercase letters, digits and dashes", () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  for (const project of projects) {
    describe(project.name, () => {
      it("has the fields the pages show", () => {
        for (const key of ["name", "tag", "description", "overview", "role", "team"]) {
          expect(project[key], key).toBeTruthy();
        }
        expect(project.year).toBeGreaterThan(2000);
        expect(project.stack.length).toBeGreaterThan(0);
        expect(STATUSES).toContain(project.status);
        expect(ACCENTS).toContain(project.accent);
        expect(project.github).toMatch(/^https:\/\/github\.com\//);
        if (project.live) expect(project.live).toMatch(/^https:\/\//);
        expect(project.contribution.length).toBeGreaterThan(0);
        expect(project.features.length).toBeGreaterThan(0);
      });

      const shots = [
        ...(project.image ? [{ src: project.image, alt: project.imageAlt, size: project.shotSize }] : []),
        ...(project.screenshots ?? []).map((shot) => ({ ...shot, size: project.shotSize })),
        ...(project.phoneScreenshots ?? []).map((shot) => ({ ...shot, size: project.phoneShotSize })),
      ];

      it("has alt text for every screenshot", () => {
        for (const shot of shots) expect(shot.alt, shot.src).toBeTruthy();
      });

      it("has every screenshot and its smaller copies, at the size content.js gives", async () => {
        for (const shot of shots) {
          expect(existsSync(publicFile(shot.src)), shot.src).toBe(true);
          expect(await size(shot.src), `${shot.src} size`).toEqual(shot.size);
          for (const width of copyWidths(shot.size)) {
            expect(existsSync(publicFile(copyPath(shot.src, width))), copyPath(shot.src, width)).toBe(true);
          }
        }
      });

      it("has a 1200x630 link-preview card", async () => {
        const card = `/og/${project.id}.png`;
        expect(existsSync(publicFile(card)), card).toBe(true);
        expect(await size(card)).toEqual({ width: 1200, height: 630 });
      });
    });
  }
});
