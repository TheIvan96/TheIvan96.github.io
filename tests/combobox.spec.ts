import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { comboboxPath as url } from "../src/content/site";
import { typeAndHighlightFirst } from "./react-aria";

const setup = async (page: Page) => {
  await page.goto(url);
  const demo = page.locator("#demo-accessible");
  const input = demo.getByRole("combobox", { name: "Region" });
  await input.focus();
  return {
    input,
    listbox: demo.getByRole("listbox", { name: "Region" }),
    active: demo.getByRole("option", { selected: true }),
    status: demo.getByRole("status"),
  };
};

test("starts collapsed with the expected ARIA attributes", async ({ page }) => {
  const { input, listbox } = await setup(page);
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(input).toHaveAttribute("aria-autocomplete", "list");
  await expect(input).not.toHaveAttribute("aria-activedescendant");
  await expect(listbox).toBeHidden();
  // aria-controls must point to an element that exists even while closed.
  const controls = await input.getAttribute("aria-controls");
  await expect(page.locator(`[id="${controls}"]`)).toBeAttached();
});

test("Down Arrow opens, moves and wraps; focus stays in the input", async ({
  page,
}) => {
  const { input, listbox, active } = await setup(page);
  await page.keyboard.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(listbox).toBeVisible();
  await expect(active).toHaveText("Abruzzo");
  await expect(input).toHaveAttribute(
    "aria-activedescendant",
    (await active.getAttribute("id"))!,
  );
  await page.keyboard.press("ArrowDown");
  await expect(active).toHaveText("Basilicata");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(active).toHaveText("Veneto");
  await page.keyboard.press("ArrowDown");
  await expect(active).toHaveText("Abruzzo");
  await expect(input).toBeFocused();
});

test("Up Arrow on a closed list opens it on the last option", async ({
  page,
}) => {
  const { active } = await setup(page);
  await page.keyboard.press("ArrowUp");
  await expect(active).toHaveText("Veneto");
});

test("Alt+Down Arrow opens without an active option", async ({ page }) => {
  const { input, listbox, active } = await setup(page);
  await page.keyboard.press("Alt+ArrowDown");
  await expect(listbox).toBeVisible();
  await expect(active).toHaveCount(0);
  await expect(input).not.toHaveAttribute("aria-activedescendant");
});

test("typing filters and announces the result count", async ({ page }) => {
  const { listbox, status } = await setup(page);
  await page.keyboard.type("lig");
  await expect(listbox.getByRole("option")).toHaveText(["Liguria"]);
  await expect(status).toHaveText("1 result available");
  await page.keyboard.press("Backspace");
  await expect(status).toHaveText("7 results available");
});

test("no matches: no empty listbox, visible status message", async ({
  page,
}) => {
  const { input, listbox, status } = await setup(page);
  await page.keyboard.type("zzz");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(listbox).toBeHidden();
  await expect(status).toHaveText("No results");
  await expect(
    page.locator("#demo-accessible [data-demo-live] p:not([role])"),
  ).toHaveText("No results");
});

test("Enter selects the active option and closes", async ({ page }) => {
  const { input, listbox } = await setup(page);
  await page.keyboard.type("lo");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Lombardia");
  await expect(listbox).toBeHidden();
  await expect(input).toBeFocused();
});

test("Escape closes first, then clears the field", async ({ page }) => {
  const { input, listbox } = await setup(page);
  await page.keyboard.type("ven");
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
  await expect(input).toHaveValue("ven");
  await page.keyboard.press("Escape");
  await expect(input).toHaveValue("");
});

// What Home and End do to the caret depends on the platform, so this only
// checks that the combobox leaves them alone.
test("Home and End are not used to move through the options", async ({
  page,
}) => {
  const { input, listbox, active } = await setup(page);
  await page.keyboard.type("la");
  await page.keyboard.press("Home");
  await page.keyboard.press("End");
  await expect(listbox).toBeVisible();
  await expect(active).toHaveCount(0);
  await expect(input).toHaveValue("la");
});

test("Left and Right Arrow move the caret in the text", async ({ page }) => {
  const { input, active } = await setup(page);
  await page.keyboard.type("la");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.type("x");
  await expect(input).toHaveValue("lxa");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.type("y");
  await expect(input).toHaveValue("lxay");
  await expect(active).toHaveCount(0);
});

