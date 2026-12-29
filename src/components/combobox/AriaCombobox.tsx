"use client";

import {
  Button,
  ComboBox,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
} from "react-aria-components";

type Props = { label: string; options: string[]; name?: string };

// The same control built on React Aria Components. Keyboard handling, focus
// and ARIA come from the library; this file only composes and styles it.
export function AriaCombobox({ label, options, name }: Props) {
  return (
    // Free text is allowed, as in the hand-built version.
    <ComboBox name={name} allowsCustomValue className="relative">
      <Label className="block text-base font-bold">{label}</Label>
      <div className="field mt-1 flex border-2 border-ink bg-surface">
        <Input className="min-w-0 flex-1 px-3 py-2 shadow-none outline-none" />
        <Button className="w-11 border-l-2 border-ink shadow-none outline-none hover:bg-tint">
          <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            className="mx-auto w-3 fill-none stroke-current stroke-2"
          >
            <path d="M1 1.5l5 5 5-5" />
          </svg>
        </Button>
      </div>
      <Popover
        offset={4}
        className="w-(--trigger-width) border-2 border-ink bg-surface"
      >
        <ListBox className="max-h-60 overflow-y-auto outline-none">
          {options.map((option) => (
            <ListBoxItem
              key={option}
              id={option}
              className="cursor-pointer px-3 py-1.5 outline-none data-[focused]:bg-ink data-[focused]:text-paper data-[hovered]:bg-tint data-[focused]:data-[hovered]:bg-ink"
            >
              {option}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
