import { readFileSync } from "node:fs";
import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { AriaCombobox } from "@/components/combobox/AriaCombobox";
import { BrokenCombobox } from "@/components/combobox/BrokenCombobox";
import { Combobox } from "@/components/combobox/Combobox";
import { regions } from "@/components/combobox/regions";
import { DemoFrame } from "@/components/DemoFrame";
import { basePath } from "@/content/site";
import { Kbd } from "@/components/Kbd";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = {
  title: "Building an accessible combobox | Ivan Esposito",
  description:
    "A case study: an editable combobox in React and TypeScript, the decisions behind it and how it was tested.",
};

const source = "src/components/combobox/Combobox.tsx";
const ariaSource = "src/components/combobox/AriaCombobox.tsx";

// Counted at build time so the comparison cannot go stale.
const lines = (file: string) =>
  readFileSync(file, "utf8").trimEnd().split("\n").length;

const sections = [
  ["summary", "Summary"],
  ["problem", "The problem and who it affects"],
  ["demo", "Try it"],
  ["keyboard", "Keyboard"],
  ["focus", "Focus"],
  ["aria", "ARIA"],
  ["screen-readers", "Screen readers"],
  ["decisions", "Decisions and rejected alternatives"],
  ["limitations", "Known limitations"],
  ["testing", "Testing"],
  ["quiz", "Quick quiz"],
] as const;

type SectionId = (typeof sections)[number][0];

function Section({
  id,
  children,
}: {
  id: SectionId;
  children: React.ReactNode;
}) {
  const index = sections.findIndex(([sectionId]) => sectionId === id);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="copy measure border-t-2 border-ink py-10"
    >
      <h2 id={`${id}-title`} className="text-4xl font-extrabold sm:text-5xl">
        {index + 1}. {sections[index][1]}
      </h2>
      {children}
    </section>
  );
}

const keys: [React.ReactNode, string][] = [
  [
    <Kbd key="k">Down Arrow</Kbd>,
    "Opens the list if it is closed and moves to the next option. From the last option it goes to the first.",
  ],
  [
    <Kbd key="k">Up Arrow</Kbd>,
    "Opens the list if it is closed and moves to the previous option. From the first option it goes to the last.",
  ],
  [
    <>
      <Kbd>Alt</Kbd> + <Kbd>Down Arrow</Kbd>
    </>,
    "Opens the list without moving to an option.",
  ],
  [
    <Kbd key="k">Enter</Kbd>,
    "Puts the active option in the field and closes the list. With no active option it does nothing special, so a form still submits.",
  ],
  [
    <Kbd key="k">Escape</Kbd>,
    "Closes the list. Pressed again with the list closed, it clears the field.",
  ],
  [
    <Kbd key="k">Tab</Kbd>,
    "Moves to the next control and closes the list. It does not pick the active option.",
  ],
  [
    <>
      <Kbd>Home</Kbd>, <Kbd>End</Kbd>, <Kbd>Left Arrow</Kbd>,{" "}
      <Kbd>Right Arrow</Kbd>
    </>,
    "Do what they do in any text field. The combobox does not handle them.",
  ],
  ["Typing", "Filters the options and opens the list."],
];

// Recorded by hand, 29 December 2026. Step, announcement, translation.
const spoken = [
  [
    "Focus on the field",
    "Region, riquadro elenco a comparsa contratto, casella combinata",
    "Region, pop-up list box collapsed, combo box",
  ],
  ["Down Arrow", "Abruzzo, selezionato, (1 di 20)", "Abruzzo, selected, (1 of 20)"],
  ["Down Arrow again", "Basilicata, (2 di 20)", "Basilicata, (2 of 20)"],
  ["Escape", "Region, contratto", "Region, collapsed"],
  ['Type "li"', "7 results available", "Spoken as written, in English"],
  ["Down Arrow, then Enter", "contratto, Basilicata", "collapsed, Basilicata"],
  ['Clear the field, type "zzz"', "contratto, zzz", "collapsed, zzz"],
];

