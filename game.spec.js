import { test, expect } from "@playwright/test";
test.use({ launchOptions: { channel: "chrome" } });
for (const width of [390, 1280])
  test("full run at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.clock.install();
    await page.addInitScript(() => (Math.random = () => 0));
    await page.goto("http://127.0.0.1:8080");
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const press = (key) => page.keyboard.press(key);
    await press("ArrowLeft");
    await expect(page.locator("#pause")).toBeDisabled();
    await page.getByLabel("Right", { exact: true }).click();
    await press("Escape");
    await page.clock.fastForward(31000);
    await expect(page.locator("#message")).toHaveText("Paused");
    await press("Escape");
    await page.clock.fastForward(31000);
    await expect(page.locator("#message")).toHaveText("Time’s up");
    await page.locator("#action").click();
    for (const size of [7, 9, 11]) {
      for (const key of ["ArrowRight", "s"])
        for (let i = 1; i < size; i++) await press(key);
      if (size < 11) await page.locator("#action").click();
    }
    await expect(page.locator("#message")).toHaveText("Run complete!");
    const score = await page.locator("#score").innerText();
    expect(Number(score)).toBeGreaterThan(0);
    await page.reload();
    await expect(page.locator("#best")).toHaveText(score);
  });
