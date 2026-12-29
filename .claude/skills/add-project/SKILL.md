---
name: add-project
description: Add a project to the portfolio home page or write a new case study page. Use when the user wants to publish a new project, change the status of one such as the fuel price project, or start a case study.
---

# Add a project

## Collect the facts first

Ask the user for what is missing and do not fill gaps: what the project does, its status, its stack, links, results with their source, and what was tested and by whom. Nothing from the employer.

## Project entry

Add it to `src/content/projects.ts`. A new `status` value also needs a style in `src/components/ProjectList.tsx`, with text contrast of at least 4.5:1. If the entry has a link, add its label to the tab order test in `tests/layout.spec.ts`.

## Case study page

1. Create `src/app/case-studies/<slug>/page.tsx`. Use `src/app/case-studies/accessible-combobox/page.tsx` as the model.
2. `Section` and `StepTable` are local to that page, and `src/content/combobox-sections.ts` holds only its sections. Move `Section` and `StepTable` to `src/components/` once a second page uses them. Do not copy them.
3. `DemoFrame` prints the address of the combobox page. Give it a prop for the address before using it elsewhere.
4. Add the path to `src/content/site.ts`, to `pages` in `tests/helpers.ts`, and to `lighthouserc.json`. The axe, reflow, zoom, motion and privacy tests then cover it.
5. `scripts/build-pdf.mts` handles only the combobox page. Extend it only if the user wants a PDF.
6. Include known limitations and what was not tested.

Finish with the `verify` skill.
