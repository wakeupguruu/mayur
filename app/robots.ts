import type { MetadataRoute } from "next";
import { SITE } from "./_site/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/_next/static/media/"] }],
    sitemap: SITE + "/sitemap.xml",
    host: SITE,
  };
}