// Asserted in tests/ax-tree.spec.ts.
const exposed = [
  ["Focus on the field", 'Combobox named "Region", collapsed.'],
  ["Down Arrow", 'Expanded. Active option "Abruzzo", selected.'],
  ["Down Arrow again", 'Active option "Basilicata", selected.'],
  ["Escape", "Collapsed, no active option."],
  [
    'Type "li"',
    'Value "li", expanded, no active option. Status message "7 results available".',
  ],
  ["Down Arrow, then Enter", 'Value "Basilicata", collapsed.'],
  ['Type "zzz"', 'Collapsed. Status message "No results".'],
];

export default function CaseStudy() {
  return (
    <article>
      <header className="band">
        <div className="wrap pt-8 pb-14">
          <h1 className="max-w-[14ch] border-b-8 border-band-accent print:border-ink pb-6 text-[clamp(2.75rem,9vw,6.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">
            Building an accessible combobox
          </h1>
          <p className="measure mt-8 text-2xl leading-snug">
            A case study in React and TypeScript: the same control built
            twice by hand and once with a library, what separates the
            versions and how I checked the result.
          </p>
          <p className="mt-6 font-bold print:hidden">
            <a href={`${basePath}/case-studies/accessible-combobox.pdf`}>
              Download this page as a PDF
            </a>
          </p>
        </div>
      </header>

      <div className="wrap pb-16">
      <nav
        aria-labelledby="toc-title"
        className="box measure my-12 p-5 print:hidden"
      >
        <h2 id="toc-title" className="text-base font-bold">
          On this page
        </h2>
        <ol className="mt-2 list-decimal pl-6 sm:columns-2">
          {sections.map(([id, title]) => (
            <li key={id} className="break-inside-avoid py-0.5">
              <a href={`#${id}`}>
                {title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <Section id="summary">
        <p>
          A combobox is a text field with a list of suggestions. It is common
          in forms and it is often built from <code>div</code> elements that
          work only with a mouse.
        </p>
        <p>
          I built an editable combobox with list autocomplete, following the{" "}
          <a href="https://www.w3.org/WAI/ARIA/apg/patterns/combobox/">
            WAI-ARIA Authoring Practices combobox pattern
          </a>
          . This page has a live inaccessible version, a live accessible
          version and a third one built with React Aria, the reasoning behind
          the accessible one, and the tests I ran. Section 9 lists the limits and the
          problems that manual testing found.
        </p>
      </Section>

      <Section id="problem">
        <p>
          A custom combobox has no built-in behaviour. The browser does not
          know that the text field and the list belong together, which option
          is highlighted, or whether the list is open. If the code does not
          say so, some people cannot use the control:
        </p>
        <ul>
          <li>
            People who use a keyboard and no mouse cannot reach options that
            respond only to clicks (WCAG 2.1.1 Keyboard).
          </li>
          <li>
            People who use a screen reader hear a text field with no name and
            no sign that suggestions exist (WCAG 4.1.2 Name, Role, Value, and
            1.3.1 Info and Relationships).
          </li>
          <li>
            People who use voice control speak the name of a control to
            activate it. A field with no accessible name gives them nothing to
            say.
          </li>
          <li>
            People who zoom or magnify the screen see a small part of the
            page. Without a visible focus indicator they lose track of where
            they are (WCAG 2.4.7 Focus Visible).
          </li>
        </ul>
      </Section>

      <Section id="demo">
        <p>
          All three versions filter the 20 regions of Italy. Try each one
          with the keyboard only, then with a screen reader if you have one.
        </p>
        <p className="print:hidden">
          <a href="#demo-accessible">Skip to the accessible version</a>
        </p>
        {/* Stacked blocks in print: a grid row cannot break across pages. */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 print:block print:space-y-6">
          <DemoFrame
            data-demo="broken"
            title="Inaccessible version"
            image="broken"
            imageAlt="The inaccessible combobox with its list of regions open. No option is highlighted and the field has no focus outline."
            demo={<BrokenCombobox label="Region" options={regions} />}
          >
            <p>This one is broken on purpose. What is wrong:</p>
            <ul>
              <li>The word &quot;Region&quot; is not connected to the field.</li>
              <li>The focus outline is removed.</li>
              <li>Arrow keys, Enter and Escape do nothing.</li>
              <li>Options are plain elements with no role or state.</li>
              <li>Nothing tells a screen reader that the list opened.</li>
            </ul>
          </DemoFrame>
          <DemoFrame
            id="demo-accessible"
            title="Accessible version"
            image="accessible"
            imageAlt="The accessible combobox with its list of regions open. The field has a focus outline and the first option, Abruzzo, is highlighted."
            demo={<Combobox label="Region" options={regions} />}
          >
            <p>What to try:</p>
            <ul>
              <li>Tab into the field and press Down Arrow.</li>
              <li>Type &quot;li&quot; and move through the matches.</li>
              <li>Press Enter to pick one, or Escape to close the list.</li>
              <li>Type &quot;zzz&quot; to see the empty state.</li>
            </ul>
          </DemoFrame>
        </div>
        <div className="mt-6">
          <DemoFrame
            id="demo-react-aria"
            title="React Aria version"
            image="react-aria"
            imageAlt="The React Aria combobox with its list of regions open. The field has a focus outline and the first option, Abruzzo, is highlighted."
            demo={
              // Same width as the two demos above, on screen and in the image.
              <div className="max-w-80">
                <AriaCombobox label="Region" options={regions} />
              </div>
            }
          >
            <p>
              The same control built on{" "}
              <a href="https://react-spectrum.adobe.com/react-aria/ComboBox.html">
                React Aria Components
              </a>
              , the library I use at work. Its source file is{" "}
              {lines(ariaSource)} lines long, against {lines(source)} for the
              version I wrote by hand, and none of those lines handle keys or
              ARIA states. The library makes some choices differently:
            </p>
            <ul>
              <li>
                Tab picks the highlighted option. In my version Tab only
                moves on.
              </li>
              <li>
                The highlight stops at the first and last option. Mine wraps
                around.
              </li>
              <li>
                Escape closes the list and keeps the typed text, however many
                times you press it.
              </li>
              <li>
                The list is removed from the page while it is closed, so{" "}
                <code>aria-controls</code> is set only while it is open.
              </li>
              <li>
                While the list is open, the rest of the page is hidden from
                screen readers with <code>aria-hidden</code>. An axe scan of
                the whole page in that state flags the hidden links as still
                focusable. The demo and its list pass.
              </li>
            </ul>
          </DemoFrame>
        </div>
      </Section>

      <Section id="keyboard">
        <p>Focus is in the text field for all of these.</p>
        <table className="mt-4 w-full border-collapse text-base">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th scope="col" className="py-2 pr-4 font-bold">
                Key
              </th>
              <th scope="col" className="py-2 font-bold">
                What it does
              </th>
            </tr>
          </thead>
          <tbody>
            {keys.map(([key, action]) => (
              <tr key={action} className="border-b border-rule align-top">
                <th scope="row" className="py-3 pr-4 text-left leading-loose font-normal">
                  {key}
                </th>
                <td className="py-3">{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CodeBlock file={source} region="keyboard" />
      </Section>

      <Section id="focus">
        <p>
          Keyboard focus never leaves the text field. The highlighted option
          is marked with <code>aria-activedescendant</code> on the input, which
          points to the <code>id</code> of that option. The alternative is a
          roving <code>tabindex</code>, where focus moves onto each option. I
          did not use it because the person would then have to move focus
          back to the field before typing another letter.
        </p>
        <p>
          The focus indicator is a 3 pixel black outline with a purple halo
          around the whole field, toggle button included. The highlighted
          option uses a filled background, and the browser scrolls it into
          view when it is outside the visible part of the list.
        </p>
        <p>
          Pressing an option or the toggle button with a mouse does not move
          focus away from the field. Both cancel the default{" "}
          <code>mousedown</code> behaviour, so the field keeps focus and the
          list does not close before the click is handled.
        </p>
      </Section>

      <Section id="aria">
        <ul>
          <li>
            The input has <code>role=&quot;combobox&quot;</code> and a visible{" "}
            <code>label</code> element, which gives it its accessible name.
          </li>
          <li>
            <code>aria-expanded</code> says whether the list is showing.
          </li>
          <li>
            <code>aria-controls</code> points to the list. The list stays in
            the DOM while hidden, so the reference is always valid.
          </li>
          <li>
            <code>aria-autocomplete=&quot;list&quot;</code> says that typing
            filters a list and does not complete the text inline.
          </li>
          <li>
            <code>aria-activedescendant</code> points to the highlighted
            option, and is removed when there is none.
          </li>
          <li>
            The list has <code>role=&quot;listbox&quot;</code> and each item
            has <code>role=&quot;option&quot;</code>. The highlighted option
            has <code>aria-selected=&quot;true&quot;</code>.
          </li>
          <li>
            A <code>role=&quot;status&quot;</code> element announces how many
            results are available, or that there are none (WCAG 4.1.3 Status
            Messages).
          </li>
        </ul>
        <CodeBlock file={source} region="markup" />
        <p>
          A listbox must contain options. When nothing matches, the list is
          not shown, <code>aria-expanded</code> stays <code>false</code>, and
          &quot;No results&quot; is shown as visible text next to the status
          message.
        </p>
        <CodeBlock file={source} region="status" />
      </Section>

      <Section id="screen-readers">
        <p>From the roles and states above, a screen reader should announce:</p>
        <ul>
          <li>
            On focus: the name &quot;Region&quot;, that it is a combobox, and that it
            is collapsed.
          </li>
          <li>
            On Down Arrow: that it expanded, then the name of the highlighted
            option.
          </li>
          <li>After typing: the number of results, or &quot;No results&quot;.</li>
          <li>On Enter: the chosen value in the field.</li>
        </ul>
        <p>
          These are expectations taken from the markup. Screen readers differ
          in what they speak.
        </p>
        <h3 className="mt-8 text-xl font-bold">What VoiceOver said</h3>
        <p>
          I tested the accessible version on 29 December 2026 with VoiceOver
          on macOS Tahoe 26.5.1 and Chrome 160. VoiceOver was set to Italian,
          so the announcements are quoted in Italian, with my translation.
        </p>
        <table className="mt-4 w-full border-collapse text-base">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th scope="col" className="py-2 pr-4 font-bold">
                Step
              </th>
              <th scope="col" className="py-2 font-bold">
                Announced
              </th>
            </tr>
          </thead>
          <tbody>
            {spoken.map(([step, italian, english]) => (
              <tr key={step} className="border-b border-rule align-top">
                <th scope="row" className="py-3 pr-4 text-left font-normal">
                  {step}
                </th>
                <td className="py-3">
                  <q lang="it">{italian}</q>
                  <br />
                  {english}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          After &quot;zzz&quot; VoiceOver did not say &quot;No results&quot;.
          It does after a fix. Section 9 has the details.
        </p>
        <p>
          On the inaccessible version, Down Arrow did nothing and VoiceOver
          said nothing. On the React Aria version, VoiceOver announced 20
          options after Down Arrow and{" "}
          <q lang="it">7 opzioni disponibili</q> (7 options available) after
          &quot;li&quot;. The library translates its announcements. Mine are
          in English whatever the language of the screen reader.
        </p>
        <p>
          On the quiz, VoiceOver read each question on entering its group of
          answers, the answer I picked, and the score after &quot;Check
          answers&quot;.
        </p>
        <h3 className="mt-8 text-xl font-bold">What Chrome exposes</h3>
        <p>
          A screen reader builds its speech from the accessibility tree of
          the browser. An automated test reads that tree in Chrome after each
          key. This shows what the screen reader has to work with. It does
          not show what it says.
        </p>
        <table className="mt-4 w-full border-collapse text-base">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th scope="col" className="py-2 pr-4 font-bold">
                Step
              </th>
              <th scope="col" className="py-2 font-bold">
                Exposed for the accessible version
              </th>
            </tr>
          </thead>
          <tbody>
            {exposed.map(([step, state]) => (
              <tr key={step} className="border-b border-rule align-top">
                <th scope="row" className="py-3 pr-4 text-left font-normal">
                  {step}
                </th>
                <td className="py-3">{state}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          At every one of these steps the inaccessible version is exposed as
          a text box with no name, no expanded state and no active option.
          The React Aria version exposes the same role, name and states as
          mine, with one difference: it does not mark the highlighted option
          as selected.
        </p>
      </Section>

      <Section id="decisions">
        <h3 className="mt-6 text-xl font-bold">Decisions</h3>
        <ul>
          <li>
            Tab does not pick the highlighted option. Only Enter or a click
            changes the value, so moving on through a form cannot change it
            by accident.
          </li>
          <li>
            Home and End are left to the text field. The pattern allows them
            to move through the options, but in an editable field people
            expect them to work on the text.
          </li>
          <li>
            The toggle button is not a tab stop. Keyboard users open the list
            with Down Arrow, so the control stays a single stop in the tab
            order. The button still has an accessible name for people using
            a pointer or voice control.
          </li>
          <li>
            Escape works in two steps: close the list first, clear the field
            second. One press never throws away typed text.
          </li>
          <li>
            The field accepts free text. The list only suggests values.
          </li>
        </ul>

        <h3 className="mt-8 text-xl font-bold">Rejected alternatives</h3>
        <ul>
          <li>
            A native <code>select</code>. For 20 options it would be the
            right choice in a product: it is accessible with no extra code.
            It cannot filter as you type, and filtering is the subject of
            this case study.
          </li>
          <li>
            An <code>input</code> with a <code>datalist</code>. It needs no
            JavaScript, but the popup cannot be styled and it behaves
            differently from one browser to the next.
          </li>
          <li>
            A library. At work I use <strong>React Aria</strong>, and in a
            product I would start from it (the third demo in section 3 is
            built with it). Its ComboBox handles the keyboard,
            focus and ARIA described on this page, and also cases this
            component leaves out, such as touch devices and options loaded
            from a server. Downshift and Headless UI are other options. I
            built this one by hand to show that I understand what such a
            library does for me.
          </li>
          <li>
            The older ARIA 1.1 structure, with the combobox role on a wrapper
            around the input. ARIA 1.2 puts the role on the input itself, and
            that is what the current Authoring Practices describe.
          </li>
        </ul>
      </Section>

      <Section id="limitations">
        <ul>
          <li>
            Matching is a case-insensitive substring match. It does not
            ignore accents and it does not tolerate typos.
          </li>
          <li>
            Options are a fixed list of strings held in memory. There is no
            loading from a server, no groups, no disabled options and no
            multiple selection.
          </li>
          <li>
            Every option is rendered. That is fine for 20 and would not be
            for thousands.
          </li>
          <li>
            After you pick a value, reopening the list shows only the options
            that match the text in the field.
          </li>
          <li>
            The list always opens below the field. It does not flip upwards
            when there is no room.
          </li>
          <li>
            Screen reader testing covers only VoiceOver with Chrome on macOS.
            I have not tested Safari, Windows screen readers or voice control.
          </li>
        </ul>
        <h3 className="mt-8 text-xl font-bold">Found in manual testing</h3>
        <ul>
          <li>
            VoiceOver did not announce &quot;No results&quot;. With no
            matches the list collapses, and VoiceOver said
            &quot;collapsed&quot; and the typed text, then nothing. The
            status text changed in the same instant as the collapse. Changing
            it half a second later did not help. The status region is now
            assertive, so it interrupts other speech. On retest VoiceOver
            said &quot;No results&quot;, but sometimes cut it short to read
            the typed text back. The message now waits a second and a half
            when the list collapses, and with that VoiceOver said it every
            time.
          </li>
          <li>
            &quot;No results&quot; was silent the second time in a row. If I
            cleared the field and typed again before the count was spoken,
            the status text went from &quot;No results&quot; to &quot;No
            results&quot;, and a screen reader speaks only when the text
            changes. Emptying the status between messages was not enough for
            VoiceOver. Every other message now ends with a no-break space,
            so two in a row differ. On retest VoiceOver said it.
          </li>
          <li>
            In the quiz, the explanation under each question could not be
            reached with Tab, which went straight to the link inside it.
            Making it the description of the answers did not work in my
            retest. The explanation is now a tab stop itself, and on retest
            VoiceOver read all of it. I would normally avoid a tab stop on
            text that is not a control.
          </li>
          <li>
            The result count is announced in English even when the screen
            reader speaks another language.
          </li>
        </ul>
        <h3 className="mt-8 text-xl font-bold">Found in code review</h3>
        <ul>
          <li>
            The no-break space fix had a gap. The switch between the two
            forms of a message also flipped when the list closed and the
            status was emptied. So &quot;No results&quot;, then Escape, then
            &quot;No results&quot; again produced the same text twice, and
            the second one would have been silent. A review of the code found
            it, and I had not hit it by hand. The switch now flips only for a
            message that is spoken. A test covers this case, and on retest
            VoiceOver said &quot;No results&quot; both times.
          </li>
        </ul>
      </Section>

      <Section id="testing">
        <h3 className="mt-6 text-xl font-bold">Automated</h3>
        <p>
          These run in a real browser with Playwright, against the same
          static files that are deployed:
        </p>
        <ul>
          <li>
            Every row of the keyboard table above, checking the value of the
            field and the ARIA attributes after each key.
          </li>
          <li>Filtering, the result count and the empty state.</li>
          <li>
            Selecting with a click while focus stays in the field, and the
            toggle button opening and closing the list.
          </li>
          <li>
            An axe scan of every page, the 404 page included, for WCAG 2.2 A
            and AA rules, with the inaccessible demo excluded.
          </li>
          <li>
            A second axe scan of the inaccessible demo alone. It reports one
            violation, the missing label, and nothing about the keyboard.
          </li>
          <li>
            The print layout and the PDF: navigation hidden, demos replaced
            by images, and a tagged PDF produced by the build.
          </li>
          <li>No horizontal scrolling at a width of 320 CSS pixels.</li>
          <li>
            The layout of a 1280 pixel window zoomed to 200%: no horizontal
            scrolling and no cut-off text.
          </li>
          <li>
            The tab order of the home page, and a focus outline on every
            stop.
          </li>
          <li>
            No animations or transitions anywhere, with and without the
            reduced motion preference.
          </li>
          <li>
            The accessibility tree in Chrome for all three demos, as listed
            in section 7.
          </li>
          <li>
            The React Aria demo: filtering, Enter, Tab picking the highlighted
            option, and an axe scan of the demo with its list open.
          </li>
          <li>
            The quiz at the end of this page: scoring, feedback in text, and
            use with the keyboard alone.
          </li>
        </ul>
        <p>
          These checks confirm that attributes are present and that keys do
          what the table says. They cannot tell me what a screen reader says
          out loud.
        </p>
        <p>
          Lighthouse runs in the same pipeline, on the local build. I also
          measured the published site once, on 29 December 2026. As the
          median of three lab runs with the mobile profile, the largest
          contentful paint was 1.1 seconds on both pages, with a layout shift of 0 and a total blocking time of 0
          milliseconds. A lab run cannot measure INP, which needs real
          visits. The scores were 100 in every category on the home page.
          This page scores 95 for accessibility: the one failed audit is the
          missing label on the inaccessible demo in section 3, which is there
          on purpose.
        </p>

        <h3 className="mt-8 text-xl font-bold">Manual</h3>
        <p>
          The manual checklist covers keyboard-only use, a screen reader, 200%
          zoom and reduced motion.
        </p>
        <p>
          Done on 29 December 2026, on macOS Tahoe 26.5.1 with Chrome 160:
        </p>
        <ul>
          <li>Keyboard only: the focus indicator is easy to see.</li>
          <li>200% zoom: the pages read well.</li>
          <li>
            VoiceOver on the three demos and the quiz: the announcements are
            in section 7 and the problems in section 9.
          </li>
          <li>
            VoiceOver on the home page: the &quot;Personal life&quot;
            disclosure is announced as collapsed and as expanded.
          </li>
          <li>
            The PDF, page by page: no code block, image or table row is
            split across two pages.
          </li>
        </ul>
        <h3 className="mt-8 text-xl font-bold">Next step</h3>
        <p>Testing the three demos and the quiz on a touch device.</p>
      </Section>

      {/* Interactive only, so it is left out of the PDF. */}
      <div className="print:hidden">
        <Section id="quiz">
          <p>
            Five questions on what this page covers. Each answer comes with
            the section it is taken from.
          </p>
          <Quiz />
        </Section>
      </div>
      </div>
    </article>
  );
}
