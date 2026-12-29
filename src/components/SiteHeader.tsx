import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="band print:hidden">
      <div className="wrap flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
        <Link href="/" className="py-1 font-bold no-underline">
          Ivan Esposito&apos;s Portfolio
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-6">
            <li>
              <Link href="/#projects" className="inline-block py-1">
                Projects
              </Link>
            </li>
            <li>
              <Link href="/#contact" className="inline-block py-1">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
