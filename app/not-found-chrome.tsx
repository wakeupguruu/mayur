"use client";

import { useEffect } from "react";

// The 404 screen is the only page React draws, so it borrows the site's menu, credits and
// page-change screen from the same scripts the other pages load. Order matters.
const SCRIPTS: [string, Record<string, string>?][] = [
  ["mj-back"],
  ["mj-curtain", { arrive: "" }], // always plays its "arriving" half here
  ["mj-nav", { mode: "button" }],
  ["mj-404"],
  ["mj-credits"],
];

export default function NotFoundChrome() {
  useEffect(() => {
    for (const [name, data] of SCRIPTS) {
      if (document.querySelector(`script[src="/assets/${name}.js"]`)) continue;
      const script = document.createElement("script");
      script.src = `/assets/${name}.js`;
      script.async = false;
      Object.assign(script.dataset, data);
      document.body.appendChild(script);
    }
  }, []);
  return null;
}
