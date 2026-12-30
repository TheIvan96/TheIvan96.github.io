import type { Page } from "@playwright/test";
import { colorExplorerPath, comboboxPath } from "../src/content/site";

export const pages = ["/", comboboxPath, colorExplorerPath];

export const horizontalOverflow = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
