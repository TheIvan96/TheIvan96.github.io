import { thresholds, type Threshold } from "./contrast";
import { parseHex, type Hex } from "./convert";
import { simulations, type Simulation } from "./simulate";

export const maxPalette = 8;

export type View = {
  base: Hex;
  min: Threshold;
  sim: Simulation;
  palette: Hex[];
};

export const defaultView: View = {
  base: "#4b22c9",
  min: 4.5,
  sim: "none",
  palette: [],
};

// The address is user input: anything not recognised falls back to the default.
export function parseView(search: string): View {
  const params = new URLSearchParams(search);
  const sim = params.get("sim") ?? "";
  const palette = (params.get("palette") ?? "")
    .split("-")
    .map(parseHex)
    .filter((hex) => hex !== null);
  return {
    base: parseHex(params.get("base") ?? "") ?? defaultView.base,
    min:
      thresholds.find((t) => String(t) === params.get("min")) ??
      defaultView.min,
    sim: Object.hasOwn(simulations, sim)
      ? (sim as Simulation)
      : defaultView.sim,
    palette: [...new Set(palette)].slice(0, maxPalette),
  };
}

export function serializeView({ base, min, sim, palette }: View): string {
  const params = new URLSearchParams({ base: base.slice(1), min: String(min) });
  if (sim !== "none") params.set("sim", sim);
  if (palette.length > 0) {
    params.set("palette", palette.map((hex) => hex.slice(1)).join("-"));
  }
  return `?${params}`;
}
