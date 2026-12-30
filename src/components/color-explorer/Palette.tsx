import { useRef, useState } from "react";
import { contrast, formatRatio, thresholds } from "@/lib/color/contrast";
import { distance, type Hex } from "@/lib/color/convert";
import { simulate, simulations, type Simulation } from "@/lib/color/simulate";
import { maxPalette } from "@/lib/color/url";
import { buttonClass } from "./styles";
import { Swatch } from "./Swatch";

const highestLevel = (value: number) => {
  const level = thresholds.toSorted((a, b) => b - a).find((t) => value >= t);
  return level ? `Passes ${level}:1` : "Fails 3:1";
};

export function Palette({
  colors,
  base,
  sim,
  message,
  onToggle,
}: {
  colors: Hex[];
  base: Hex;
  sim: Simulation;
  message: string;
  onToggle: (hex: Hex) => void;
}) {
  const [copied, setCopied] = useState<{ css: string; text: string } | null>(
    null,
  );
  const heading = useRef<HTMLHeadingElement>(null);

  const css = `:root {\n${colors.map((hex, i) => `  --color-${i + 1}: ${hex};`).join("\n")}\n}`;
  const pairs = colors.flatMap((a, i) =>
    colors.slice(i + 1).map((b) => [a, b] as const),
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css);
      setCopied({ css, text: "CSS variables copied." });
    } catch {
      setCopied({
        css,
        text: "The browser blocked the copy. Select the text above and copy it.",
      });
    }
  };

  return (
    <section aria-labelledby="palette-title" className="border-t-2 border-ink py-10">
      <h2
        id="palette-title"
        ref={heading}
        tabIndex={-1}
        className="text-4xl font-extrabold"
      >
        Your palette
      </h2>
      <p className="measure mt-3">
        Collect the colors you want to use together, for example one for the
        background, one for text and one for buttons. The tool checks the
        contrast of every pair and gives you the CSS to paste in your project.
      </p>
      <p className="measure mt-3">
        It holds up to {maxPalette} colors. They are part of the address of
        this page, so you can bookmark or share them.
      </p>
      {colors.length === 0 && (
        <p className="measure mt-3">
          Nothing here yet. Select a color in the 3D view or in the table, then
          press &quot;Save to palette&quot;.
        </p>
      )}
      {!colors.includes(base) && (
        <button
          type="button"
          onClick={() => {
            onToggle(base);
            // This button is about to go away; do not drop the focus with it.
            heading.current?.focus();
          }}
          className={`${buttonClass} mt-4`}
        >
          Save base color {base}
        </button>
      )}
      <p role="status" className="mt-3 font-bold">
        {message}
      </p>

      {colors.length > 0 && (
        <>
          <ul className="mt-4 flex flex-wrap gap-3">
            {colors.map((hex) => (
              <li key={hex} className="box flex items-center gap-3 p-2">
                <Swatch hex={hex} />
                <span className="font-mono">{hex}</span>
                <button
                  type="button"
                  aria-label={`Remove ${hex}`}
                  onClick={() => {
                    onToggle(hex);
                    heading.current?.focus();
                  }}
                  className={buttonClass}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          {pairs.length > 0 ? (
            <table className="mt-6 w-full border-collapse text-base">
              <caption className="pb-2 text-left font-bold">
                Contrast between pairs
              </caption>
              <thead>
                <tr className="border-b-2 border-ink text-left">
                  <th scope="col" className="py-2 pr-3">
                    Pair
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    Contrast
                  </th>
                  {sim !== "none" && (
                    <th scope="col" className="py-2">
                      Distance, {simulations[sim].toLowerCase()}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {pairs.map(([a, b]) => (
                  <tr key={a + b} className="border-b border-rule align-top">
                    <th scope="row" className="py-2 pr-3 text-left font-normal">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Swatch hex={a} />
                        <span className="font-mono">{a}</span> and
                        <Swatch hex={b} />
                        <span className="font-mono">{b}</span>
                      </span>
                    </th>
                    <td className="py-2 pr-3">
                      {formatRatio(contrast(a, b))}{" "}
                      <strong className="block">
                        {highestLevel(contrast(a, b))}
                      </strong>
                    </td>
                    {sim !== "none" && (
                      <td className="py-2">
                        {distance(a, b).toFixed(2)} before,{" "}
                        {distance(simulate(a, sim), simulate(b, sim)).toFixed(2)}{" "}
                        after
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4">Save a second color to compare them.</p>
          )}

          <div className="code-block measure mt-6">
            <pre>{css}</pre>
          </div>
          <button type="button" onClick={copy} className={`${buttonClass} mt-3`}>
            Copy CSS variables
          </button>
          {/* A message about an older palette would be wrong, so it goes. */}
          <p role="status" className="mt-2 font-bold">
            {copied?.css === css && copied.text}
          </p>
        </>
      )}
    </section>
  );
}
