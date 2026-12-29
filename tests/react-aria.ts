import { expect, type Locator, type Page } from "@playwright/test";

// The React Aria demo ignores input that arrives before it has hydrated or
// in the same instant as focus, which only a script can do. Each step is
// retried until the page shows its result.
export async function typeAndHighlightFirst(
  page: Page,
  input: Locator,
  text: string,
  matches: number,
) {
  const options = page.getByRole("listbox").getByRole("option");
  await expect(async () => {
    await input.fill("");
    await input.fill(text);
    await expect(options).toHaveCount(matches, { timeout: 500 });
  }).toPass();
  await expect(async () => {
    if (!(await input.getAttribute("aria-activedescendant"))) {
      await page.keyboard.press("ArrowDown");
    }
    await expect(input).toHaveAttribute("aria-activedescendant", /.+/, {
      timeout: 500,
    });
  }).toPass();
}
