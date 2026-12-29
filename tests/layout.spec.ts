import { expect, test } from "@playwright/test";

// WCAG 1.4.10 Reflow: no horizontal scrolling at 320 CSS px.
for (const path of ["/", "/case-studies/accessible-combobox/"]) {
  test(`no horizontal overflow at 320px on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("skip link is the first focus stop and targets main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main");
});

// WCAG 1.4.4 Resize Text: a 1280px window zoomed to 200% lays out as 640px.
for (const path of ["/", "/case-studies/accessible-combobox/"]) {
  test(`no horizontal overflow or clipped text at 200% zoom on ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 400 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    // Text boxes that cut their content off would hide it at larger sizes.
    const clipped = await page.evaluate(
      () =>
        [...document.querySelectorAll("p, li, h1, h2, h3, dd, dt, summary")].filter(
          (el) =>
            getComputedStyle(el).overflow !== "visible" &&
            el.scrollWidth > el.clientWidth,
        ).length,
    );
    expect(clipped).toBe(0);
  });
}

test("tab order on the home page follows the reading order, with a visible indicator", async ({
  page,
}) => {
  await page.goto("/");
  const seen: string[] = [];
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    seen.push((await focused.innerText()).trim());
    await expect(focused).toHaveCSS("outline-style", "solid");
    await expect(focused).toHaveCSS("outline-width", "3px");
  }
  expect(seen).toEqual([
    "Skip to content",
    "Ivan Esposito's Portfolio",
    "Projects",
    "Contact",
    "Personal life",
    "Read the case study",
    "ivan.esposito.cpl@gmail.com",
    "linkedin.com/in/ivan-esposito",
    "github.com/TheIvan96",
    "privacy statement",
  ]);
});

// WCAG 2.3.3: nothing moves, with or without the reduced motion preference.
for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`no animations or transitions (prefers-reduced-motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    for (const path of ["/", "/case-studies/accessible-combobox/"]) {
      await page.goto(path);
      const moving = await page.evaluate(
        () =>
          [...document.querySelectorAll("*")].filter((el) => {
            const style = getComputedStyle(el);
            return (
              style.animationName !== "none" ||
              style.transitionDuration.split(", ").some((d) => d !== "0s")
            );
          }).length,
      );
      expect(moving).toBe(0);
      expect(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).scrollBehavior,
        ),
      ).toBe("auto");
    }
  });
}

// The privacy note on the home page says so: no cookies, no storage, no third-party requests.
for (const path of ["/", "/case-studies/accessible-combobox/"]) {
  test(`no cookies, storage or third-party requests on ${path}`, async ({
    page,
    context,
    baseURL,
  }) => {
    const foreign: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("http") && !url.startsWith(baseURL!)) foreign.push(url);
    });
    await page.goto(path, { waitUntil: "networkidle" });
    expect(foreign).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(
      await page.evaluate(() => localStorage.length + sessionStorage.length),
    ).toBe(0);
  });
}
