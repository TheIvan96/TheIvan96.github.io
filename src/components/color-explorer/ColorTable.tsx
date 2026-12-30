import { formatRatio, type Threshold } from "@/lib/color/contrast";
import type { Hex } from "@/lib/color/convert";
import type { Sample } from "@/lib/color/samples";
import { simulate, simulations, type Simulation } from "@/lib/color/simulate";
import { buttonClass } from "./styles";
import { Swatch } from "./Swatch";

export type Row = Sample & { ratio: number };
export const pageSize = 20;

// The same colors as the 3D view. One radio group, so the whole page of rows is
// a single tab stop and the arrow keys move the selection.
export function ColorTable({
  rows,
  page,
  min,
  sim,
  selected,
  onSelect,
  onPage,
}: {
  rows: Row[];
  page: number;
  min: Threshold;
  sim: Simulation;
  selected: Hex | null;
  onSelect: (hex: Hex) => void;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const first = page * pageSize;

  return (
    <>
      {rows.length === 0 ? (
        <p className="mt-4">
          No color reaches {min}:1 against this base. Pick a lower contrast or
          a lighter or darker base color.
        </p>
      ) : (
        <table className="mt-4 w-full border-collapse text-base">
          <caption className="pb-2 text-left">
            Colors {first + 1} to {Math.min(first + pageSize, rows.length)} of{" "}
            {rows.length}
          </caption>
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th scope="col" className="py-2 pr-2 sm:pr-3">
                Color
              </th>
              <th scope="col" className="py-2 pr-2 sm:pr-3">
                Contrast
              </th>
              <th scope="col" className="py-2">
                {min}:1
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(first, first + pageSize).map((row) => (
              <tr
                key={row.hex}
                className={`border-b border-rule ${row.hex === selected ? "bg-tint" : ""}`}
              >
                <th scope="row" className="pr-2 sm:pr-3 text-left font-normal">
                  <label className="flex items-center gap-2 py-2 sm:gap-3">
                    <input
                      type="radio"
                      name="color"
                      checked={row.hex === selected}
                      onChange={() => onSelect(row.hex)}
                      className="size-5 shrink-0 accent-ink"
                    />
                    <Swatch hex={row.hex} />
                    <span className="flex flex-wrap gap-x-4">
                      <span className="font-mono font-bold">{row.hex}</span>
                      <span className="text-muted">{row.oklch}</span>
                      {sim !== "none" && (
                        <span className="flex flex-wrap items-center gap-2">
                          {simulations[sim]}: <Swatch hex={simulate(row.hex, sim)} />
                          <span className="font-mono">
                            {simulate(row.hex, sim)}
                          </span>
                        </span>
                      )}
                    </span>
                  </label>
                </th>
                <td className="py-2 pr-2 sm:pr-3 tabular-nums">
                  {formatRatio(row.ratio)}
                </td>
                <td className="py-2 font-bold">
                  {row.ratio >= min ? "Pass" : "Fail"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {/* aria-disabled, not disabled: the button keeps focus on the last page. */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-disabled={page === 0}
          onClick={() => page > 0 && onPage(page - 1)}
          className={`${buttonClass} aria-disabled:border-rule aria-disabled:bg-paper aria-disabled:text-muted`}
        >
          Previous colors
        </button>
        <button
          type="button"
          aria-disabled={page >= pages - 1}
          onClick={() => page < pages - 1 && onPage(page + 1)}
          className={`${buttonClass} aria-disabled:border-rule aria-disabled:bg-paper aria-disabled:text-muted`}
        >
          Next colors
        </button>
        <p role="status">
          Page {page + 1} of {pages}
        </p>
      </div>
    </>
  );
}
