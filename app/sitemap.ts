import type { MetadataRoute } from "next";
import { notes } from "./_site/journal/data";
import { PUBLISHED, abs, BRAND, NAME } from "./_site/seo";
import { films } from "./_site/work/films";

const edited = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly", extra = {}) =>
    ({ url: abs(path), lastModified: edited, changeFrequency, priority, ...extra });
  return [
    page("/", 1, "weekly", { images: [abs("/img/og/index.jpg"), ...films.slice(0, 10).map((f) => abs(f.poster))] }),
    page("/work", 0.9, "weekly", {
      images: films.map((f) => abs(f.poster)),
      videos: films.map((f) => ({
        title: f.title,
        thumbnail_loc: abs(f.poster),
        description: `${f.title}: ${f.kind.toLowerCase()} video for ${f.client}, edited by ${NAME} (${BRAND}).`,
        content_loc: abs(f.full),
        duration: Math.round(f.duration),
        publication_date: PUBLISHED,
        family_friendly: "yes" as const,
      })),
    }),
    page("/about", 0.8, "monthly"),
    page("/lets-talk", 0.8, "monthly"),
    page("/journal", 0.7, "weekly", { images: notes.map((n) => abs(n.photo)) }),
    ...notes.map((n) => page(n.href, 0.6, "monthly", { images: [abs(n.photo)] })),
    page("/terms", 0.3, "yearly"),
    page("/privacy", 0.3, "yearly"),
  ];
}
