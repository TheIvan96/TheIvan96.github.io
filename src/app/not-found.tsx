import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Page not found | Ivan Esposito" };

export default function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="band">
      <div className="wrap pt-8 pb-20">
        <PageTitle id="not-found-title">Page not found</PageTitle>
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
