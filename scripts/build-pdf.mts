// Run after `next build`: node scripts/build-pdf.mts
// 1. Takes the screenshots that replace the live demos in print.
// 2. Prints the case study to a tagged PDF inside out/.
import { spawn } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { comboboxPath } from "../src/content/site.ts";

const port = 4175;
const url = `http://localhost:${port}${comboboxPath}`;
const pdfPath = "out/case-studies/accessible-combobox.pdf";
// Copy for `next dev`, which serves public/ and not out/. Not committed.
const devPdfPath = "public/case-studies/accessible-combobox.pdf";

const server = spawn(
  "python3",
  ["-m", "http.server", String(port), "-d", "out"],
  { stdio: "ignore" },
);
const browser = await chromium.launch();

try {
  for (let tries = 0; ; tries++) {
    try {
      if ((await fetch(url)).ok) break;
    } catch {}
    if (tries > 50) throw new Error(`Static server did not start on ${port}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  const page = await browser.newPage({
    viewport: { width: 760, height: 900 },
    deviceScaleFactor: 2,
  });
  await page.goto(url);

  // Screenshot of the live demo with its open list: the union of the two
  // boxes plus room for the focus outline. Notes are hidden because the list
  // overlaps them.
  await page.addStyleTag({ content: "[data-demo-notes]{visibility:hidden}" });
  const shot = async (name: string, frame: string, popup: string) => {
    // The demo itself, which can be narrower than its frame.
    const demoBox = await page
      .locator(`${frame} [data-demo-live] > *`)
      .boundingBox();
    const popupBox = await page.locator(popup).boundingBox();
    if (!demoBox || !popupBox) throw new Error(`Demo "${name}" is not open`);
    const pad = 8;
    for (const dir of ["public/demo-images", "out/demo-images"]) {
      mkdirSync(dir, { recursive: true });
    }
    await page.screenshot({
      path: `public/demo-images/${name}.png`,
      clip: {
        x: demoBox.x - pad,
        y: demoBox.y - pad,
        width: demoBox.width + pad * 2,
        height: popupBox.y + popupBox.height - demoBox.y + pad * 2,
      },
    });
    copyFileSync(
      `public/demo-images/${name}.png`,
      `out/demo-images/${name}.png`,
    );
  };

  await page.locator('[data-demo="broken"] input').click();
  await shot("broken", '[data-demo="broken"]', '[data-demo="broken"] .absolute');

  await page.locator("#demo-accessible input").focus();
  await page.keyboard.press("ArrowDown");
  await shot("accessible", "#demo-accessible", "#demo-accessible [role=listbox]");

  // React Aria renders its list in a popover outside the frame.
  // Scrolled to the top so the popover has room to open below the field.
  await page.locator("#demo-react-aria").evaluate((el) => el.scrollIntoView());
  await page.locator("#demo-react-aria input").focus();
  // The library ignores a key that arrives in the same instant as focus.
  await page.waitForTimeout(500);
  await page.keyboard.press("ArrowDown");
  await page.locator("[role=option][data-focused]").waitFor();
  await page.mouse.move(0, 0);
  await shot("react-aria", "#demo-react-aria", "[role=listbox]:visible");

  await page.reload();
  await page.emulateMedia({ media: "print" });
  // The print-only images are lazy and hidden on screen: load them now.
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    ),
  );
  await page.pdf({
    path: pdfPath,
    preferCSSPageSize: true,
    tagged: true,
    outline: true,
  });
  mkdirSync(dirname(devPdfPath), { recursive: true });
  copyFileSync(pdfPath, devPdfPath);
  console.log(`Wrote ${pdfPath}`);
} finally {
  await browser.close();
  server.kill();
}
