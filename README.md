# Portfolio

Source of [theivan96.github.io](https://theivan96.github.io/), the personal site of Ivan Esposito. It has a home page, a case study on building an accessible combobox in React and TypeScript, and a color contrast explorer with a 3D view and an equivalent table. The case study puts three versions of the control on one page: an inaccessible one, one written by hand, and one built with React Aria Components.

- [Read the case study](https://theivan96.github.io/case-studies/accessible-combobox/)
- [Download it as a PDF](https://theivan96.github.io/case-studies/accessible-combobox.pdf)
- [Open the color contrast explorer](https://theivan96.github.io/projects/color-explorer/)

## Stack

| Tool | Used for |
|---|---|
| Next.js (App Router, `output: "export"`) | Static HTML, no server at runtime |
| TypeScript, with `strict` and `noUncheckedIndexedAccess` | Types |
| Tailwind CSS 4 | Styles. The colour tokens are in `src/app/globals.css` |
| React Aria Components | The third demo only |
| three.js and React Three Fiber | The 3D view of the color explorer only |
| Shiki | Code highlighting at build time |
| Playwright and axe | Browser tests, demo screenshots and the PDF |
| Lighthouse CI | Limits on LCP, CLS and total blocking time |

## Setup

You need Node 24, pnpm 10 and Python 3. The tests and the PDF script serve `out/` with `python3 -m http.server`.

```sh
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generates the Next.js route types, then runs `tsc` |
| `pnpm build` | Static export to `out/` |
| `pnpm pdf` | Takes the demo screenshots and prints the case study to PDF. Needs `out/` |
| `pnpm test` | Playwright tests against `out/`. Needs `build` and `pdf` first |
| `pnpm exec lhci collect && pnpm exec lhci assert` | Lighthouse on `out/`, three runs per page |

The tests read the exported files, so a source change shows up in them only after a new build:

```sh
pnpm build && pnpm pdf && pnpm test
```

## Structure

```text
src/
  app/
    page.tsx                                  home
    not-found.tsx                             404
    globals.css                               tokens, focus styles, print styles
    case-studies/accessible-combobox/page.tsx the case study
    projects/color-explorer/page.tsx          the color explorer
  components/
    combobox/Combobox.tsx                     written by hand, accessible
    combobox/BrokenCombobox.tsx               inaccessible on purpose, do not reuse
    combobox/AriaCombobox.tsx                 built with React Aria Components
    color-explorer/ColorExplorer.tsx          state, controls and layout of the tool
    color-explorer/PointCloud.tsx             the 3D view, the only file that loads three.js
  lib/color/                                  color math, no React and no three.js
  content/
    combobox-sections.ts                      section titles and their numbers
    projects.ts                               project list on the home page
    site.ts                                   base path, public address, case study path
scripts/build-pdf.mts                         screenshots and PDF
tests/                                        Playwright specs
docs/manual-a11y-checklist.md                 checks that need a person, with results
```

## How the case study stays in step with the code

`CodeBlock` reads the lines between `#region` and `#endregion` in `Combobox.tsx` at build time, and the build fails if a region is missing. The line counts in the text come from the same files.

Section numbers in the text and in the quiz are computed from `combobox-sections.ts`. A quiz link to a section that does not exist is a type error.

In print, a screenshot of each demo replaces the live one. `pnpm pdf` takes the screenshots from the built page and then prints a tagged PDF.

## Accessibility

The target is WCAG 2.2 AA. Automated tests cover:

- keyboard behaviour and ARIA attributes of the combobox
- the accessibility tree that Chrome exposes for the three demos
- axe scans of every page, the 404 page included
- reflow at 320 CSS pixels and layout at 200% zoom
- tab order and focus outline on the home page
- the color explorer with the keyboard, without WebGL and after a lost WebGL context

The inaccessible demo is left out of the page scan, and a separate test asserts that axe flags it. Because of that demo, Lighthouse reports a missing label on the case study page.

Screen reader output was checked by hand with VoiceOver and Chrome on macOS. The [manual checklist](docs/manual-a11y-checklist.md) has the results and what is still untested. The color explorer has not been checked by hand yet.

## Deployment

GitHub Actions runs lint, type check, build, PDF, tests and Lighthouse on every push and pull request. A push to `main` that passes all of them is published to GitHub Pages. The workflow is in `.github/workflows/ci.yml`. Its token is read-only outside the deploy job, and its actions are pinned to commit hashes.

`next.config.ts` accepts a `BASE_PATH` for hosting under a sub-path. The PDF script, the tests and Lighthouse expect the site at the root, so they do not work on a build made with it.
