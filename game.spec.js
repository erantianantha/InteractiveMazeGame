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
    for (let size = 7; size <= 16; size++) {
      await expect(page.locator("#level")).toHaveText(size - 6 + " / 10");
      if (size === 12) {
        const banked = await page.locator("#score").innerText();
        const walls = await page
          .locator("#maze path")
          .first()
          .getAttribute("d");
        await press("d");
        await page.clock.fastForward(60000);
        await page.getByRole("button", { name: "Retry level" }).click();
        await expect(page.locator("#score")).toHaveText(banked);
        await expect(page.locator("#maze path").first()).toHaveAttribute(
          "d",
          walls,
        );
        await expect(page.locator("#level")).toHaveText("6 / 10");
      }
      for (const key of ["ArrowRight", "s"])
        for (let i = 1; i < size; i++) await press(key);
      if (size < 16) await page.locator("#action").click();
    }
    await expect(page.locator("#message")).toHaveText("Run complete!");
    const score = await page.locator("#score").innerText();
    expect(Number(score)).toBeGreaterThan(0);
    await page.reload();
    await expect(page.locator("#best")).toHaveText(score);
  });
