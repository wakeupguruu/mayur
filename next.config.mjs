/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Every page is a React page under app/. These are old addresses.
  // The homepage, /journal, /work, /about, /lets-talk, /terms and /privacy.
  async redirects() {
    const old = Object.entries({ "/start": "/lets-talk", "/start.html": "/lets-talk", "/terms.html": "/terms", "/privacy.html": "/privacy", "/about.html": "/about", "/work.html": "/work", "/journal.html": "/journal", "/index.html": "/" })
      .map(([source, destination]) => ({ source, destination, permanent: true }));
    return [
      // One address for the site: www and the plain domain would otherwise be two copies for search engines.
      { source: "/:path*", has: [{ type: "host", value: "www.mayurgraphixer.com" }], destination: "https://mayurgraphixer.com/:path*", permanent: true },
      ...old,
    ];
  },
  async headers() {
    const safe = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
    ];
    return [
      { source: "/:path*", headers: safe },
      { source: "/sitemap.xml", headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }] },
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
    ];
  },
};

export default nextConfig;
