import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/projects/lipaaction", "/projects/fire-detection", "/projects/chronicle", "/no-such-page"];

// A small answer for the graph, so it is on the page and gets checked too.
const GRAPH = {
  total: 3,
  days: [
    { date: "2026-11-01", level: 0, count: 0 },
    { date: "2026-11-02", level: 2, count: 3 },
  ],
};

for (const colorScheme of ["light", "dark"]) {
  for (const path of PAGES) {
    test(`no accessibility violations: ${path} in ${colorScheme}`, async ({ page }) => {
      await page.route("**/api/contributions", (route) => route.fulfill({ json: GRAPH }));
      await page.emulateMedia({ colorScheme });
      await page.goto(path, { waitUntil: "networkidle" });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "best-practice"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
  }
}
