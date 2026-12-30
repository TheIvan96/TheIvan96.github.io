"use client";

import dynamic from "next/dynamic";
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  luminance,
  ratio,
  thresholds,
  type Threshold,
} from "@/lib/color/contrast";
import { parseHex, type Hex } from "@/lib/color/convert";
import { samples } from "@/lib/color/samples";
import { simulations, type Simulation } from "@/lib/color/simulate";
import {
  defaultView,
  maxPalette,
  parseView,
  serializeView,
  type View,
} from "@/lib/color/url";
import { ColorDetail } from "./ColorDetail";
import { ColorTable, pageSize, type Row } from "./ColorTable";
import { Palette } from "./Palette";
import { aspect } from "./view";

const viewLoading = (
  <p className="p-4" style={{ aspectRatio: aspect }}>
    Loading the 3D view. The table below has the same colors.
  </p>
);

// three.js is large: it loads only when the view is about to be on screen.
const PointCloud = dynamic(() => import("./PointCloud"), {
  ssr: false,
  loading: () => viewLoading,
});

const thresholdLabels: Record<Threshold, string> = {
  4.5: "4.5:1, normal text",
  3: "3:1, large text and UI",
  7: "7:1, AAA normal text",
};

const hue = ({ lab: [, a, b] }: Row) =>
  // Greys have no hue: list them first.
  Math.hypot(a, b) < 0.005 ? -Infinity : Math.atan2(b, a);

const sorts = {
  high: ["Highest contrast", (a: Row, b: Row) => b.ratio - a.ratio],
  low: ["Lowest contrast", (a: Row, b: Row) => a.ratio - b.ratio],
  light: ["Lightest", (a: Row, b: Row) => b.lab[0] - a.lab[0]],
  hue: ["Hue", (a: Row, b: Row) => (hue(a) === hue(b) ? 0 : hue(a) - hue(b))],
} as const;
type Sort = keyof typeof sorts;

type State = View & {
  selected: Hex | null;
  sort: Sort;
  onlyPassing: boolean;
  page: number;
  message: string;
};

type Action =
  | { type: "change"; values: Partial<State> }
  | { type: "select"; hex: Hex; page?: number }
  | { type: "toggleSaved"; hex: Hex };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "change":
      // Every other change reorders or refilters the table.
      return { ...state, page: 0, ...action.values };
    case "select":
      return {
        ...state,
        selected: action.hex,
        page: action.page ?? state.page,
      };
    case "toggleSaved": {
      const { hex } = action;
      if (state.palette.includes(hex)) {
        return {
          ...state,
          palette: state.palette.filter((c) => c !== hex),
          message: `${hex} removed.`,
        };
      }
      if (state.palette.length >= maxPalette) {
        return {
          ...state,
          message: `The palette is full. Remove a color to save ${hex}.`,
        };
      }
      return {
        ...state,
        palette: [...state.palette, hex],
        message: `${hex} saved.`,
      };
    }
  }
}

