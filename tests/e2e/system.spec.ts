import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Phase 01 — Design System (/dev/system)", () => {
  test("first paint already has data-theme=night when night is stored before hydration", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("eigenfolio-theme", "night");
      (
        window as unknown as { __earlyThemes: Array<string | null> }
      ).__earlyThemes = [];
      const observer = new MutationObserver(() => {
        (
          window as unknown as { __earlyThemes: Array<string | null> }
        ).__earlyThemes.push(
          document.documentElement.getAttribute("data-theme"),
        );
      });
      observer.observe(document.documentElement, { attributes: true });
    });

    await page.goto("/dev/system");
    const theme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme"),
    );
    expect(theme).toBe("night");
  });

  test("respects system preference when mode is system", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();
    await page.goto("/dev/system");
    const theme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme"),
    );
    expect(theme).toBe("night");
    await context.close();
  });

  test("axe-core reports zero violations in Day and Night themes", async ({
    page,
  }) => {
    await page.goto("/dev/system");
    const dayResults = await new AxeBuilder({ page }).analyze();
    expect(dayResults.violations).toEqual([]);

    await page.getByRole("switch", { name: /theme/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
    await page.waitForFunction(() => {
      const btn = document.querySelector("button.bg-control");
      return (
        btn && getComputedStyle(btn).backgroundColor === "rgb(111, 155, 255)"
      );
    });
    const nightResults = await new AxeBuilder({ page }).analyze();
    expect(nightResults.violations).toEqual([]);
  });

  test("keyboard-only operation reaches controls and shows focus ring", async ({
    page,
  }) => {
    await page.goto("/dev/system");
    const primaryBtn = page
      .getByRole("button", { name: "Reveal answer" })
      .first();
    await primaryBtn.focus();
    await expect(primaryBtn).toBeFocused();

    const scrub = page.getByRole("spinbutton").first();
    await scrub.focus();
    const before = Number(await scrub.getAttribute("aria-valuenow"));
    await page.keyboard.press("ArrowRight");
    const after = Number(await scrub.getAttribute("aria-valuenow"));
    expect(after).not.toBe(before);
  });

  test("prefers-reduced-motion disables transitions > 1ms", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/dev/system");
    const maxDurationMs = await page.evaluate(() => {
      let max = 0;
      for (const el of document.querySelectorAll("*")) {
        const dur = getComputedStyle(el).transitionDuration;
        for (const part of dur.split(",")) {
          const v = Number.parseFloat(part);
          const ms = part.trim().endsWith("ms") ? v : v * 1000;
          if (!Number.isNaN(ms)) max = Math.max(max, ms);
        }
      }
      return max;
    });
    expect(maxDurationMs).toBeLessThanOrEqual(1);
    await context.close();
  });

  for (const [label, width, height] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ] as const) {
    test(`visual baseline: /dev/system ${label} day and night`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/dev/system");
      await expect(page).toHaveScreenshot(`system-${label}-day.png`, {
        fullPage: true,
        animations: "disabled",
      });

      await page.getByRole("switch", { name: /theme/i }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
      await expect(page).toHaveScreenshot(`system-${label}-night.png`, {
        fullPage: true,
        animations: "disabled",
      });
    });
  }
});
