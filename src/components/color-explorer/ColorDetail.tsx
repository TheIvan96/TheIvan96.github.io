import { useState } from "react";
import { contrast, formatRatio } from "@/lib/color/contrast";
import { formatOklch, hexToOklab, type Hex } from "@/lib/color/convert";
import { simulate, simulations, type Simulation } from "@/lib/color/simulate";
import { buttonClass } from "./styles";

const levels = [
  ["Large text and UI", 3],
  ["Normal text", 4.5],
  ["Normal text, AAA", 7],
] as const;

function Preview({
  text,
  background,
  title,
}: {
  text: Hex;
  background: Hex;
  title: string;
}) {
  return (
    <figure className="mt-4">
      <figcaption className="text-base">{title}</figcaption>
      <div
        data-preview
        className="mt-1 border-2 border-ink p-3"
        style={{ color: text, background }}
      >
        <p className="text-2xl font-bold">Large text</p>
        <p className="text-base">Normal text, the size of this page.</p>
      </div>
    </figure>
  );
}

export function ColorDetail({
  base,
  selected,
  sim,
  saved,
  onToggleSaved,
}: {
  base: Hex;
  selected: Hex | null;
  sim: Simulation;
  saved: boolean;
  onToggleSaved: (hex: Hex) => void;
}) {
  const [swapped, setSwapped] = useState(false);

  if (!selected) {
    return (
      <p className="mt-2">
        Select a point in the 3D view or a row in the table to see its contrast
        here.
      </p>
    );
  }

  const value = contrast(base, selected);
  const [text, background] = swapped ? [base, selected] : [selected, base];

  return (
    <>
      <p className="mt-2 font-mono text-3xl font-bold">{selected}</p>
      <p className="text-base text-muted">{formatOklch(hexToOklab(selected))}</p>
      <p className="mt-3">
        Contrast with {base}:{" "}
        <strong className="text-2xl">{formatRatio(value)}</strong>
      </p>
      <dl className="mt-3 text-base">
        {levels.map(([label, level]) => (
          <div
            key={level}
            className="flex justify-between gap-4 border-t border-rule py-1"
          >
            <dt>
              {label} ({level}:1)
            </dt>
            <dd className="font-bold">{value >= level ? "Pass" : "Fail"}</dd>
          </div>
        ))}
      </dl>
      <Preview
        text={text}
        background={background}
        title={`Text ${text} on ${background}`}
      />
      {sim !== "none" && (
        <Preview
          text={simulate(text, sim)}
          background={simulate(background, sim)}
          title={`${simulations[sim]}, approximation`}
        />
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSwapped(!swapped)}
          className={buttonClass}
        >
          Swap text and background
        </button>
        <button
          type="button"
          onClick={() => onToggleSaved(selected)}
          className={buttonClass}
        >
          {saved ? "Remove from palette" : "Save to palette"}
        </button>
      </div>
      {saved && (
        <p className="mt-3">
          In your palette. <a href="#palette-title">Go to your palette</a>
        </p>
      )}
    </>
  );
}
