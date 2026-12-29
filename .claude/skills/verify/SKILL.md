---
name: verify
description: Run every check CI runs on the portfolio (lint, types, build, PDF, Playwright, Lighthouse) and report the result. Use after changing source, styles, copy, tests or dependencies, and before a commit.
---

# Verify

Run from the repository root.

1. These two do not depend on each other, so run them in parallel:
   - `pnpm lint`
   - `pnpm typecheck`
2. `pnpm build`. The "Failed to find font override values" warnings are known and harmless.
3. `pnpm pdf`
4. `pnpm test`
5. Only if fonts, images, scripts or layout changed: `pnpm exec lhci collect && pnpm exec lhci assert`. Do not run it alongside the tests, because load on the machine skews the numbers.

Then check:

- `git status --short`. `pnpm pdf` rewrites `public/demo-images/*.png`. If they changed, open them and confirm each demo shows its open list. If the demos did not change, find out why the images did.
- For a visual change, take a screenshot of the affected part and look at it.
- For a bug fix, confirm that the new test fails without the fix.

Report the number of tests passed and anything skipped. If the change affects what a screen reader says, give the user the exact steps to repeat with VoiceOver, and do not call it verified until they answer.
