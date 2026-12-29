# Portfolio

Personal site of Ivan Esposito: a home page and a case study on building an accessible combobox in React and TypeScript.

Next.js with static export, TypeScript and Tailwind CSS. Tests run with Playwright and axe against the exported files.

## Commands

```sh
pnpm install
pnpm exec playwright install chromium

pnpm dev         # local development
pnpm lint
pnpm typecheck
pnpm build       # static export to out/
pnpm pdf         # demo screenshots and the case study PDF, written into out/
pnpm test        # needs build and pdf first
```

## Where things are

- `src/components/combobox/Combobox.tsx`: the accessible combobox.
- `src/components/combobox/BrokenCombobox.tsx`: the inaccessible one, kept for comparison. Do not reuse it.
- `src/app/case-studies/accessible-combobox/page.tsx`: the case study. Its code samples are read from the component source at build time.
- `scripts/build-pdf.mts`: prints the case study to a tagged PDF with Playwright and takes the screenshots that replace the live demos in print.
- `tests/`: keyboard and ARIA behaviour, axe scans, reflow at 320 px, print layout.
- `docs/manual-a11y-checklist.md`: the checks that need a person.

## Accessibility

The target is WCAG 2.2 AA. The inaccessible demo on the case study page is the deliberate exception: it is excluded from the page-level axe scan, and a separate test asserts that axe flags it.
