/**
 * The site is a pre-rendered Nuxt/Vue build (from the OpenDesign "Website Clone"
 * project) living in /public. Next.js serves those documents verbatim on the
 * site's pretty URLs so the Nuxt runtime, GSAP, Lenis and Three.js keep working
 * exactly as designed. See README.md ("Why the pages are not React components").
 */
export const SITE_PAGES = {
  "/": "/index.html",
  "/journal": "/journal.html",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return {
      beforeFiles: [
        ...Object.entries(SITE_PAGES).map(([source, destination]) => ({ source, destination })),
        // Journal articles are a child route of /journal in the Nuxt router; the
        // journal document boots the app and the client router opens the article.
        { source: "/journal/:slug", destination: "/journal.html" },
      ],
    };
  },
  // /work, /about, /lets-talk, /terms and /privacy are React pages under app/; these are their old addresses.
  async redirects() {
    return Object.entries({ "/start": "/lets-talk", "/start.html": "/lets-talk", "/terms.html": "/terms", "/privacy.html": "/privacy", "/about.html": "/about", "/work.html": "/work" })
      .map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  async headers() {
    return [
      // Films, pictures and fonts: kept for a day, then shown from the saved copy while a newer
      // one is fetched in the background. Without this every visit asks the server again.
      ...["/img/:path*", "/assets/fonts/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      })),
      {
        source: "/_nuxt/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/_nuxt/:file*.wasm",
        headers: [{ key: "Content-Type", value: "application/wasm" }],
      },
    ];
  },
};

export default nextConfig;
