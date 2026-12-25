import { test, expect } from "@playwright/test";

test("loads the experience and starts a playable investigation", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveTitle(/THE NULL TEST/i);
  await expect(page.locator("#intro")).toBeVisible();
  await expect(page.locator("#startBtn")).toBeVisible();

  await page.locator("#startBtn").click();
  await expect(page.locator("#game")).toBeVisible();
  await expect(page.locator("#hudChapter")).toHaveText("TEST CHAMBER");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await expect(page.locator("#sceneHotspots button[data-object='clock1']")).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("mobile layout has no horizontal page overflow and supports touch investigation", async ({ page, isMobile }) => {
  await page.goto("./");
  await page.locator("#startBtn").click();
  await expect(page.locator("#game")).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
    stage: document.querySelector("#stage-wrap").getBoundingClientRect().width,
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1);
  expect(dimensions.stage).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Inspect Clock A" }).click();
  await expect(page.locator("#objectName")).toHaveText("CLOCK A");
  await page.locator('.controls button[data-action="wait"]').click();
  await expect(page.locator("#cycleLabel")).toHaveText("01");
  await expect(page.locator("#statusText")).not.toBeEmpty();
  if (isMobile) expect(dimensions.viewport).toBeLessThan(600);
});

test("pause menu exposes safe case backup export", async ({ page }) => {
  await page.goto("./");
  await page.locator("#startBtn").click();
  await page.locator('.controls button[data-action="pause"]').click();
  await expect(page.locator("#modal")).toBeVisible();
  await expect(page.getByRole("button", { name: "EXPORT CASE BACKUP" })).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "EXPORT CASE BACKUP" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("the-null-test-case-backup.json");
  await expect(page.locator("#statusText")).toContainText("CASE BACKUP EXPORTED");
});

test("PWA manifest and service worker are available", async ({ page, request }) => {
  const manifestResponse = await request.get("./manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe("THE NULL TEST");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons?.length).toBeGreaterThan(0);

  await page.goto("./");
  await page.waitForFunction(() => "serviceWorker" in navigator);
  await expect.poll(() => page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return Boolean(registration?.active || registration?.installing || registration?.waiting);
  }), { timeout: 15000 }).toBeTruthy();
});
