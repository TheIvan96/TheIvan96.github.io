// Sections of the combobox case study, in page order. Numbers come from the
// order, so references in the text and in the quiz cannot go stale.
export const sections = {
  summary: "Summary",
  problem: "The problem and who it affects",
  demo: "Try it",
  keyboard: "Keyboard",
  focus: "Focus",
  aria: "ARIA",
  "screen-readers": "Screen readers",
  decisions: "Decisions and rejected alternatives",
  limitations: "Known limitations",
  testing: "Testing",
  quiz: "Quick quiz",
} as const;

export type SectionId = keyof typeof sections;

export const sectionIds = Object.keys(sections) as SectionId[];

export const sectionNumber = (id: SectionId) => sectionIds.indexOf(id) + 1;
