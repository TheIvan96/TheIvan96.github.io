import type { Page } from "@playwright/test";
import { comboboxPath } from "../src/content/site";

export const pages = ["/", comboboxPath];

export const horizontalOverflow = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
