/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Every page is a React page under app/. These are old addresses.
  // The homepage, /journal, /work, /about, /lets-talk, /terms and /privacy.
  async redirects() {
    return Object.entries({ "/start": "/lets-talk", "/start.html": "/lets-talk", "/terms.html": "/terms", "/privacy.html": "/privacy", "/about.html": "/about", "/work.html": "/work", "/journal.html": "/journal", "/index.html": "/" })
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
