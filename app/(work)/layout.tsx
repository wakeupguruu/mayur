import type { ReactNode } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { siteMetadata, siteViewport } from "../_site/Document";

export const metadata = siteMetadata;
export const viewport = siteViewport;

/** The order matters: the fonts come last, so they replace the ones named above them. */
const sheets = ["work-mosaic", "camera-overlay", "receipt-credits", "mj-design", "mj-nav", "work-page", "mj-fonts-cinematic"];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    // The shared scripts add classes and attributes of their own to these elements.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The change-of-page animation and Back button have to run before anything is drawn. */}
        <script src="/assets/mj-curtain.js" />
        <script src="/assets/mj-back.js" />
        <script dangerouslySetInnerHTML={{ __html: "window.SiteOwn = true" }} />
        {sheets.map((name) => <link key={name} rel="stylesheet" href={`/assets/${name}.css`} />)}
        {/* without scripts nothing would ever pull the covers off the tiles */}
        <noscript><style>{".wm__shutter{display:none!important}"}</style></noscript>
        <script src="/assets/mj-fontshare.js" defer />
      </head>
      <body suppressHydrationWarning>{children}<SpeedInsights /></body>
    </html>
  );
}
