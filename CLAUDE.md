@AGENTS.md
@README.md

# Working rules

## Always

- Everything committed is in English: code, comments, copy, commit messages. Chat follows the language of the user.
- Commit messages and pull requests carry no attribution to an assistant or a tool.
- A push to `main` publishes the site. Push only when the user asks for it in that conversation.
- After a source change, run the `verify` skill before saying it works. The tests read `out/`, so without a new build they check the old code.

## Content

- Write only facts that can be checked. Never invent numbers, results, clients or testimonials. When a fact is missing, ask.
- First person, plain words, no sales language. Run new copy through the `humanizer` skill if it is installed.
- Nothing about the employer: no name, code, data, screenshots or internal project names. No job history.
- Never publish a phone number, date of birth, birth year or address. Personal text stays gender neutral ("my partner").
- The case study makes claims about its own tests and about manual testing. When a test is added, removed or changed, check sections 7, 9 and 10. Never write that something was tested by hand unless the user said they did it.
- The home page says the site sets no cookies and has no trackers. A test enforces it. Analytics, embeds or forms need a new privacy note first.

## Design

- Brutalist, toned down: black bands, 2px borders, heavy headings, off-white page.
- Purple (`accent`) on light surfaces only, green (`band-accent`) on black bands only. The contrast figures are in `globals.css`. Yellow and red accents were tried and rejected.
- No gradients, card grids, entrance animations, skill bars or emoji as icons. A test fails on any animation or transition.
- Use native elements first (`details`, `fieldset`, radio inputs).

## Combobox

- `BrokenCombobox.tsx` is inaccessible on purpose. Do not fix it.
- The status message in `Combobox.tsx` looks odd for a reason: the assertive region, the two pauses, the emptying and the trailing no-break space each fix something VoiceOver did. The comments say which. Changing any of them needs a new manual check by the user, because the tests cannot hear a screen reader.
- The `#region` comments mark code shown in the case study. Keep them, and keep that code readable.
- React Aria ignores input sent in the same instant as focus. In tests use `typeAndHighlightFirst` from `tests/react-aria.ts`.

## Dependencies

Do not add one for something the platform or an installed package already does. Say why when one is needed.
