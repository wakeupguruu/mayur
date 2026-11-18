import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

// Only React-rendered routes (e.g. the 404 page) use this layout. The six site
// pages are the original pre-rendered documents in /public, served via the
// rewrites in next.config.mjs.
export const metadata: Metadata = {
  title: "Mayur Joshi, Video editor",
  icons: { icon: "/favicon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a1a1a",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
