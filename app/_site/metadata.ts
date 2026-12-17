import type { Metadata } from "next";

/** The tags each page had: title, description and the card shown when a link is shared. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Mayur Joshi", title, description, url: path, images: ["/img/og/index.jpg"] },
    twitter: { card: "summary_large_image", title, description, images: ["/img/og/index.jpg"] },
  };
}
