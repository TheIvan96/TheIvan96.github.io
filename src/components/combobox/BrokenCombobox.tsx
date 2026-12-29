"use client";

import { useState } from "react";

// Deliberately inaccessible, for comparison in the case study. Do not reuse.
// Flaws: no programmatic label, focus outline removed, options are plain divs
// with no role, nothing is reachable or operable by keyboard, nothing is
// announced, and the list is closed with a timer.
export function BrokenCombobox({
  label,
  options,
}: {
  label: string;
  options: string[];
}) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const matches = options.filter((o) =>
    o.toLowerCase().includes(value.trim().toLowerCase()),
  );

  return (
    <div className="relative">
      <div className="text-base font-bold">{label}</div>
      <input
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="mt-1 w-full border-2 border-ink bg-surface px-3 py-2 shadow-none outline-none"
      />
      {open && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto border-2 border-ink bg-surface">
          {matches.map((option) => (
            <div
              key={option}
              onClick={() => {
                setValue(option);
                setOpen(false);
              }}
              className="cursor-pointer px-3 py-1.5 hover:bg-tint"
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
