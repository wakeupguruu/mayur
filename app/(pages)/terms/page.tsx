import type { Metadata } from "next";
import { LegalPage } from "../../_site/LegalPage";
import { pageMetadata } from "../../_site/metadata";

export const metadata: Metadata = pageMetadata("/terms", "Service Details & Terms | Mayur Joshi", "What to discuss before an edit, including the brief, scope, review rounds, file delivery and project agreement.", { image: "/img/og/legal.jpg" });

export default function TermsPage() {
  return (
    <LegalPage title="Service details" path="/terms">
      <p className="opacity__50">Project information</p>
      <p>A good edit starts with a clear agreement. These notes explain what to discuss with Mayur before work begins. Your confirmed quote and project agreement set the terms for your edit.</p>
      <h4>01 Your brief</h4>
      <p>Share your audience, goal, footage, target length, references and delivery date. Mention every version you need, including social cuts and captioned exports.</p>
      <h4>02 Scope and pricing</h4>
      <p>Your quote depends on the material, editing work, review rounds and deliverables you agree on.</p>
      <h4>03 Review and revisions</h4>
      <p>Agree on the number of review rounds and who will collect feedback. A new concept, extra footage or additional versions may change the quote and schedule.</p>
      <h4>04 Footage and licences</h4>
      <p>Keep a backup of your original files. Confirm that you can use any footage, music, fonts and other material supplied for the edit. Discuss any additional licences before use.</p>
      <h4>05 Delivery and handover</h4>
      <p>Confirm the export formats, resolution, aspect ratios and delivery method before the final pass. If you need the project files, include that in the scope.</p>
      <h4>06 Payment and changes</h4>
      <p>Payment dates, cancellation arrangements and any change in scope are agreed in writing before work starts. This website does not collect payments or create a booking.</p>
      <h4>07 Confidentiality and portfolio use</h4>
      <p>Discuss sensitive material before sharing it. Agree on any confidentiality requirements and whether the finished work can be shown in a portfolio.</p>
      <h4>08 Talk through the details</h4>
      <p>Use the enquiry form to outline your project and send it to Mayur on WhatsApp. He will reply with questions, a plan and a quote.</p>
    </LegalPage>
  );
}
