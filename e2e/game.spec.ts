import { test, expect } from "@playwright/test";

// The game is served at the repo root (no Next route / hub in the standalone repo).
test.describe("Tantrum Tower", () => {
  test("game canvas mounts without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/index.html");
    await expect(page.locator("canvas#game")).toBeVisible();
    await page.waitForTimeout(1500);
    expect(errors, errors.join("\n")).toHaveLength(0);
  });

  test("gameplay runs without console errors after starting", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/index.html");
    await page.locator('#difficulty .diff-btn[data-mode="easy"]').click();
    await page.locator("#start-btn").click();
    // drive movement, every tactic, and a pause/resume cycle
    for (const key of ["KeyW", "Digit1", "KeyD", "Digit2", "KeyA", "Digit3", "Escape", "Escape"]) {
      await page.keyboard.press(key);
      await page.waitForTimeout(300);
    }
    await page.locator("#hire-toggle").click();
    const firstHire = page.locator("#hire-list .hire-card button:not([disabled])").first();
    if (await firstHire.count()) await firstHire.click();
    await page.waitForTimeout(1200);
    // restart (exercises dispose-on-rebuild)
    await page.keyboard.press("Escape");
    await page.locator("#restart-btn").click();
    await page.waitForTimeout(1500);
    expect(errors, errors.join("\n")).toHaveLength(0);
  });

  test("a site event fires and shows a valence-marked toast without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    // ?eventDelay test hook fires the first event ~0.3s after start (prod default is 18s)
    await page.goto("/index.html?eventDelay=0.3");
    await page.locator('#difficulty .diff-btn[data-mode="easy"]').click();
    await page.locator("#start-btn").click();
    const toast = page.locator("#toast");
    await expect(toast).toBeVisible({ timeout: 4000 });
    await expect(toast).toContainText(/[▲◆]/, { timeout: 4000 });
    expect(errors, errors.join("\n")).toHaveLength(0);
  });
});
