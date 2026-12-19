import type { Film } from "./work/films";

/** Everything search engines are told about the site lives here, so the pages stay in step. */
export const SITE = "https://mayurgraphixer.com";
export const NAME = "Mayur Joshi";
export const BRAND = "Mayur Graphixer";
export const ROLE = "Video editor";
/** When the films were put on this site. Google wants a time and a time zone here, not just a date. */
export const PUBLISHED = "2026-11-18T12:00:00+05:30";
export const INSTAGRAM = "https://www.instagram.com/mayur_graphixer/";
export const INDEXNOW_KEY = "ef05fc3e1a5ce1cfba9fcdb2d3dfd68b";
export const WHATSAPP_URL = "https://wa.me/919978580156";

export const abs = (path: string) => (/^https?:/.test(path) ? path : SITE + (path.startsWith("/") ? "" : "/") + path);

export const KEYWORDS = [
  "video editor", "concert video editor", "event aftermovie editor", "brand reel editor",
  "reel editing", "social media video editing", "live show video editing", "Mayur Joshi", "Mayur Graphixer",
  "freelance video editor", "short form video editor", "music video editing", "highlight reel editor",
];

const ID = { site: SITE + "/#website", person: SITE + "/#mayur", business: SITE + "/#business" };

/** Who runs the site; the other pages point back to these. */
export const entities = () => [
  {
    "@type": "WebSite", "@id": ID.site, url: SITE + "/", name: NAME, alternateName: [BRAND, "Mayur Joshi Video Editor"],
    inLanguage: "en", publisher: { "@id": ID.person },
  },
  {
    "@type": "Person", "@id": ID.person, name: NAME, alternateName: BRAND, url: SITE + "/", jobTitle: ROLE,
    image: abs("/img/og/index.jpg"),
    description: "Video editor of concert films, event aftermovies, brand reels and social videos.",
    sameAs: [INSTAGRAM],
    knowsAbout: ["Video editing", "Concert video editing", "Event aftermovies", "Brand reels", "Social media video", "Colour grading", "Sound design", "Cutting to music"],
  },
  {
    "@type": "ProfessionalService", "@id": ID.business, name: BRAND, url: SITE + "/", image: abs("/img/og/index.jpg"),
    sameAs: [INSTAGRAM],
    logo: abs("/favicon.png"), description: "Video editing for concerts, events, brands and creators: picking the moments, cutting to the beat, sound and colour.",
    founder: { "@id": ID.person }, provider: { "@id": ID.person },
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: abs("/lets-talk"), availableLanguage: ["English", "Hindi"] },
    hasOfferCatalog: {
      "@type": "OfferCatalog", name: "Video editing services",
      itemListElement: ["Concert and live show video editing", "Event recaps and aftermovies", "Brand reels and social videos", "Interviews, brand films and YouTube content"]
        .map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, provider: { "@id": ID.person } } })),
    },
  },
];

export const ref = { person: { "@id": ID.person }, site: { "@id": ID.site }, business: { "@id": ID.business } };

export const breadcrumb = (...trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

const iso = (seconds: number) => {
  const s = Math.round(seconds);
  return `PT${s >= 3600 ? Math.floor(s / 3600) + "H" : ""}${Math.floor((s % 3600) / 60)}M${s % 60}S`;
};

export const videoObject = (film: Film, page: string) => ({
  "@type": "VideoObject",
  name: film.title,
  description: `${film.title}: ${film.kind.toLowerCase()} video for ${film.client}, edited by ${NAME} (${BRAND}).`,
  thumbnailUrl: abs(film.poster),
  contentUrl: abs(film.full),
  uploadDate: PUBLISHED,
  duration: iso(film.duration),
  isFamilyFriendly: true,
  inLanguage: "en",
  width: film.format === "v" ? 1080 : 1920,
  height: film.format === "v" ? 1920 : 1080,
  creator: ref.person,
  editor: ref.person,
  publisher: ref.business,
  mainEntityOfPage: abs(page),
});
