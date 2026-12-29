import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Ivan Esposito" };

export default function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="band">
      <div className="wrap pt-8 pb-20">
        <h1
          id="not-found-title"
          className="border-b-8 border-band-accent print:border-ink pb-6 text-[clamp(3.25rem,13vw,10rem)] leading-[0.9] font-extrabold tracking-[-0.04em]"
        >
          Page not found
        </h1>
        <p className="measure mt-8 text-2xl leading-snug">
          Error 404. There is no page at this address. The link may be old, or
          the address may have a typo.
        </p>
        <p className="mt-8 font-bold">
          <Link href="/">Go to the home page</Link>
        </p>
      </div>
    </section>
  );
}
