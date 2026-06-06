import { test, expect } from "@playwright/test";

test.describe("Tantrum Tower — Story Mode", () => {
  test("story start enters stage 1 without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/index.html");
    await page.locator("#story-start-btn").click();
    await expect(page.locator("canvas#game")).toBeVisible();
    await expect(page.locator("#hud")).toBeVisible();
    await page.waitForTimeout(1200);
    expect(errors, errors.join("\n")).toHaveLength(0);
  });
});
