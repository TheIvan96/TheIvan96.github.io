import { basePath, comboboxPath, siteUrl } from "@/content/site";

// Frame around a live demo: a heading, the demo itself and notes below it.
// In print the demo is replaced by a screenshot (made by scripts/build-pdf.mts)
// and the address of the live page.
export function DemoFrame({
  title,
  demo,
  image,
  imageAlt,
  children,
  ...rest
}: {
  title: string;
  demo: React.ReactNode;
  image: string;
  imageAlt: string;
  children: React.ReactNode;
} & React.ComponentProps<"div">) {
  return (
    <div {...rest} className="box min-w-0 p-4">
      <h3 className="text-xl font-bold">{title}</h3>
      <div data-demo-live className="mt-3 print:hidden">
        {demo}
      </div>
      <figure className="mt-3 hidden print:block">
        {/* Plain img: print-only, and next/image needs a custom loader with static export. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${basePath}/demo-images/${image}.png`}
          alt={imageAlt}
          loading="lazy"
          className="w-full max-w-80 border-2 border-ink"
        />
        <figcaption className="mt-2 text-sm">
          Static image. The live demo is at{" "}
          {`${siteUrl}${basePath}${comboboxPath}`}
        </figcaption>
      </figure>
      <div data-demo-notes className="copy mt-4 text-base">
        {children}
      </div>
    </div>
  );
}
