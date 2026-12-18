import type { ReactNode } from "react";
import { Document, siteMetadata, siteViewport } from "../_site/Document";

export const metadata = siteMetadata;
export const viewport = siteViewport;

/* In this order, before anything is drawn: what to download first (mj-load.js), the opening
   animation (mj-intro.js), and the lettering it draws with. */
const head = (
  <>
    <script src="/assets/mj-load.js" />
    <script src="/assets/mj-intro.js" />
    <script src="/assets/mj-stretch.js" defer />
    <link rel="preload" as="image" href="/img/home/reel.webp" media="(min-aspect-ratio: 1/1)" />
    <link rel="preload" as="image" href="/img/home/reel-portrait.webp" media="(max-aspect-ratio: 1/1)" />
  </>
);

const own = ["work-mosaic", "camera-overlay", "receipt-credits", "hero-video", "mj-order"].map((name) => `/assets/${name}.css`);

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Document bodyClass="home chrome loaded" styles={["/assets/home-base.css"]} own={own} head={head} plain={false}>
      {children}
    </Document>
  );
}
