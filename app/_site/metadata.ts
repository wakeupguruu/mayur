import type { Metadata } from "next";
import { BRAND, KEYWORDS, NAME } from "./seo";

type Options = {
  /** a picture 1200 x 630, from public/img/og */
  image?: string;
  size?: [number, number];
  alt?: string;
  keywords?: string[];
  type?: "website" | "article";
  noindex?: boolean;
};

const DEFAULT_IMAGE = "/img/og/index.jpg";

/** The tags each page has: title, description and the card shown when a link is shared. */
export function pageMetadata(path: string, title: string, description: string, options: Options = {}): Metadata {
  const { image = DEFAULT_IMAGE, size = [1200, 630], alt = `${NAME} (${BRAND}), video editor: ${title}`, keywords = [], type = "website", noindex } = options;
  const images = [{ url: image, width: size[0], height: size[1], alt }];
  return {
    title: { absolute: title },
    description,
    keywords: [...keywords, ...KEYWORDS],
    authors: [{ name: NAME, url: "/" }],
    creator: NAME,
    publisher: NAME,
    category: "Video editing",
    alternates: { canonical: path },
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: { type, siteName: NAME, title, description, url: path, locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image, alt }] },
    formatDetection: { telephone: false, email: false, address: false },
  };
}
