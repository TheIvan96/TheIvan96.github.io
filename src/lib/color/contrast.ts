import { hexToLinear, type Hex } from "./convert";

export const thresholds = [4.5, 3, 7] as const;
export type Threshold = (typeof thresholds)[number];

// Relative luminance and contrast ratio as defined by WCAG 2.2.
export function luminance(hex: Hex): number {
  const [r, g, b] = hexToLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const ratio = (l1: number, l2: number) =>
  (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

export const contrast = (a: Hex, b: Hex) => ratio(luminance(a), luminance(b));

// Cut, not rounded: 4.499 must not read as 4.5. The small term only absorbs
// floating point error. Pass and fail always use the full value.
export const formatRatio = (value: number) =>
  `${(Math.floor(value * 100 + 1e-9) / 100).toFixed(2)}:1`;
