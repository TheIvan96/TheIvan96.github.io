import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Response } from "@playwright/test";
import { colorExplorerPath, comboboxPath } from "../src/content/site";

const view = (page: Page) =>
  page.getByRole("application", { name: "3D view of the colors" });
const rows = (page: Page) => page.getByRole("radio", { name: /^#/ });
const detail = (page: Page) =>
  page.getByRole("region", { name: "Selected color" });

// The 3D view loads when it is about to be on screen. The tool starts again from
// the address once React runs, so the heading can be replaced mid-scroll: retry.
const scrollToView = (page: Page) =>
  expect(() =>
    page
      .getByRole("heading", { name: "3D view", exact: true })
      .scrollIntoViewIfNeeded({ timeout: 1000 }),
  ).toPass();

const open = async (page: Page, search = "") => {
  await page.goto(colorExplorerPath + search);
  await scrollToView(page);
};

test("the hex field changes the base, and names a value it cannot read", async ({
  page,
}) => {
  await open(page);
  await expect(view(page)).toBeVisible();
  const field = page.getByLabel("Hex value");
  await field.fill("nope");
  await field.press("Enter");
  await expect(page.getByText("Not a color.")).toBeVisible();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await field.fill("#000");
  await field.press("Enter");
  await expect(field).toHaveValue("#000000");
  await expect(page.getByText("reach 4.5:1 against #000000")).toBeVisible();
  // Highest contrast first: white on black.
  await expect(page.getByRole("row").nth(1)).toContainText("#ffffff");
  await expect(page.getByRole("row").nth(1)).toContainText("21.00:1");
});

test("a higher contrast leaves fewer colors, and results are written out", async ({
  page,
}) => {
  await open(page, "?base=808080&min=3");
  await expect(page.getByLabel("3:1, large text and UI")).toBeChecked();
  await expect(page.getByRole("cell", { name: "Pass" }).first()).toBeVisible();
  // Mid grey reaches 7:1 with nothing: white gives 3.9 and black 5.3.
  await page.getByLabel("7:1, AAA normal text").check();
  await expect(page.getByText(/^0 of \d+ colors/)).toBeVisible();
  await expect(page.getByText("No color reaches 7:1")).toBeVisible();
  await page.getByLabel("Only colors that pass").uncheck();
  await expect(page.getByRole("cell", { name: "Fail" }).first()).toBeVisible();
});

test("the table selects with the keyboard, saves, and copies valid CSS", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "?base=000000");
  await expect(view(page)).toBeVisible();
  await rows(page).first().focus();
  await page.keyboard.press("Space");
  await expect(detail(page)).toContainText("21.00:1");
  await page.getByRole("button", { name: "Swap text and background" }).click();
  await expect(detail(page)).toContainText("Text #000000 on #ffffff");

  await page.getByRole("button", { name: "Save to palette" }).click();
  await expect(page.getByText("#ffffff saved.")).toBeVisible();
  await expect(
    detail(page).getByRole("link", { name: "Go to your palette" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save base color #000000" }).click();
  await expect(page.getByRole("heading", { name: "Your palette" })).toBeFocused();
  await expect(
    page.getByRole("row", { name: /#ffffff and #000000/ }),
  ).toContainText("Passes 7:1");
  await page.getByRole("button", { name: "Copy CSS variables" }).click();
  await expect(page.getByText("CSS variables copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    ":root {\n  --color-1: #ffffff;\n  --color-2: #000000;\n}",
  );
});

test("the address restores the view", async ({ page }) => {
  await open(page);
  await expect(view(page)).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  await page.getByLabel("Hex value").fill("#a4f000");
  await page.getByLabel("3:1, large text and UI").check();
  await page.getByRole("radio", { name: "Deuteranopia", exact: true }).check();
  await page.getByRole("button", { name: "Save base color" }).click();
  await expect(page).toHaveURL(/base=a4f000&min=3&sim=deutan&palette=a4f000$/);
  await page.reload();
  await expect(page.getByLabel("Hex value")).toHaveValue("#a4f000");
  await expect(page.getByLabel("3:1, large text and UI")).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Deuteranopia", exact: true }),
  ).toBeChecked();
  await expect(
    page.getByRole("button", { name: "Remove #a4f000" }),
  ).toBeVisible();
});

test("the 3D view turns with the keyboard and lets Tab out", async ({
  page,
}) => {
  await open(page);
  const marker = view(page).getByText("Base", { exact: true });
  await expect(marker).toBeVisible();
  // Its place inside the view, so that page scrolling does not count.
  const place = () => marker.locator("..").getAttribute("style");
  const start = await place();
  await view(page).focus();
  await page.keyboard.press("ArrowRight");
  expect(await place()).not.toEqual(start);
  await page.keyboard.press("0");
  expect(await place()).toEqual(start);
  await page.getByRole("button", { name: "Zoom in" }).click();
  expect(await place()).not.toEqual(start);
  await view(page).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Rotate left" })).toBeFocused();
});

test("clicking a point selects it, in the detail and in the table", async ({
  page,
}) => {
  await open(page, "?base=000000");
  await expect(view(page).getByText("Base", { exact: true })).toBeVisible();
  await view(page).click();
  const hex = await detail(page).getByText(/^#[0-9a-f]{6}$/).innerText();
  await page.getByLabel("Only colors that pass").uncheck();
  await view(page).click();
  await expect(page.getByRole("radio", { name: hex })).toBeChecked();
});

test("the wheel scrolls the page over the 3D view, and zooms with Ctrl", async ({
  page,
}) => {
  await open(page);
  const marker = view(page).getByText("Base", { exact: true });
  await expect(marker).toBeVisible();
  const place = () => marker.locator("..").getAttribute("style");
  const start = await place();
  // Focus on the view must not trap the wheel.
  await view(page).click();
  const top = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 100);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(top);
  expect(await place()).toBe(start);
  await view(page).hover();
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -100);
  await page.keyboard.up("Control");
  await expect.poll(place).not.toBe(start);
});

test("nothing is drawn while nothing changes", async ({ page }) => {
  await page.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    Object.assign(window, { draws: 0 });
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      (window as unknown as { draws: number }).draws++;
      return draw.apply(this, args);
    };
  });
  const draws = () =>
    page.evaluate(() => (window as unknown as { draws: number }).draws);
  await open(page);
  await expect.poll(draws).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  const before = await draws();
  await page.waitForTimeout(500);
  expect(await draws()).toBe(before);
  await page.getByRole("button", { name: "Rotate left" }).click();
  await expect.poll(draws).toBeGreaterThan(before);
});

test("a lost WebGL context is explained and recovers", async ({ page }) => {
  await open(page);
  await expect(view(page).locator("canvas")).toBeVisible();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const gl = document.querySelector("canvas")!.getContext("webgl2")!;
    const extension = gl.getExtension("WEBGL_lose_context")!;
    Object.assign(window, { extension });
    extension.loseContext();
  });
  const message = page.getByText("The browser stopped the 3D view.");
  await expect(message).toBeVisible();
  await rows(page).first().check();
  await expect(detail(page)).toContainText("Contrast with");
  await page.evaluate(() =>
    (
      window as unknown as { extension: WEBGL_lose_context }
    ).extension.restoreContext(),
  );
  await expect(message).toBeHidden();
});

