import type { Hex } from "@/lib/color/convert";

// Always next to the hex value in text, so it needs no name of its own.
export function Swatch({ hex }: { hex: Hex }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-7 shrink-0 border-2 border-ink"
      style={{ background: hex }}
    />
  );
}
