import type { Metadata } from "next";
import { Scripts } from "../../_site/Effects";
import { HeaderWordmark } from "../../_site/logos";
import { pageMetadata } from "../../_site/metadata";
import { Mosaic } from "../../_site/work/Mosaic";

export const metadata: Metadata = pageMetadata("/work", "All work · Mayur Joshi", "Every film and reel edited by Mayur Joshi.");

const scripts = ["mj-nav", "mj-credits", "mj-topfade"];

export default function WorkPage() {
  return (
    <>
      <header>
        <a href="/" className="logo" aria-label="Mayur Graphixer Home"><HeaderWordmark /></a>
      </header>
      <main>
        <h1>All work</h1>
        <Mosaic />
      </main>
      <Scripts names={scripts} />
    </>
  );
}
