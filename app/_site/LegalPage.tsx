import type { ReactNode } from "react";
import { Chrome } from "./Chrome";
import { Effects } from "./Effects";
import { Footer, siteLinks } from "./Footer";
import { JsonLd } from "./JsonLd";
import { Marquee } from "./Marquee";
import { abs, breadcrumb, entities, ref } from "./seo";
import { Strips } from "./Strips";

const scripts = ["site-local", "mj-stretch", "mj-crowd", "mj-strips", "mj-nav", "mj-credits", "mj-topfade"];

/** Privacy and Service details: a title, the text, the footer. */
export function LegalPage({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  const graph = [...entities(), breadcrumb([title, path]), { "@type": "WebPage", "@id": abs(path) + "#page", url: abs(path), name: title, isPartOf: ref.site, about: ref.person }];
  return (
    <Chrome>
      <JsonLd graph={graph} />
      <Marquee title={title} fade />
      <div className="topOverlay" />
      <div className="static__wrapper--inner">
        <div className="layout">
          <div className="layout__third opacity__50" />
          <div className="layout__second"><article>{children}</article></div>
        </div>
        <Strips />
      </div>
      <Footer className="section__grey mj-footer" links={siteLinks(path)} logo tagline />
      <Effects scripts={scripts} />
    </Chrome>
  );
}
