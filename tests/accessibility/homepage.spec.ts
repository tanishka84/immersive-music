import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("library, upload and player meet automated WCAG A and AA checks", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok(), "The homepage should return a successful response").toBe(true);

  for (const [hash, heading] of [["", "Music in motion."], ["#upload", "Add music"], ["#player", "Digital Horizon"]]) {
    await page.evaluate((nextHash) => { window.location.hash = nextHash; }, hash);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(
      violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        targets: nodes.map(({ target }) => target),
      })),
      `Accessibility violations in ${hash || "library"}`,
    ).toEqual([]);
  }
});
