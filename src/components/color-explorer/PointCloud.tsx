"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { luminance, ratio, type Threshold } from "@/lib/color/contrast";
import { hexToOklab, hexToRgb, type Hex } from "@/lib/color/convert";
import { samples } from "@/lib/color/samples";
import { simulate, type Simulation } from "@/lib/color/simulate";
import { buttonClass } from "./styles";
import {
  aspect,
  cameraDistance,
  fov,
  initialOrbit,
  project,
  toScene,
  turn,
  zoomBy,
  type Orbit,
} from "./view";

// Diameters in scene units (black to white is 1).
const passSize = 0.021;
const failSize = 0.01;
const step = Math.PI / 12;
const uniforms = { pixelsPerUnit: { value: 1 } };

// Passing colors are large with a black ring, the others small dots with a
// faint grey edge, so that light ones show on white. Size and outline carry the
// result, not the color.
const vertexShader = /* glsl */ `
  attribute vec3 rgb;
  attribute float pass;
  uniform float pixelsPerUnit;
  varying vec3 vRgb;
  varying float vPass;
  varying float vSize;
  void main() {
    vRgb = rgb;
    vPass = pass;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vSize = max(3.0, mix(${failSize}, ${passSize}, pass) * pixelsPerUnit / -view.z);
    gl_PointSize = vSize;
    gl_Position = projectionMatrix * view;
  }
`;

// The hex values are written as they are: no lights, no tone mapping.
const fragmentShader = /* glsl */ `
  varying vec3 vRgb;
  varying float vPass;
  varying float vSize;
  void main() {
    float fromEdge = (0.5 - length(gl_PointCoord - 0.5)) * vSize;
    if (fromEdge < 0.0) discard;
    float ring = 1.0 - smoothstep(0.5, 1.5, fromEdge / clamp(vSize / 12.0, 0.6, 3.0));
    vec3 ringColor = mix(vec3(0.55), vec3(0.0), vPass);
    ring *= mix(0.5, 1.0, vPass);
    gl_FragColor = vec4(mix(vRgb, ringColor, ring), 1.0);
  }
`;

type Props = {
  base: Hex;
  min: Threshold;
  sim: Simulation;
  selected: Hex | null;
  onSelect: (hex: Hex) => void;
};

