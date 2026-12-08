import { expect, test } from "@playwright/test";

// Every page should load without errors. Vercel Analytics only exists on
// Vercel, so its script failing to load under vite preview is expected.
// One test runs at a time per worker, so one list per worker is enough.
let errors = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    if (!request.url().includes("/_vercel/")) errors.push(`failed: ${request.url()}`);
  });
});

test.afterEach(() => {
  expect(errors, "page errors").toEqual([]);
});

test("home page shows every section", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Shan Christian Platon/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Shan Platon");
  for (const id of ["about", "skills", "projects", "contact"]) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await expect(page.locator('#contact a[href^="mailto:"]').first()).toBeVisible();
});

for (const [id, name] of [
  ["lipaaction", "LipaAction"],
  ["fire-detection", "ESP32 Fire Detection"],
  ["chronicle", "The Chronicle"],
]) {
  test(`project page: ${name}`, async ({ page }) => {
    await page.goto(`/projects/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page).toHaveTitle(`${name} — Shan Platon`);
    await expect(page.getByRole("link", { name: /Next project/ })).toBeVisible();
    await expect(page.locator("footer")).toContainText("LinkedIn");
  });
}

test("a project link on the home page opens its page", async ({ page }) => {
  await page.goto("/");
  await page.locator('#projects a[href="/projects/chronicle"]').click();
  await expect(page).toHaveURL(/\/projects\/chronicle$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Chronicle");
});

test("an unknown address shows Page not found", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
});

test("the theme switch turns dark mode on and remembers it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toggle = page.getByRole("switch", { name: "Dark mode" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the header reaches the Skills section", async ({ page }) => {
  await page.goto("/");
  await page.locator('header a[href="#skills"]:visible').click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.locator("#skills")).toBeInViewport();
});

test("phones keep the section links in a second header row", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phones only");
  await page.goto("/");
  const toggle = await page.getByRole("switch", { name: "Dark mode" }).boundingBox();
  for (const id of ["about", "skills", "projects"]) {
    const link = await page.locator(`header a[href="#${id}"]:visible`).boundingBox();
    expect(link.y, id).toBeGreaterThan(toggle.y + toggle.height);
  }
});

test("the address follows the section, and a reload stays there", async ({ page }) => {
  await page.goto("/");
  const before = await page.evaluate(() => history.length);
  await page.evaluate(() => document.getElementById("skills").scrollIntoView({ behavior: "instant" }));
  await expect(page).toHaveURL(/#skills$/);
  expect(await page.evaluate(() => history.length)).toBe(before);

  const y = await page.evaluate(() => window.scrollY);
  await page.reload();
  await expect(page).toHaveURL(/#skills$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(y, -1);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page).toHaveURL(/\/$/);
});

test("the GitHub graph shows inside the GitHub tile, or stays out if it can't load", async ({ page }) => {
  const days = [
    { date: "2026-11-01", level: 0, count: 0 },
    { date: "2026-11-02", level: 2, count: 3 },
  ];
  await page.route("**/api/contributions", (route) => route.fulfill({ json: { total: 1234, days } }));
  await page.goto("/");
  const graph = page.getByRole("img", { name: "GitHub contribution graph for the last year" });
  await expect(graph).toBeAttached();
  const tile = page.getByRole("link", { name: /More on GitHub/ });
  await expect(tile).toContainText("1,234 contributions in the last year");
  await expect(tile.getByRole("img", { name: "GitHub contribution graph for the last year" })).toBeAttached();
  await expect(graph.locator("span[title]")).toHaveCount(2);

  // vite preview has no /api, like any failure.
  await page.unroute("**/api/contributions");
  await page.reload();
  await expect(page.locator("#projects")).toContainText("More on GitHub");
  await expect(page.locator("#projects")).not.toContainText("contributions in the last year");
});

test("the screenshot viewer opens, zooms and closes", async ({ page }) => {
  await page.goto("/projects/lipaaction");
  await page.getByRole("button", { name: "Open larger view" }).first().click();
  const viewer = page.getByRole("dialog");
  await expect(viewer).toBeVisible();
  await viewer.getByRole("button", { name: "Zoom" }).click();
  await expect(viewer.getByRole("button", { name: "Zoom" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(viewer.getByRole("button", { name: "Zoom" })).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});
