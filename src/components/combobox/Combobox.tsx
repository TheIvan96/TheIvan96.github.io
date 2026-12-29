"use client";

import { useEffect, useId, useRef, useState } from "react";

const NO_RESULTS = "No results";

type Props = { label: string; options: string[]; name?: string };

// Editable combobox with list autocomplete, after the WAI-ARIA APG pattern:
// https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
export function Combobox({ label, options, name }: Props) {
  const id = useId();
  const listId = `${id}-list`;
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const query = value.trim().toLowerCase();
  const matches = options.filter((o) => o.toLowerCase().includes(query));
  // `open` is what the person asked for, `expanded` is what is on screen: a
  // listbox must contain options, so with no matches it is not shown.
  const expanded = open && matches.length > 0;

  const countMessage = `${matches.length} ${matches.length === 1 ? "result" : "results"} available`;
  const message = !open ? "" : matches.length === 0 ? NO_RESULTS : countMessage;
  // VoiceOver with Chrome did not speak "No results" from a polite region,
  // with or without a pause: its own "collapsed" announcement won. The region
  // is assertive, and the pause keeps it from cutting off every typed key.
  // "No results" waits longer: when the list collapses VoiceOver also reads
  // the typed text back, and that cut the message short.
  const [announced, setAnnounced] = useState("");
  const addNbsp = useRef(false);
  useEffect(() => {
    const pause = message === NO_RESULTS ? 1500 : 500;
    const timer = setTimeout(() => {
      // VoiceOver stayed silent when a message matched the one it spoke last,
      // even with the region emptied in between. A trailing no-break space on
      // every other message makes two in a row differ.
      // Only a spoken message flips it: closing the list in between must not
      // bring the next message back to the same string.
      if (message) addNbsp.current = !addNbsp.current;
      setAnnounced(message && addNbsp.current ? `${message}\u00a0` : message);
    }, pause);
    return () => {
      clearTimeout(timer);
      // Emptied on every change. A screen reader speaks only when the text
      // changes, so the same message twice in a row would be silent.
      setAnnounced("");
    };
  }, [message]);

  useEffect(() => {
    if (active >= 0) {
      listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
    }
  }, [active]);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function select(option: string) {
    setValue(option);
    close();
  }

  // #region keyboard
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const last = matches.length - 1;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (last < 0) return;
        const down = e.key === "ArrowDown";
        setOpen(true);
        // Alt+ArrowDown opens the list without moving to an option.
        if (!expanded && e.altKey) return;
        if (!expanded || active === -1) setActive(down ? 0 : last);
        else if (down) setActive(active === last ? 0 : active + 1);
        else setActive(active === 0 ? last : active - 1);
        return;
      }
      case "Enter": {
        // With no active option Enter keeps its default, so forms still submit.
        const option = matches[active];
        if (expanded && option) {
          e.preventDefault();
          select(option);
        }
        return;
      }
      case "Escape":
        // First Escape closes the list, a second one clears the field.
        if (open) close();
        else setValue("");
        return;
      // Home, End, ArrowLeft and ArrowRight are not handled: they keep the
      // behaviour they have in any text field.
    }
  }
  // #endregion

  return (
    <div className="relative">
      <label htmlFor={id} className="block text-base font-bold">
        {label}
      </label>
      <div className="field mt-1 flex border-2 border-ink bg-surface">
        {/* #region markup */}
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={
            expanded && active >= 0 ? `${id}-option-${active}` : undefined
          }
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
          onClick={() => setOpen(true)}
          onBlur={close}
          className="min-w-0 flex-1 px-3 py-2 shadow-none outline-none"
        />
        {/* #endregion */}
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Show ${label} options`}
          aria-expanded={expanded}
          aria-controls={listId}
          // Keep focus in the input when the button is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            inputRef.current?.focus();
            if (open) close();
            else setOpen(true);
          }}
          className="w-11 border-l-2 border-ink hover:bg-tint"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            className="mx-auto w-3 fill-none stroke-current stroke-2"
          >
            <path d="M1 1.5l5 5 5-5" />
          </svg>
        </button>
      </div>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={!expanded}
        className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto border-2 border-ink bg-surface"
      >
        {matches.map((option, i) => (
          <li
            key={option}
            id={`${id}-option-${i}`}
            role="option"
            aria-selected={i === active}
            // Keep focus in the input so the blur handler does not close the list first.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => select(option)}
            className={`cursor-pointer px-3 py-1.5 ${
              i === active ? "bg-ink text-paper" : "hover:bg-tint"
            }`}
          >
            {option}
          </li>
        ))}
      </ul>
      {/* #region status */}
      {open && matches.length === 0 && (
        <p className="mt-1 text-base">{NO_RESULTS}</p>
      )}
      <p role="status" aria-live="assertive" className="sr-only">
        {announced}
      </p>
      {/* #endregion */}
    </div>
  );
}
