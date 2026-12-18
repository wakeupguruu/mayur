import type { Metadata } from "next";
import { Chrome } from "../../_site/Chrome";
import { Effects } from "../../_site/Effects";
import { Footer, type FooterLink } from "../../_site/Footer";
import { Marquee } from "../../_site/Marquee";
import { pageMetadata } from "../../_site/metadata";
import { Strips } from "../../_site/Strips";
import { JsonLd } from "../../_site/JsonLd";
import { abs, breadcrumb, entities, ref } from "../../_site/seo";
import { TalkForm } from "../../_site/TalkForm";
import { TalkStage } from "../../_site/TalkStage";

export const metadata: Metadata = pageMetadata(
  "/lets-talk",
  "Hire a Video Editor: Get a Quote | Mayur Joshi",
  "Tell Mayur Joshi about the video you need: concert, event or brand reel. Share your idea, footage and deadline and get a plan and a quote on WhatsApp.",
  { image: "/img/og/lets-talk.jpg" },
);

const scripts = ["site-local", "mj-stretch", "mj-crowd", "mj-strips", "mj-nav", "mj-credits", "mj-topfade"];

const links: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Back to top", href: "#top" },
  { label: "Service details", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

const graph = [
  ...entities(),
  breadcrumb(["Let’s talk", "/lets-talk"]),
  {
    "@type": "ContactPage", "@id": abs("/lets-talk") + "#page", url: abs("/lets-talk"), name: "Talk to Mayur Joshi about your video",
    isPartOf: ref.site, about: ref.business,
  },
];

export default function LetsTalkPage() {
  return (
    <Chrome>
      <JsonLd graph={graph} />
      <TalkStage after={<Footer className="mj-footer" links={links} />}>
        <Marquee title="Let’s talk" />
        <div className="layout mj-talk__body">
          <div className="layout__third monospace"><span>Your next video</span></div>
          <div className="layout__second">
            <p className="lead lead__indent">
              Tell me about the video you need.<br />I will come back with questions, a plan and a quote.
            </p>
            <TalkForm />
          </div>
        </div>
        <Strips />
      </TalkStage>
      <Effects scripts={scripts} />
    </Chrome>
  );
}
