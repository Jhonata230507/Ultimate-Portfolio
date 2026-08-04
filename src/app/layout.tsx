import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";

import { Header } from "@/components/header";
import { Preloader } from "@/components/preloader";
import { SmoothScroll } from "@/components/smooth-scroll";
import { site } from "@/lib/site";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${site.name} — ${site.role}`,
  description:
    "Portfolio of Jhonatan Cárdenas: design systems, product interfaces and production front-ends.",
  openGraph: {
    title: `${site.name} — ${site.role}`,
    description:
      "Design systems, product interfaces and production front-ends.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050508",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/* Browser extensions commonly stamp classes and attributes onto <body>
          before React hydrates — dark-mode and screen-dimming ones especially.
          The markup we render matches; the DOM is edited underneath it. This
          only silences mismatches on the element itself, not its subtree, so
          real hydration bugs inside the app still surface.

          It has to be repeated here: `suppressHydrationWarning` applies to a
          single element and does not inherit from <html>. */}
      <body className="min-h-full" suppressHydrationWarning>
        <SmoothScroll>
          {/* Inside the scroll provider, because it has to stop Lenis while
              it's up — the hero is driven by scroll position, so a page that
              can be scrolled behind a loading screen arrives half-played. */}
          <Preloader />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-full focus:bg-neon-cyan focus:px-4 focus:py-2 focus:text-ink-900"
          >
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
