import { colorExplorerPath, comboboxPath } from "./site";

export type Project = {
  title: string;
  status: "Case study" | "Live tool" | "In progress";
  summary: string;
  stack?: string;
  link?: { href: string; label: string };
};

export const projects: Project[] = [
  {
    title: "Accessible combobox",
    status: "Case study",
    summary:
      "A combobox in React and TypeScript, built three times: the way it often ships, by hand so it works with a keyboard and a screen reader, and with React Aria. The case study covers the decisions, the alternatives I rejected and the testing.",
    stack: "React, TypeScript, Playwright, axe",
    link: {
      href: comboboxPath,
      label: "Read the case study",
    },
  },
  {
    title: "Color contrast explorer",
    status: "Live tool",
    summary:
      "Pick a color and see which others are readable with it. About 4,000 colors in a 3D view, and the same colors in a table that works with a keyboard. It also simulates color vision deficiencies and checks the pairs of a palette.",
    stack: "React, TypeScript, three.js, React Three Fiber",
    link: {
      href: colorExplorerPath,
      label: "Open the color explorer",
    },
  },
  {
    title: "Fuel prices in Italy",
    status: "In progress",
    summary:
      "A project on the public fuel price data published by the Italian Ministry of Enterprise and Made in Italy (MIMIT). There are no results to show yet.",
  },
];
