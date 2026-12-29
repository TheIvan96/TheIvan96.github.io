import { expect, test } from "@playwright/test";
import { comboboxPath as url } from "../src/content/site";

test("print hides navigation and replaces demos with images", async ({
  page,
}) => {
  await page.goto(url);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("body > header")).toBeHidden();
  await expect(page.locator("nav[aria-labelledby='toc-title']")).toBeHidden();
  await expect(page.locator("#demo-accessible input")).toBeHidden();
  await expect(page.locator('[data-demo="broken"] input')).toBeHidden();
  await expect(page.locator("#demo-react-aria input")).toBeHidden();
  const images = page.getByRole("img", { name: /combobox with its list of regions open/ });
  await expect(images).toHaveCount(3);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test("the PDF exists and is tagged", async ({ request }) => {
  const response = await request.get("/case-studies/accessible-combobox.pdf");
  expect(response.ok()).toBe(true);
  const body = (await response.body()).toString("latin1");
  expect(body.startsWith("%PDF-")).toBe(true);
  expect(body).toContain("/StructTreeRoot");
});
