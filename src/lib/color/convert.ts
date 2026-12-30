export type Triple = [number, number, number];
// Always "#rrggbb", lower case.
export type Hex = `#${string}`;

// Accepts three or six digits, with or without the leading "#".
export function parseHex(text: string): Hex | null {
  const digits = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(digits)) return `#${digits}`;
  if (/^[0-9a-f]{3}$/.test(digits)) return `#${digits.replace(/./g, "$&$&")}`;
  return null;
}

// sRGB transfer function, as in the WCAG definition of relative luminance.
const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toGamma = (c: number) =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

const map = (t: Triple, f: (n: number) => number): Triple => [
  f(t[0]),
  f(t[1]),
  f(t[2]),
];

export const multiply = (
  m: readonly [Triple, Triple, Triple],
  [x, y, z]: Triple,
): Triple => {
  const row = (r: Triple) => r[0] * x + r[1] * y + r[2] * z;
  return [row(m[0]), row(m[1]), row(m[2])];
};

// Gamma-encoded channels, 0 to 1.
export function hexToRgb(hex: Hex): Triple {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const hexToLinear = (hex: Hex) => map(hexToRgb(hex), toLinear);

// Channels outside 0 to 1 are clamped.
export function linearToHex(rgb: Triple): Hex {
  const byte = (c: number) =>
    Math.round(toGamma(Math.min(1, Math.max(0, c))) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${byte(rgb[0])}${byte(rgb[1])}${byte(rgb[2])}`;
}

// OKLab, matrices from https://bottosson.github.io/posts/oklab/ (2021-01-25).
export const linearToOklab = (rgb: Triple): Triple =>
  multiply(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    map(
      multiply(
        [
          [0.4122214708, 0.5363325363, 0.0514459929],
          [0.2119034982, 0.6806995451, 0.1073969566],
          [0.0883024619, 0.2817188376, 0.6299787005],
        ],
        rgb,
      ),
      Math.cbrt,
    ),
  );

export const oklabToLinear = (lab: Triple): Triple =>
  multiply(
    [
      [4.0767416621, -3.3077115913, 0.2309699292],
      [-1.2684380046, 2.6097574011, -0.3413193965],
      [-0.0041960863, -0.7034186147, 1.707614701],
    ],
    map(
      multiply(
        [
          [1, 0.3963377774, 0.2158037573],
          [1, -0.1055613458, -0.0638541728],
          [1, -0.0894841775, -1.291485548],
        ],
        lab,
      ),
      (c) => c ** 3,
    ),
  );

export const hexToOklab = (hex: Hex) => linearToOklab(hexToLinear(hex));

// Straight-line distance in OKLab: 0 is the same color, black to white is 1.
export function distance(a: Hex, b: Hex): number {
  const [l1, a1, b1] = hexToOklab(a);
  const [l2, a2, b2] = hexToOklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

export function formatOklch([l, a, b]: Triple): string {
  const chroma = Math.hypot(a, b);
  const lightness = `${Math.round(l * 100)}%`;
  // Hue means nothing for a grey.
  if (chroma < 0.005) return `oklch(${lightness} 0 none)`;
  const hue = Math.round((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${lightness} ${chroma.toFixed(2)} ${hue})`;
}
