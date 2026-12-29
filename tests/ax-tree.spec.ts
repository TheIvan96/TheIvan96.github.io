import { expect, test, type Page } from "@playwright/test";
import { typeAndHighlightFirst } from "./react-aria";

// What Chrome exposes to assistive technology, read from its accessibility
// tree. This is the data a screen reader starts from, not what it speaks.
const url = "/case-studies/accessible-combobox/";

type AXNode = {
  ignored: boolean;
  backendDOMNodeId?: number;
  role?: { value: string };
  name?: { value: string };
  value?: { value: string };
  properties?: {
    name: string;
    value: { value?: unknown; relatedNodes?: { backendDOMNodeId: number }[] };
  }[];
};

async function focusedNode(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send("Accessibility.getFullAXTree")) as {
    nodes: AXNode[];
  };
  await cdp.detach();
  const prop = (node: AXNode, name: string) =>
    node.properties?.find((p) => p.name === name)?.value;
  const node = nodes.find(
    (n) =>
      !n.ignored &&
      n.role?.value !== "RootWebArea" &&
      prop(n, "focused")?.value === true,
  )!;
  const activeId = prop(node, "activedescendant")?.relatedNodes?.[0]
    .backendDOMNodeId;
  const active =
    activeId === undefined
      ? undefined
      : nodes.find((n) => n.backendDOMNodeId === activeId);
  return {
    role: node.role?.value,
    name: node.name?.value,
    value: node.value?.value ?? "",
    expanded: prop(node, "expanded")?.value,
    active: active?.name?.value,
    activeSelected: active && prop(active, "selected")?.value,
  };
}

test("the accessible combobox is exposed with its name, state and active option", async ({
  page,
}) => {
  await page.goto(url);
  const demo = page.locator("#demo-accessible");
  const input = demo.getByRole("combobox");
  const base = { role: "combobox", name: "Region" };

  await input.focus();
  expect(await focusedNode(page)).toMatchObject({ ...base, expanded: false });

  await page.keyboard.press("ArrowDown");
  expect(await focusedNode(page)).toMatchObject({
    ...base,
    expanded: true,
    active: "Abruzzo",
    activeSelected: true,
  });

  await page.keyboard.press("ArrowDown");
  expect(await focusedNode(page)).toMatchObject({ active: "Basilicata" });

  await page.keyboard.press("Escape");
  expect(await focusedNode(page)).toMatchObject({ ...base, expanded: false });

  await input.fill("li");
  await expect(demo.getByRole("status")).toHaveText("7 results available");
  const typed = await focusedNode(page);
  expect(typed).toMatchObject({ ...base, value: "li", expanded: true });
  expect(typed.active).toBeUndefined();

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  expect(await focusedNode(page)).toMatchObject({
    ...base,
    value: "Basilicata",
    expanded: false,
  });

  await input.fill("zzz");
  await expect(demo.getByRole("status")).toHaveText("No results");
  expect(await focusedNode(page)).toMatchObject({ ...base, expanded: false });
});

test("the inaccessible combobox is exposed as a text box with no name", async ({
  page,
}) => {
  await page.goto(url);
  await page.locator('[data-demo="broken"] input').focus();
  for (const key of ["ArrowDown", "ArrowDown", "Enter"]) {
    await page.keyboard.press(key);
    const node = await focusedNode(page);
    expect(node).toMatchObject({ role: "textbox", name: "", value: "" });
    expect(node.expanded).toBeUndefined();
    expect(node.active).toBeUndefined();
  }
});

test("the React Aria combobox exposes the same role and states, without marking the active option selected", async ({
  page,
}) => {
  await page.goto(url);
  const input = page.locator("#demo-react-aria").getByRole("combobox");
  await typeAndHighlightFirst(page, input, "li", 7);
  // The tree can lag a moment behind the DOM, so this one is polled.
  await expect.poll(() => focusedNode(page)).toMatchObject({
    role: "combobox",
    name: "Region",
    expanded: true,
    active: "Basilicata",
    activeSelected: false,
  });
});
