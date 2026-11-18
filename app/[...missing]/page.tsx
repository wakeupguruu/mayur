import { notFound } from "next/navigation";

// Site pages are rewritten to /public documents before routing (next.config.mjs)
// and static assets are served from /public first, so anything that reaches
// this catch-all is a genuinely unknown URL.
export default function Missing() {
  notFound();
}
