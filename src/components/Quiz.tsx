"use client";

import { useState } from "react";
import { sectionNumber, type SectionId } from "@/content/combobox-sections";

type Question = {
  prompt: string;
  options: string[];
  answer: number;
  why: string;
  section: { id: SectionId; label: string };
};

const questions: Question[] = [
  {
    prompt: "Where is keyboard focus while you move through the options?",
    options: ["On each option in turn", "In the text field", "On the toggle button"],
    answer: 1,
    why: "Focus stays in the text field, so you can keep typing. The input points to the highlighted option with aria-activedescendant.",
    section: { id: "focus", label: "Focus" },
  },
  {
    prompt: "An option is highlighted and you press Tab. What happens?",
    options: [
      "The option is picked and focus moves on",
      "The highlight moves to the next option",
      "The list closes and focus moves on, without picking the option",
    ],
    answer: 2,
    why: "Only Enter or a click changes the value, so moving through a form cannot change it by accident.",
    section: { id: "decisions", label: "Decisions" },
  },
  {
    prompt: "Why does the list stay in the page while it is closed?",
    options: [
      "So aria-controls always points to an element that exists",
      "So the list opens faster",
      "So screen readers read every option when the field gets focus",
    ],
    answer: 0,
    why: "The list is hidden, not removed, so the reference from the input is always valid.",
    section: { id: "aria", label: "ARIA" },
  },
  {
    prompt: "What did the automated axe scan report on the inaccessible version?",
    options: [
      "Every problem listed next to the demo",
      "Nothing",
      "One violation: the missing label",
    ],
    answer: 2,
    why: "axe found the missing label and nothing about the keyboard. That part needs keyboard tests and a person.",
    section: { id: "testing", label: "Testing" },
  },
  {
    prompt: "For a list of 20 options in a real product, what does the case study recommend?",
    options: [
      "A native select",
      "This combobox",
      "An input with a datalist",
    ],
    answer: 0,
    why: "A native select is accessible with no extra code. The combobox exists here because filtering is the subject.",
    section: { id: "decisions", label: "Rejected alternatives" },
  },
];

// Native radio groups in fieldsets: keyboard and screen reader support come
// from the browser. The result is announced through a status region.
export function Quiz() {
  const [answers, setAnswers] = useState<(number | null)[]>(
    questions.map(() => null),
  );
  const [checked, setChecked] = useState(false);

  const score = questions.filter((q, i) => answers[i] === q.answer).length;

  return (
    <form
      className="mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(true);
      }}
    >
      {questions.map((q, i) => (
        <fieldset key={q.prompt} className="mt-8 first:mt-0">
          <legend className="font-bold">
            {i + 1}. {q.prompt}
          </legend>
          {q.options.map((option, j) => (
            <label key={option} className="mt-1 flex items-start gap-3 py-1">
              <input
                type="radio"
                name={`question-${i}`}
                checked={answers[i] === j}
                onChange={() => {
                  setAnswers(answers.map((a, k) => (k === i ? j : a)));
                  // Feedback describes the last check, so it goes when an answer changes.
                  setChecked(false);
                }}
                className="mt-1.5 size-5 shrink-0 accent-ink"
              />
              <span>{option}</span>
            </label>
          ))}
          {checked && (
            <p
              // A tab stop on plain text, on purpose: with Tab alone a screen
              // reader user skipped the feedback and landed on its link.
              tabIndex={0}
              className={`mt-2 border-l-4 pl-3 text-base ${
                answers[i] === q.answer ? "border-ink" : "border-accent"
              }`}
            >
              <strong>
                {answers[i] === null
                  ? "Not answered."
                  : answers[i] === q.answer
                    ? "Correct."
                    : "Not quite."}
              </strong>{" "}
              {q.why}{" "}
              <a href={`#${q.section.id}`}>
                Section {sectionNumber(q.section.id)}, {q.section.label}
              </a>
            </p>
          )}
        </fieldset>
      ))}
      <button
        type="submit"
        className="mt-8 border-2 border-ink bg-ink px-5 py-2 font-bold text-paper hover:bg-surface hover:text-ink"
      >
        Check answers
      </button>
      <p role="status" className="mt-4 font-bold">
        {checked &&
          `You got ${score} of ${questions.length}. The explanations are under each question.`}
      </p>
    </form>
  );
}
