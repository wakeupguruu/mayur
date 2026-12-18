import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./site.css";

export const siteMetadata: Metadata = {
  metadataBase: new URL("https://mayurgraphixer.com"),
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/favicon.png", type: "image/png", sizes: "512x512" }],
    apple: "/apple-touch-icon.png",
  },
  applicationName: "Mayur Joshi",
  referrer: "origin-when-cross-origin",
};

export const siteViewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1a1a1a" };

/** Style sheets shared with the pages that are still HTML files; the order matters. */
const before = ["/assets/site-base.css", "/_nuxt/entry.CQSbLAcy.css", "/_nuxt/default.Z9wDiTTt.css"];
const after = [
  "/assets/site-local.css", "/assets/video-editor-motion.css", "/assets/mj-design.css",
  "/assets/mj-nav.css", "/assets/mj-crowd.css", "/assets/mj-pages.css",
];
const last = ["/assets/mj-fonts-cinematic.css", "/assets/mj-title-strip.css"];

type Props = {
  bodyClass: string;
  styles?: string[];
  own?: string[];
  /** scripts that have to run before anything is drawn */
  head?: ReactNode;
  /** false leaves out mj-pages.css, which is for the pages other than the homepage */
  plain?: boolean;
  children: ReactNode;
};

/** The <html> of a page. `styles` go with the built styles, `own` with the page's own. */
export function Document({ bodyClass, styles = [], own = [], head, plain = true, children }: Props) {
  const sheets = [...before, ...styles, "/_nuxt/Footer.MRJrKAf5.css", ...after.filter((href) => plain || !href.endsWith("mj-pages.css")), ...own, ...last];
  return (
    // The shared scripts add classes and attributes of their own to these elements.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The change-of-page animation and Back button have to run before anything is drawn. */}
        <script src="/assets/mj-curtain.js" />
        <script src="/assets/mj-back.js" />
        {head}
        <script dangerouslySetInnerHTML={{ __html: "window.SiteOwn = true" }} />
        {sheets.map((href) => <link key={href} rel="stylesheet" href={href} />)}
        <link rel="preload" href="/assets/fonts/Westgate-Bold.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script src="/assets/mj-fontshare.js" defer />
        <script src="/assets/mj-title-strip.js" defer />
      </head>
      <body className={bodyClass} suppressHydrationWarning>{children}<SpeedInsights /></body>
    </html>
  );
}
