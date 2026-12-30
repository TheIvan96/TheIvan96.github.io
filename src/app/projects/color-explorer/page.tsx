import type { Metadata } from "next";
import { ColorExplorer } from "@/components/color-explorer/ColorExplorer";

export const metadata: Metadata = {
  title: "Color contrast explorer | Ivan Esposito",
  description:
    "Find colors that reach a WCAG contrast ratio against a base color, in a 3D view or a table.",
};

export default function ColorExplorerPage() {
  return (
    <>
      <header className="band">
        <div className="wrap pt-8 pb-10">
          <h1 className="max-w-[14ch] border-b-8 border-band-accent print:border-ink pb-6 text-[clamp(2.75rem,9vw,6.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">
            Color contrast explorer
          </h1>
          <p className="measure mt-8 text-2xl leading-snug">
            Pick a color and see which others you can read on top of it, in a
            3D view or in a table.
          </p>
        </div>
      </header>

      <div className="wrap pb-6">
        <section aria-labelledby="why-title" className="copy measure pt-10">
          <h2 id="why-title" className="text-4xl font-extrabold">
            What it is for
          </h2>
          <p>
            Light grey text on a white page is hard to read. The web
            accessibility guidelines (WCAG) measure this with a contrast ratio.
            It goes from 1:1, two identical colors, to 21:1, black on white.
            Normal text needs at least 4.5:1.
          </p>
          <p>
            Choose a base color below. The tool compares it with about 4,000
            others and shows which ones reach the ratio you need.
          </p>
        </section>

        <ColorExplorer />

        <section
          aria-labelledby="notes-title"
          className="copy measure border-t-2 border-ink py-10"
        >
          <h2 id="notes-title" className="text-4xl font-extrabold">
            How it works
          </h2>
          <p>
            The points sit in{" "}
            <a href="https://bottosson.github.io/posts/oklab/">OKLab</a>, a
            color space where distance is close to the difference people see.
            They form an even grid, without the points that sRGB screens cannot
            show. That gives the cloud its shape: it narrows to white at the
            top and black at the bottom, and is widest in between, where colors
            can be strongest.
          </p>
          <p>
            Contrast follows the{" "}
            <a href="https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio">
              WCAG 2.2 definition
            </a>
            . The ratio on screen is cut to two decimals and never rounded up,
            and pass or fail uses the full value.
          </p>
          <p>
            The simulation uses the matrices published by{" "}
            <a href="https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html">
              Machado, Oliveira and Fernandes (2009)
            </a>{" "}
            at full severity, applied in linear RGB. It is an approximation:
            color vision differs from person to person. Contrast ratios always
            use the original colors.
          </p>
          <p>
            The tool only covers colors in sRGB, and a passing ratio does not
            make text readable by itself. Size, weight and font matter too.
          </p>
        </section>
      </div>
    </>
  );
}
