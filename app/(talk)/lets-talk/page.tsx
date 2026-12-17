import type { Metadata } from "next";
import { Chrome } from "../../_site/Chrome";
import { Effects } from "../../_site/Effects";
import { Footer, type FooterLink } from "../../_site/Footer";
import { Marquee } from "../../_site/Marquee";
import { pageMetadata } from "../../_site/metadata";
import { Strips } from "../../_site/Strips";
import { TalkForm } from "../../_site/TalkForm";
import { TalkStage } from "../../_site/TalkStage";

export const metadata: Metadata = pageMetadata(
  "/lets-talk",
  "Talk to Mayur Joshi",
  "Draft a video editing brief with your idea, audience, footage and delivery needs.",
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

export default function LetsTalkPage() {
  return (
    <Chrome>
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
