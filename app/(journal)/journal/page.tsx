import type { Metadata } from "next";
import { JournalPage } from "../../_site/journal/JournalPage";
import { journalTitle } from "../../_site/journal/data";
import { pageMetadata } from "../../_site/metadata";

export const metadata: Metadata = pageMetadata("/journal", "Video Editing Tips & Notes | Mayur Joshi", "Short notes by Mayur Joshi on editing concerts, events and brand reels: finding the moment, cutting to the beat and making a reel people finish.", { image: "/img/og/journal.jpg" });

export default function Page() {
  return <JournalPage />;
}
