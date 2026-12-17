import type { ReactNode } from "react";
import { Document, siteMetadata, siteViewport } from "../_site/Document";

export const metadata = siteMetadata;
export const viewport = siteViewport;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Document bodyClass="about logo3d-small-header chrome loaded" styles={["/assets/about-base.css"]} own={["/assets/mj-about.css"]}>
      {children}
    </Document>
  );
}
