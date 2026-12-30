import {
  formatOklch,
  hexToOklab,
  linearToHex,
  oklabToLinear,
  type Hex,
  type Triple,
} from "./convert";
import { luminance } from "./contrast";

export type Sample = {
  hex: Hex;
  lab: Triple;
  oklch: string;
  luminance: number;
};

// Grid step in OKLab, chosen to give about 4,000 colors.
const steps = 42;
// The grid includes exact white, which the matrices put a hair outside 1.
const tolerance = 1e-4;

// An even grid in OKLab. Points outside sRGB are dropped, not clipped: clipping
// would pile duplicates on the surface. Everything else is computed from the
// 8-bit hex value, which is the color the user gets.
function sample(): Sample[] {
  const seen = new Set<Hex>();
  const reach = Math.ceil(0.4 * steps);
  for (let l = 0; l <= steps; l++) {
    for (let a = -reach; a <= reach; a++) {
      for (let b = -reach; b <= reach; b++) {
        const rgb = oklabToLinear([l / steps, a / steps, b / steps]);
        if (rgb.every((c) => c >= -tolerance && c <= 1 + tolerance)) {
          seen.add(linearToHex(rgb));
        }
      }
    }
  }
  return [...seen].map((hex) => {
    const lab = hexToOklab(hex);
    return { hex, lab, oklch: formatOklch(lab), luminance: luminance(hex) };
  });
}

export const samples: readonly Sample[] = sample();
