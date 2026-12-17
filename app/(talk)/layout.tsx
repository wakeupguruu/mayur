import type { ReactNode } from "react";
import { Document, siteMetadata, siteViewport } from "../_site/Document";

export const metadata = siteMetadata;
export const viewport = siteViewport;

// The blue page: its own root layout, so that it is blue from the first frame.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Document
      bodyClass="static typeform logo3d-small-header chrome loaded"
      styles={["/_nuxt/MarqueeText.DeyW-Ysn.css"]}
      own={["/assets/mj-start.css"]}
    >
      {children}
    </Document>
  );
}