function BaseField({
  base,
  onChange,
}: {
  base: Hex;
  onChange: (hex: Hex) => void;
}) {
  // What is being typed, until it is a color.
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  return (
    <fieldset>
      <legend className="font-bold">Base color</legend>
      <div className="mt-2 flex flex-wrap items-end gap-3">
        <label className="text-base">
          Picker
          <input
            type="color"
            value={base}
            onChange={(e) => {
              setDraft(null);
              setInvalid(false);
              onChange(parseHex(e.target.value) ?? base);
            }}
            className="mt-1 block h-11 w-16 cursor-pointer border-2 border-ink bg-surface p-1"
          />
        </label>
        <label className="text-base">
          Hex value
          <input
            type="text"
            value={draft ?? base}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid ? "hex-error" : undefined}
            onChange={(e) => {
              setDraft(e.target.value);
              setInvalid(false);
              // Three digits may be the start of six, so they wait for blur.
              const hex = parseHex(e.target.value);
              if (hex && e.target.value.trim().length >= 6) onChange(hex);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            onBlur={() => {
              if (draft === null) return;
              const hex = parseHex(draft);
              if (hex) {
                onChange(hex);
                setDraft(null);
              }
              setInvalid(!hex);
            }}
            className="mt-1 block h-11 w-32 border-2 border-ink bg-surface px-3 font-mono"
          />
        </label>
      </div>
      <p id="hex-error" role="alert" className="mt-2 text-base font-bold">
        {invalid && "Not a color. Use three or six hex digits, such as #4b22c9."}
      </p>
    </fieldset>
  );
}

function RadioGroup<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="font-bold">{legend}</legend>
      <div className="mt-1">
        {options.map(([option, label]) => (
          <label key={option} className="flex items-center gap-3 py-1 text-base">
            <input
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
              className="size-5 shrink-0 accent-ink"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Explorer({ initial, live }: { initial: View; live: boolean }) {
  const [state, dispatch] = useReducer(reducer, initial, (view): State => ({
    ...view,
    selected: null,
    sort: "high",
    onlyPassing: true,
    page: 0,
    message: "",
  }));
  const { min, sim, palette, selected, sort, onlyPassing, page } = state;
  // Dragging in the color picker fires many changes: the field and the detail
  // follow at once, the table and the points catch up.
  const base = useDeferredValue(state.base);

  const viewBox = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(viewBox.current!);
    return () => observer.disconnect();
  }, []);

  const search = serializeView(state);
  const unchanged = search === serializeView(initial);
  useEffect(() => {
    // Leave the address alone until something changes. The pause keeps under
    // the limit Safari sets on history calls.
    if (!live || (unchanged && !window.location.search)) return;
    const timer = setTimeout(
      () =>
        window.history.replaceState(null, "", search + window.location.hash),
      300,
    );
    return () => clearTimeout(timer);
  }, [live, search, unchanged]);

  const all = useMemo(() => {
    const l = luminance(base);
    return samples
      .map((s): Row => ({ ...s, ratio: ratio(l, s.luminance) }))
      .sort(sorts[sort][1]);
  }, [base, sort]);
  const passing = useMemo(() => all.filter((r) => r.ratio >= min), [all, min]);
  const rows = onlyPassing ? passing : all;

  const change = (values: Partial<State>) =>
    dispatch({ type: "change", values });
  const toggleSaved = (hex: Hex) => dispatch({ type: "toggleSaved", hex });

  return (
    <>
      <div className="grid gap-x-10 gap-y-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <BaseField base={state.base} onChange={(hex) => change({ base: hex })} />
        <RadioGroup
          legend="Contrast to reach"
          name="min"
          options={thresholds.map((t) => [t, thresholdLabels[t]])}
          value={min}
          onChange={(value) => change({ min: value })}
        />
        <RadioGroup
          legend="Color vision simulation"
          name="sim"
          options={Object.entries(simulations) as [Simulation, string][]}
          value={sim}
          onChange={(value) => change({ sim: value })}
        />
      </div>

      <p role="status" className="text-2xl font-bold">
        {passing.length} of {samples.length} colors reach {min}:1 against {base}
      </p>

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="view-title" className="min-w-0">
          <div ref={viewBox} className="box">
            <h2
              id="view-title"
              className="border-b-2 border-ink px-4 py-3 text-xl font-bold"
            >
              3D view
            </h2>
            {live && near ? (
              <PointCloud
                base={base}
                min={min}
                sim={sim}
                selected={selected}
                onSelect={(hex) => {
                  const index = rows.findIndex((r) => r.hex === hex);
                  dispatch({
                    type: "select",
                    hex,
                    page: index < 0 ? undefined : Math.floor(index / pageSize),
                  });
                }}
              />
            ) : (
              viewLoading
            )}
          </div>
          <div className="copy mt-3 text-base">
            <p id="view-help">
              Drag or use the arrow keys to rotate. Zoom with plus and minus, a
              trackpad pinch, or Ctrl and the wheel. Press 0 to reset. Click a point to select it. With a keyboard or a screen
              reader, select colors in the table.
            </p>
            <h3 className="mt-6 text-xl font-bold">How to read the 3D view</h3>
            <ul>
              <li>
                Each point is a color. Three things describe it, so it takes
                three dimensions: height is how light it is, distance from the
                middle is how strong it is, and the direction around the middle
                is its hue. Greys run up the center.
              </li>
              <li>
                Large points with a black ring reach {min}:1 against your base
                color. Small dots do not.
              </li>
              <li>
                Contrast depends mostly on lightness. A dark base color works
                with the points at the top, a light one with those at the
                bottom.
              </li>
              <li>
                Turn on a color vision simulation and the cloud gets flatter.
                Colors that were far apart end up close together, so they are
                harder to tell apart.
              </li>
            </ul>
          </div>
        </section>
        <section aria-labelledby="selected-title" className="box min-w-0 p-4">
          <h2 id="selected-title" className="text-xl font-bold">
            Selected color
          </h2>
          <ColorDetail
            base={state.base}
            selected={selected}
            sim={sim}
            saved={selected !== null && palette.includes(selected)}
            onToggleSaved={toggleSaved}
          />
        </section>
      </div>

      <section
        aria-labelledby="table-title"
        className="mt-10 border-t-2 border-ink py-10"
      >
        <h2 id="table-title" className="text-4xl font-extrabold">
          Table
        </h2>
        <p className="measure mt-3">
          The same colors as the 3D view, against {base}.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
          <label className="flex items-center gap-3">
            Sort by
            <select
              value={sort}
              onChange={(e) => change({ sort: e.target.value as Sort })}
              className="h-11 border-2 border-ink bg-surface px-2"
            >
              {Object.entries(sorts).map(([key, [label]]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={onlyPassing}
              onChange={(e) => change({ onlyPassing: e.target.checked })}
              className="size-5 accent-ink"
            />
            Only colors that pass
          </label>
        </div>
        <ColorTable
          rows={rows}
          // The deferred base can leave fewer pages for a moment.
          page={Math.min(page, Math.max(0, Math.ceil(rows.length / pageSize) - 1))}
          min={min}
          sim={sim}
          selected={selected}
          onSelect={(hex) => dispatch({ type: "select", hex })}
          onPage={(value) => change({ page: value })}
        />
      </section>

      <Palette
        colors={palette}
        base={state.base}
        sim={sim}
        message={state.message}
        onToggle={toggleSaved}
      />
    </>
  );
}

const never = () => () => {};

// The static page holds the default view. In the browser the tool starts again
// from the address, which the build cannot know.
export function ColorExplorer() {
  const live = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return (
    <Explorer
      key={String(live)}
      live={live}
      initial={live ? parseView(window.location.search) : defaultView}
    />
  );
}
