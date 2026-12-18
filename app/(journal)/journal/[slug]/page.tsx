import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalPage } from "../../../_site/journal/JournalPage";
import { notes } from "../../../_site/journal/data";
import { pageMetadata } from "../../../_site/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => notes.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = notes.find((n) => n.slug === slug);
  return note ? pageMetadata(note.href, `${note.title} | Mayur Joshi`, note.excerpt, { image: note.photo, size: [1280, 720], type: "article", alt: note.title, keywords: note.keywords }) : {};
}

/** The same page, with this note already open. */
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = notes.findIndex((n) => n.slug === slug);
  if (index < 0) notFound();
  return <JournalPage initial={index} />;
}
