import type { Metadata } from "next";
import { LegalPage } from "../../_site/LegalPage";
import { pageMetadata } from "../../_site/metadata";

export const metadata: Metadata = pageMetadata("/privacy", "Privacy | Mayur Joshi", "What happens to the details you type in the enquiry form, and what this website stores.", { image: "/img/og/legal.jpg" });

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" path="/privacy">
      <p className="opacity__50">About this website</p>
      <p>This website shows Mayur Joshi’s editing work and lets you send an enquiry on WhatsApp. This page explains what happens to the details you type.</p>
      <h4>01 What the form asks for</h4>
      <p>The type of video, your name and a description of the video. You can also add an email address and the date you need it by.</p>
      <h4>02 How your enquiry is sent</h4>
      <p>Pressing Send on WhatsApp puts your answers into a WhatsApp message to Mayur and opens WhatsApp. Read it, then press send there. Mayur receives it only when you do, along with your WhatsApp number. WhatsApp handles the message under its own privacy policy.</p>
      <h4>03 What this website stores</h4>
      <p>The website does not save what you type in the form. It keeps a few small settings in your browser, such as which button brought you to the form, so that it can fill in a starting message. Clearing this site’s data removes them.</p>
      <h4>04 Tracking</h4>
      <p>The website has no advertising or visitor tracking switched on. The company that hosts it may keep ordinary server records, such as your IP address and the pages requested.</p>
      <h4>05 Images, video and links</h4>
      <p>Images, fonts and videos load from this website. A link to another website, including WhatsApp, takes you to a service with its own privacy practices.</p>
      <h4>06 Questions</h4>
      <p>Do not send passwords, payment details or confidential footage through the form. To ask what Mayur holds about you, or to have it deleted, message him through the same form.</p>
    </LegalPage>
  );
}
