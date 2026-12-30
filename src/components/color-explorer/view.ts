import type { Triple } from "@/lib/color/convert";

// Camera maths for the 3D view, free of three.js so that markers, picking and
// the scene all agree on one projection.

export type Orbit = { yaw: number; pitch: number; zoom: number };

export const initialOrbit: Orbit = { yaw: -0.6, pitch: 0.35, zoom: 1 };
// The box keeps this shape at every size, so projections need no measuring.
export const aspect = 4 / 3;
export const fov = 35;

const halfHeight = Math.tan((fov * Math.PI) / 360);
export const cameraDistance = ({ zoom }: Orbit) => 1.8 / zoom;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

export const turn = (orbit: Orbit, yaw: number, pitch: number): Orbit => ({
  ...orbit,
  yaw: orbit.yaw + yaw,
  // Stops at the poles, so up stays up.
  pitch: clamp(orbit.pitch + pitch, -Math.PI / 2, Math.PI / 2),
});

export const zoomBy = (orbit: Orbit, factor: number): Orbit => ({
  ...orbit,
  zoom: clamp(orbit.zoom * factor, 0.75, 4),
});

// OKLab to scene: lightness goes up, a and b make the horizontal plane.
export const toScene = ([l, a, b]: Triple): Triple => [a, l - 0.5, b];

// Position in the box as fractions from its top left corner, and the depth.
// Null when the point is behind the camera.
export function project(lab: Triple, orbit: Orbit) {
  const [x, y, z] = toScene(lab);
  // Same order as a three.js Euler (pitch, yaw, 0): yaw first, then pitch.
  const x1 = x * Math.cos(orbit.yaw) + z * Math.sin(orbit.yaw);
  const z1 = z * Math.cos(orbit.yaw) - x * Math.sin(orbit.yaw);
  const y2 = y * Math.cos(orbit.pitch) - z1 * Math.sin(orbit.pitch);
  const z2 = y * Math.sin(orbit.pitch) + z1 * Math.cos(orbit.pitch);
  const depth = cameraDistance(orbit) - z2;
  if (depth <= 0.05) return null;
  return {
    left: 0.5 + x1 / (depth * halfHeight * aspect * 2),
    top: 0.5 - y2 / (depth * halfHeight * 2),
    depth,
  };
}
