import type { Metadata } from "next";
import { JournalPage } from "../../_site/journal/JournalPage";
import { journalTitle } from "../../_site/journal/data";
import { pageMetadata } from "../../_site/metadata";

export const metadata: Metadata = pageMetadata("/journal", journalTitle, "Short notes by Mayur Joshi on editing concerts, events and brand reels.");

export default function Page() {
  return <JournalPage />;
}