test("Enter keeps its default action unless an option is active", async ({
  page,
}) => {
  const { input, active } = await setup(page);
  // dispatchEvent returns false when a handler prevented the default action,
  // which for Enter is submitting the form around the field.
  const enterKeepsDefault = () =>
    input.evaluate((el) =>
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
  await page.keyboard.type("li");
  expect(await enterKeepsDefault()).toBe(true);
  await expect(input).toHaveValue("li");
  await page.keyboard.press("ArrowDown");
  await expect(active).toHaveCount(1);
  expect(await enterKeepsDefault()).toBe(false);
});

test("Tab closes the list and does not pick the active option", async ({
  page,
}) => {
  const { input, listbox } = await setup(page);
  await page.keyboard.type("to");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(listbox).toBeHidden();
  await expect(input).toHaveValue("to");
  await expect(input).not.toBeFocused();
});

test("clicking an option selects it and keeps focus in the input", async ({
  page,
}) => {
  const { input, listbox } = await setup(page);
  await page.getByRole("button", { name: "Show Region options" }).click();
  await listbox.getByRole("option", { name: "Umbria" }).click();
  await expect(input).toHaveValue("Umbria");
  await expect(input).toBeFocused();
  await expect(listbox).toBeHidden();
});

test("the toggle button opens and closes the list, with focus in the input", async ({
  page,
}) => {
  const { input, listbox } = await setup(page);
  const toggle = page.getByRole("button", { name: "Show Region options" });
  await toggle.click();
  await expect(listbox).toBeVisible();
  await toggle.click();
  await expect(listbox).toBeHidden();
  await expect(input).toBeFocused();
});

test("axe passes on the open accessible combobox", async ({ page }) => {
  await setup(page);
  await page.keyboard.press("ArrowDown");
  const results = await new AxeBuilder({ page })
    .include("#demo-accessible")
    .analyze();
  expect(results.violations).toEqual([]);
});

test("axe reports violations on the inaccessible demo", async ({ page }) => {
  await page.goto(url);
  const results = await new AxeBuilder({ page })
    .include('[data-demo="broken"]')
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual(["label"]);
});

test("the React Aria demo filters, picks with Enter and with Tab, and passes axe", async ({
  page,
}) => {
  await page.goto(url);
  const input = page.locator("#demo-react-aria").getByRole("combobox");
  await expect(input).toHaveAccessibleName("Region");
  // React Aria renders the list in a popover outside the demo frame.
  const options = page.getByRole("listbox").getByRole("option");
  await typeAndHighlightFirst(page, input, "li", 7);
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Basilicata");

  await typeAndHighlightFirst(page, input, "um", 1);
  await page.keyboard.press("Tab");
  await expect(input).toHaveValue("Umbria");

  // Scanned last: the scan can move focus, which closes the list.
  await input.fill("li");
  await expect(options).toHaveCount(7);
  const demo = await new AxeBuilder({ page })
    .include("#demo-react-aria [data-demo-live]")
    .include("[role=listbox]")
    .analyze();
  expect(demo.violations).toEqual([]);

  // While its list is open the library hides the rest of the page from
  // assistive technology, and axe flags the links in there as still focusable.
  const wholePage = await new AxeBuilder({ page })
    .exclude('[data-demo="broken"]')
    .analyze();
  expect(wholePage.violations.map((v) => v.id)).toContain("aria-hidden-focus");
});

test("the same status message twice in a row is emptied in between", async ({
  page,
}) => {
  const { input, status } = await setup(page);
  await input.fill("zzz");
  await expect(status).toHaveText("No results");
  // Cleared and retyped before the count for the full list is announced.
  await input.fill("");
  await input.fill("zzz");
  await expect(status).toHaveText("");
  await expect(status).toHaveText("No results");
});

test("the same status message differs after the list was closed in between", async ({
  page,
}) => {
  await page.clock.install();
  const { input, status } = await setup(page);
  const raw = () => status.evaluate((el) => el.textContent);
  await input.fill("zzz");
  await expect.poll(raw).toContain("No results");
  const first = await raw();
  await input.press("Escape");
  await expect(status).toHaveText("");
  // Longer than the pause before an empty message is written.
  await page.clock.runFor(700);
  await input.press("z");
  await expect.poll(raw).toContain("No results");
  expect(await raw()).not.toBe(first);
});
