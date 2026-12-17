/**
 * The site is a pre-rendered Nuxt/Vue build (from the OpenDesign "Website Clone"
 * project) living in /public. Next.js serves those documents verbatim on the
 * site's pretty URLs so the Nuxt runtime, GSAP, Lenis and Three.js keep working
 * exactly as designed. See README.md ("Why the pages are not React components").
 */
export const SITE_PAGES = {
  "/": "/index.html",
  "/work": "/work.html",
  "/about": "/pxpush-about.html",
  "/journal": "/pxpush-journal.html",
  "/lets-talk": "/pxpush-start.html",
  "/start": "/pxpush-start.html", // the old address; the page changes it to /lets-talk
  "/terms": "/pxpush-terms.html",
  "/privacy": "/pxpush-privacy.html",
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
        { source: "/journal/:slug", destination: "/pxpush-journal.html" },
      ],
    };
  },
  async headers() {
    return [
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
