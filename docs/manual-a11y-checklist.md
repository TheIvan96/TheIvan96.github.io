# Manual accessibility checklist

Automated tests cover attributes and key handling. Everything below needs a person.
Fill in one row per check: result (pass, fail, note), date, browser and version, assistive technology and version.
Partly run on 29 December 2026, before the color explorer existed. See Results at the end.

Pages to check: `/`, `/case-studies/accessible-combobox/` and `/projects/color-explorer/`. Skip the inaccessible demo except where a step names it.

## Keyboard only

- [ ] Tab from the address bar: the first stop is "Skip to content", and activating it moves focus to the main content.
- [ ] Every link and control is reachable with Tab and Shift+Tab, in reading order.
- [ ] The focus outline is visible on every stop and is never hidden behind another element (WCAG 2.4.7, 2.4.11).
- [ ] Focus is never trapped.
- [ ] Accessible combobox: every row of the keyboard table in section 4 behaves as written.
- [ ] Accessible combobox: the highlighted option scrolls into view in the list.
- [ ] Inaccessible demo: confirm it fails as section 3 says, so the page does not overstate the difference.

## Screen reader

Run with VoiceOver and Safari on macOS, VoiceOver and Safari on iOS, and NVDA with Firefox or Chrome on Windows if available. Write down what is spoken, word for word, for the combobox steps.

- [ ] Page title and main heading are announced on load.
- [ ] Headings form a sensible outline (one h1, sections as h2).
- [ ] Landmarks: banner, navigation, main.
- [ ] Links make sense out of context.
- [ ] Combobox on focus: name "Region", role, collapsed state.
- [ ] Combobox on Down Arrow: expanded state and the highlighted option.
- [ ] Combobox while typing: the result count, and "No results" for "zzz".
- [ ] Combobox on Enter: the chosen value.
- [ ] Combobox on Escape: collapsed state.
- [ ] The keyboard table is read with its column and row headers.
- [ ] Code blocks can be read and skipped.

## Zoom and reflow

- [ ] Browser zoom at 200%: no content lost or overlapping, no horizontal scrolling (WCAG 1.4.4).
- [ ] Width of 320 CSS px (or 400% zoom at 1280 px): single column, only code blocks scroll sideways (WCAG 1.4.10).
- [ ] Text spacing override (line height 1.5, paragraph spacing 2, letter spacing 0.12, word spacing 0.16): nothing clipped (WCAG 1.4.12).
- [ ] Combobox list stays next to its field at 200% zoom.

## Motion and preferences

- [ ] With "reduce motion" on, nothing animates. The site has no animations, so this is a check that none crept in.
- [ ] Forced colors or high contrast mode (Windows): text, borders, focus outline and the highlighted option stay visible.

## Pointer and touch

- [ ] Every target is at least 24 by 24 CSS px (WCAG 2.5.8).
- [ ] Combobox works with touch on iOS and Android: open, pick, dismiss.
- [ ] Voice control (macOS Voice Control or similar): "Click Region" focuses the field, "Click Show Region options" opens the list.

## Color explorer

- [ ] Keyboard only: change the base color, the contrast and the simulation, select a row, save it, copy the CSS.
- [ ] Keyboard only: rotate and zoom the 3D view, then leave it with Tab and Shift+Tab.
- [ ] Screen reader: the count of passing colors is announced after each filter change, and not too often while typing.
- [ ] Screen reader: a table row reads its hex value, contrast and Pass or Fail.
- [ ] Screen reader: "saved", "removed" and "copied" messages are announced.
- [ ] Screen reader: after Remove, focus lands on the "Your palette" heading.
- [ ] Real phone: one finger sideways rotates, up and down scrolls the page, a tap selects a point.
- [ ] Real phone: record 10 seconds of rotation in DevTools. Target 60 fps, at least 30. Write down the model.
- [ ] Real phone: interactions stay within 200 ms while changing filters.
- [ ] 200% zoom: the 3D view, its buttons and the table are all usable.

## PDF

- [ ] Opens in Preview and in Acrobat Reader.
- [ ] Reading order with a screen reader follows the visual order.
- [ ] Headings are exposed as headings, and the bookmarks panel lists them.
- [ ] Both demo images have their alternative text.
- [ ] No code block or image is split across pages.
- [ ] Links work, and printed addresses are correct.

## Covered by automated tests

These no longer need a manual pass, only a human look for anything the
assertions cannot judge:

- Tab order on the home page and a focus outline on every stop (`tests/layout.spec.ts`)
- 200% zoom and 320px reflow: no horizontal scroll, no cut-off text (`tests/layout.spec.ts`)
- No animations or transitions, with and without reduced motion (`tests/layout.spec.ts`)
- What Chrome exposes to assistive technology for the three demos (`tests/ax-tree.spec.ts`)
- Print layout and tagged PDF (`tests/print.spec.ts`)

Still manual: what a screen reader speaks, whether the focus indicator is
easy to see, touch input, and reading the PDF.

## Test environment

- Date: 29 December 2026
- macOS Tahoe 26.5.1, MacBook Pro 14-inch (Apple M5)
- Chrome 160.0.8195.45 (arm64)
- Screen reader: VoiceOver, the version shipped with this macOS
- Not covered: Safari, Firefox, Windows, NVDA, JAWS

## Results

| Check | Result | Date | Browser | Assistive technology | Notes |
|---|---|---|---|---|---|
| Focus indicator visible, keyboard only | Pass | 2026-12-29 | Chrome 160 | none | |
| 200% zoom readable | Pass | 2026-12-29 | Chrome 160 | none | |
| Accessible demo, announcements | Pass with one problem | 2026-12-29 | Chrome 160 | VoiceOver (Italian) | "No results" not announced at first; announced after three fixes: assertive region, longer pause, repeated messages made to differ. Result count for "li" still announced after the fixes, not intrusive |
| Inaccessible demo | Fails as intended | 2026-12-29 | Chrome 160 | VoiceOver (Italian) | Down Arrow does nothing, nothing announced |
| React Aria demo, announcements | Pass | 2026-12-29 | Chrome 160 | VoiceOver (Italian) | Option counts announced in Italian |
| PDF page breaks | Pass | 2026-12-29 | n/a | none | 13 pages, nothing split |
| Quiz with a screen reader | Pass with one problem | 2026-12-29 | Chrome 160 | VoiceOver (Italian) | Question, picked answer and score announced; explanation not reachable with Tab at first; now a tab stop, read in full on retest |
| Home, "Personal life" disclosure | Pass | 2026-12-29 | Chrome 160 | VoiceOver (Italian) | Announced "contratto" and "espanso" |
| Touch device | Not run | | | | Listed as the next step in the case study |
