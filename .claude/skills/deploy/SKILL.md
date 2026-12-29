---
name: deploy
description: Publish the portfolio by pushing main, follow the GitHub Actions run and check the live site.
disable-model-invocation: true
---

# Deploy

A push to `main` publishes to https://theivan96.github.io/ once CI passes. Running this skill is the user's approval for one push.

1. The working tree is clean and the branch is `main`. Show the user `git log origin/main..main --oneline`.
2. The `verify` skill passed on the current commit. If not, run it.
3. `git push`. Never force: the branch rules reject it.
4. Get the run for the pushed commit with `gh run list --commit "$(git rev-parse HEAD)"`, then `gh run watch <id> --exit-status`.
5. If CI fails, nothing is published. Read `gh run view <id> --log-failed`, reproduce the failure on a clean checkout, fix it, and ask before pushing again.
6. After the deploy, check that the home page, the case study and the PDF return 200, that an unknown address returns 404, and that the new content is in the page.

Report the run result and what was checked on the live site.
