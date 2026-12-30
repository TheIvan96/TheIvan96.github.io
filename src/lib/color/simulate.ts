import {
  hexToLinear,
  linearToHex,
  multiply,
  type Hex,
  type Triple,
} from "./convert";

export const simulations = {
  none: "None",
  protan: "Protanopia",
  deutan: "Deuteranopia",
  tritan: "Tritanopia",
} as const;
export type Simulation = keyof typeof simulations;

// Machado, Oliveira and Fernandes, "A Physiologically-based Model for
// Simulation of Color Vision Deficiency", IEEE TVCG 15(6), 2009.
// Table 1, severity 1.0, copied from
// https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html
export const matrices: Record<
  Exclude<Simulation, "none">,
  readonly [Triple, Triple, Triple]
> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

// Applied in linear RGB. Results outside sRGB are clamped.
export const simulate = (hex: Hex, simulation: Simulation): Hex =>
  simulation === "none"
    ? hex
    : linearToHex(multiply(matrices[simulation], hexToLinear(hex)));
