import { expect, test } from "@playwright/test";
import { contrast, formatRatio } from "../src/lib/color/contrast";
import {
  distance,
  hexToLinear,
  hexToOklab,
  linearToHex,
  linearToOklab,
  oklabToLinear,
  parseHex,
} from "../src/lib/color/convert";
import { samples } from "../src/lib/color/samples";
import { matrices, simulate } from "../src/lib/color/simulate";
import { defaultView, parseView, serializeView } from "../src/lib/color/url";

// Pure functions: no page, no browser.

test("contrast matches known values", () => {
  expect(formatRatio(contrast("#000000", "#ffffff"))).toBe("21.00:1");
  expect(formatRatio(contrast("#123456", "#123456"))).toBe("1.00:1");
  // The lightest grey that passes 4.5:1 on white, and the next one up.
  expect(contrast("#767676", "#ffffff")).toBeGreaterThanOrEqual(4.5);
  expect(contrast("#777777", "#ffffff")).toBeLessThan(4.5);
  expect(contrast("#ffffff", "#767676")).toBe(contrast("#767676", "#ffffff"));
});

test("a ratio is never rounded up", () => {
  expect(formatRatio(4.499)).toBe("4.49:1");
  expect(formatRatio(2.9999)).toBe("2.99:1");
  expect(formatRatio(4.5)).toBe("4.50:1");
});

test("hex parsing accepts short and long forms and rejects the rest", () => {
  expect(parseHex("#ABC")).toBe("#aabbcc");
  expect(parseHex(" 4B22c9 ")).toBe("#4b22c9");
  for (const bad of ["", "#", "#12", "#12345", "#ggg", "red", "#1234567"]) {
    expect(parseHex(bad)).toBeNull();
  }
});

test("OKLab matches the reference pairs and converts back", () => {
  // White and red, from the table of the OKLab post and CSS Color 4.
  const white = hexToOklab("#ffffff");
  expect(white[0]).toBeCloseTo(1, 4);
  expect(white[1]).toBeCloseTo(0, 4);
  expect(white[2]).toBeCloseTo(0, 4);
  const red = hexToOklab("#ff0000");
  expect(red[0]).toBeCloseTo(0.628, 3);
  expect(red[1]).toBeCloseTo(0.225, 3);
  expect(red[2]).toBeCloseTo(0.126, 3);
  for (const hex of ["#000000", "#4b22c9", "#a4f000", "#ffffff"] as const) {
    expect(linearToHex(oklabToLinear(linearToOklab(hexToLinear(hex))))).toBe(hex);
  }
});

test("the sample is even, unique and includes black and white", () => {
  const hexes = new Set(samples.map((s) => s.hex));
  expect(hexes.size).toBe(samples.length);
  expect(samples.length).toBeGreaterThan(3500);
  expect(samples.length).toBeLessThan(4500);
  expect(hexes.has("#000000")).toBe(true);
  expect(hexes.has("#ffffff")).toBe(true);
});

test("simulation keeps greys and brings red and green closer", () => {
  for (const matrix of Object.values(matrices)) {
    // Each row adds up to 1, so white stays white.
    for (const row of matrix) {
      expect(row[0] + row[1] + row[2]).toBeCloseTo(1, 5);
    }
  }
  expect(simulate("#808080", "deutan")).toBe("#808080");
  expect(simulate("#4b22c9", "none")).toBe("#4b22c9");
  // Published deuteranopia matrix on pure red: its first column, clamped.
  expect(simulate("#ff0000", "deutan")).toBe(
    linearToHex([0.367322, 0.280085, -0.01182]),
  );
  const before = distance("#c04040", "#5a8a30");
  const after = distance(
    simulate("#c04040", "deutan"),
    simulate("#5a8a30", "deutan"),
  );
  expect(after).toBeLessThan(before / 2);
});

test("a view survives the address, and bad values fall back", () => {
  const view = {
    base: "#a4f000",
    min: 7,
    sim: "tritan",
    palette: ["#000000", "#ffffff"],
  } as const;
  expect(parseView(serializeView({ ...view, palette: [...view.palette] }))).toEqual(view);
  expect(parseView("")).toEqual(defaultView);
  expect(
    parseView("?base=zzz&min=5&sim=toString&palette=nope-abc-aabbcc"),
  ).toEqual({ ...defaultView, palette: ["#aabbcc"] });
});