test("without WebGL the page says so and the table works", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await open(page);
  await expect(page.getByText("The 3D view needs WebGL 2")).toBeVisible();
  await rows(page).first().check();
  await expect(detail(page)).toContainText("Contrast with");
});

test("axe passes with a selection, a simulation and a palette", async ({
  page,
}) => {
  await open(page, "?base=4b22c9&min=4.5&sim=deutan&palette=ffffff-000000");
  await expect(view(page)).toBeVisible();
  await rows(page).first().check();
  const results = await new AxeBuilder({ page })
    // Shows the colors under test, which may well fail.
    .exclude("[data-preview]")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});

test("only this page loads three.js", async ({ page }) => {
  const loadsThree = async (path: string) => {
    const scripts: Promise<string>[] = [];
    const listen = (response: Response) => {
      // A script cached from an earlier page has no body, and was checked there.
      if (response.url().endsWith(".js") && response.ok()) {
        scripts.push(response.text());
      }
    };
    page.on("response", listen);
    await page.goto(path, { waitUntil: "networkidle" });
    if (path === colorExplorerPath) {
      await scrollToView(page);
      await expect(view(page).locator("canvas")).toBeAttached();
    }
    page.off("response", listen);
    return (await Promise.all(scripts)).some((s) => s.includes("WebGLRenderer"));
  };
  expect(await loadsThree("/")).toBe(false);
  expect(await loadsThree(comboboxPath)).toBe(false);
  expect(await loadsThree(colorExplorerPath)).toBe(true);
});
