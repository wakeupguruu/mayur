import type { ReactNode } from "react";
import { Chrome } from "./Chrome";
import { Effects } from "./Effects";
import { Footer, type FooterLink } from "./Footer";
import { Marquee } from "./Marquee";
import { Strips } from "./Strips";

const scripts = ["site-local", "mj-stretch", "mj-crowd", "mj-strips", "mj-nav", "mj-credits", "mj-topfade"];

const footer = (path: string): FooterLink[] => [
  { label: "Ask for a showreel", href: "/lets-talk", newTab: true },
  { label: "Discuss a project", href: "/lets-talk", newTab: true },
  { label: "Share your brief", href: "/lets-talk", newTab: true },
  { label: "Talk to Mayur", href: "/lets-talk", title: "Send us an email" },
  { label: "Service details", href: "/terms", current: path === "/terms" },
  { label: "Privacy", href: "/privacy", current: path === "/privacy" },
];

/** Privacy and Service details: a title, the text, the footer. */
export function LegalPage({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  return (
    <Chrome>
      <Marquee title={title} fade />
      <div className="topOverlay" />
      <div className="static__wrapper--inner">
        <div className="layout">
          <div className="layout__third opacity__50" />
          <div className="layout__second"><article>{children}</article></div>
        </div>
        <Strips />
      </div>
      <Footer className="section__grey mj-footer" links={footer(path)} logo tagline />
      <Effects scripts={scripts} />
    </Chrome>
  );
}
