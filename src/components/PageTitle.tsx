// The oversized title at the top of the home and 404 pages.
export function PageTitle({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <h1
      id={id}
      className="border-b-8 border-band-accent print:border-ink pb-6 text-[clamp(3.25rem,13vw,10rem)] leading-[0.9] font-extrabold tracking-[-0.04em]"
    >
      {children}
    </h1>
  );
}
