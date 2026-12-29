import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
} from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// Atkinson Hyperlegible was designed by the Braille Institute for readers
// with low vision.
const sans = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
});

// Real italics for <em> and <cite>; without them the browser slants the
// upright face. Separate so that pages without italics do not preload it.
const italic = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson-italic",
  subsets: ["latin"],
  style: "italic",
  preload: false,
});

const mono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
  // Only code and keys use it, and the home page has neither.
  preload: false,
});

export const metadata: Metadata = {
  title: "Ivan Esposito's Portfolio",
  description:
    "Portfolio of Ivan Esposito: React, TypeScript and accessibility work.",
};

// Matches the black band at the top of every page.
export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${italic.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