function Scene({ base, min, sim, orbit }: Omit<Props, "selected" | "onSelect"> & { orbit: Orbit }) {
  const height = useThree((state) => state.size.height);
  const dpr = useThree((state) => state.viewport.dpr);

  const [position, rgb] = useMemo(() => {
    const shown = samples.map((s) => simulate(s.hex, sim));
    return [
      new Float32Array(shown.flatMap((hex) => toScene(hexToOklab(hex)))),
      new Float32Array(shown.flatMap(hexToRgb)),
    ];
  }, [sim]);
  // Contrast always uses the original colors, whatever the simulation shows.
  const pass = useMemo(() => {
    const l = luminance(base);
    return new Float32Array(
      samples.map((s) => (ratio(l, s.luminance) >= min ? 1 : 0)),
    );
  }, [base, min]);

  return (
    <points
      frustumCulled={false}
      position={[0, 0, -cameraDistance(orbit)]}
      rotation={[orbit.pitch, orbit.yaw, 0]}
    >
      {/* A new key replaces the geometry, and React Three Fiber disposes of
          the old one with its GPU buffers. */}
      <bufferGeometry key={`${base} ${min} ${sim}`}>
        <bufferAttribute attach="attributes-position" args={[position, 3]} />
        <bufferAttribute attach="attributes-rgb" args={[rgb, 3]} />
        <bufferAttribute attach="attributes-pass" args={[pass, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        uniforms-pixelsPerUnit-value={
          (height * dpr) / (2 * Math.tan((fov * Math.PI) / 360))
        }
      />
    </points>
  );
}

function hasWebGL2() {
  const gl = document.createElement("canvas").getContext("webgl2");
  // Browsers limit how many contexts can be alive, so give this one back.
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return gl !== null;
}

function Marker({
  hex,
  sim,
  orbit,
  label,
  className,
  labelClassName,
}: {
  hex: Hex;
  sim: Simulation;
  orbit: Orbit;
  label: string;
  className: string;
  labelClassName: string;
}) {
  const at = project(hexToOklab(simulate(hex, sim)), orbit);
  if (!at) return null;
  return (
    <div
      className="pointer-events-none absolute"
      style={{ left: `${at.left * 100}%`, top: `${at.top * 100}%` }}
    >
      <span
        className={`absolute size-6 -translate-1/2 border-4 ${className}`}
      />
      <span
        className={`absolute ${labelClassName} -translate-x-1/2 border border-ink bg-surface px-1 text-sm font-bold`}
      >
        {label}
      </span>
    </div>
  );
}

export default function PointCloud({
  base,
  min,
  sim,
  selected,
  onSelect,
}: Props) {
  const [orbit, setOrbit] = useState(initialOrbit);
  const [supported] = useState(hasWebGL2);
  const [lost, setLost] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  // React listens to wheel events passively, so preventDefault needs this.
  // The plain wheel always scrolls the page. With Ctrl or Cmd it zooms, and
  // browsers report a trackpad pinch as a wheel with Ctrl.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setOrbit((o) => zoomBy(o, Math.exp(-e.deltaY / 200)));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  if (!supported) {
    return (
      <p className="p-4">
        The 3D view needs WebGL 2, and this browser does not provide it. The
        table below lists the same colors, with the same filters.
      </p>
    );
  }

  const actions: Record<string, () => void> = {
    ArrowLeft: () => setOrbit((o) => turn(o, -step, 0)),
    ArrowRight: () => setOrbit((o) => turn(o, step, 0)),
    ArrowUp: () => setOrbit((o) => turn(o, 0, -step)),
    ArrowDown: () => setOrbit((o) => turn(o, 0, step)),
    "+": () => setOrbit((o) => zoomBy(o, 1.25)),
    "=": () => setOrbit((o) => zoomBy(o, 1.25)),
    "-": () => setOrbit((o) => zoomBy(o, 0.8)),
    "0": () => setOrbit(initialOrbit),
  };

  const buttons: [string, string, string][] = [
    ["ArrowLeft", "\u2190", "Rotate left"],
    ["ArrowRight", "\u2192", "Rotate right"],
    ["ArrowUp", "\u2191", "Tilt up"],
    ["ArrowDown", "\u2193", "Tilt down"],
    ["+", "+", "Zoom in"],
    ["-", "\u2212", "Zoom out"],
  ];

  // The point under the pointer. Where several overlap, the front one wins.
  const pick = (clientX: number, clientY: number, reach: number) => {
    const rect = box.current!.getBoundingClientRect();
    let best: Hex | null = null;
    let bestScore = Infinity;
    for (const { hex } of samples) {
      const at = project(hexToOklab(simulate(hex, sim)), orbit);
      if (!at) continue;
      const off = Math.hypot(
        rect.left + at.left * rect.width - clientX,
        rect.top + at.top * rect.height - clientY,
      );
      // 100 px off costs as much as one unit of depth.
      const score = at.depth + off / 100;
      if (off <= reach && score < bestScore) {
        best = hex;
        bestScore = score;
      }
    }
    if (best) onSelect(best);
  };

  return (
    <>
      <div
        ref={box}
        // Arrow keys must reach the view instead of moving a screen reader's
        // cursor. The buttons below do the same without this mode.
        role="application"
        tabIndex={0}
        aria-label="3D view of the colors"
        aria-describedby="view-help"
        className="relative cursor-grab touch-pan-y touch-pinch-zoom overflow-hidden select-none"
        style={{ aspectRatio: aspect }}
        onKeyDown={(e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          const action = actions[e.key];
          if (!action) return;
          e.preventDefault();
          action();
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          const from = drag.current;
          if (!from || !e.isPrimary) return;
          const dx = e.clientX - from.x;
          const dy = e.clientY - from.y;
          // A shaky press is still a press.
          if (!from.moved && Math.hypot(dx, dy) < 6) return;
          drag.current = { x: e.clientX, y: e.clientY, moved: true };
          setOrbit((o) => turn(o, dx / 150, dy / 150));
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary) return;
          if (drag.current && !drag.current.moved) {
            pick(e.clientX, e.clientY, e.pointerType === "mouse" ? 8 : 20);
          }
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <div aria-hidden="true" className="absolute inset-0">
          <Canvas
            flat
            frameloop="demand"
            dpr={[1, 2]}
            camera={{ position: [0, 0, 0], fov, near: 0.01, far: 10 }}
            onCreated={({ gl, invalidate }) => {
              // three.js rebuilds its GPU state after a restore; with frames
              // on demand someone has to ask for the next one.
              gl.domElement.addEventListener("webglcontextlost", () =>
                setLost(true),
              );
              gl.domElement.addEventListener("webglcontextrestored", () => {
                setLost(false);
                invalidate();
              });
            }}
          >
            <color attach="background" args={["#ffffff"]} />
            <Scene base={base} min={min} sim={sim} orbit={orbit} />
          </Canvas>
          <Marker
            hex={base}
            sim={sim}
            orbit={orbit}
            label="Base"
            className="border-ink"
            labelClassName="top-4"
          />
          {selected && (
            <Marker
              hex={selected}
              sim={sim}
              orbit={orbit}
              label="Selected"
              className="rounded-full border-accent"
              labelClassName="bottom-4"
            />
          )}
        </div>
      </div>
      <div role="status">
        {lost && (
          <p className="border-t-2 border-ink p-3 font-bold">
            The browser stopped the 3D view. It comes back on its own if the
            browser allows it. The table below still works.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 border-t-2 border-ink p-3">
        {buttons.map(([key, symbol, label]) => (
          <button
            key={key}
            type="button"
            aria-label={label}
            title={label}
            onClick={actions[key]}
            className={`${buttonClass} min-w-11`}
          >
            {symbol}
          </button>
        ))}
        <button type="button" onClick={actions["0"]} className={buttonClass}>
          Reset view
        </button>
      </div>
    </>
  );
}
