// Styled as a keycap: a heavier bottom edge reads as a physical key.
export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[3px] border border-b-2 border-ink bg-surface px-1.5 py-px font-mono text-[0.8em] whitespace-nowrap text-ink">
      {children}
    </kbd>
  );
}
