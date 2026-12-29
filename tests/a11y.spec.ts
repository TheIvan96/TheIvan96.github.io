import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/", "/case-studies/accessible-combobox/", "/404.html"];

for (const path of pages) {
  test(`axe: no WCAG 2.2 A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      // Broken on purpose; tests/combobox.spec.ts asserts that axe flags it.
      .exclude('[data-demo="broken"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
