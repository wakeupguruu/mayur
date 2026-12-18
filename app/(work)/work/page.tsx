import type { Metadata } from "next";
import { Scripts } from "../../_site/Effects";
import { JsonLd } from "../../_site/JsonLd";
import { HeaderWordmark } from "../../_site/logos";
import { pageMetadata } from "../../_site/metadata";
import { breadcrumb, entities, ref, videoObject } from "../../_site/seo";
import { films } from "../../_site/work/films";
import { Mosaic } from "../../_site/work/Mosaic";

export const metadata: Metadata = pageMetadata("/work", "Video Editing Portfolio | Mayur Joshi", "Every film and reel edited by Mayur Joshi: concerts for Shreya Ghoshal, Badshah and Anuv Jain, event aftermovies, and brand reels for BMW, Nykaa and Crocs.", { image: "/img/og/work.jpg", alt: "Video editing portfolio of Mayur Joshi: concert films, event aftermovies and brand reels" });

const scripts = ["mj-nav", "mj-credits", "mj-topfade"];

const graph = [
  ...entities(),
  breadcrumb(["All work", "/work"]),
  {
    "@type": "CollectionPage", "@id": "https://mayurgraphixer.com/work#page", url: "https://mayurgraphixer.com/work",
    name: "Video editing portfolio of Mayur Joshi", isPartOf: ref.site, about: ref.person,
    mainEntity: {
      "@type": "ItemList", numberOfItems: films.length,
      itemListElement: films.map((film, i) => ({ "@type": "ListItem", position: i + 1, item: videoObject(film, "/work") })),
    },
  },
];

export default function WorkPage() {
  return (
    <>
      <JsonLd graph={graph} />
      <header>
        <a href="/" className="logo" aria-label="Mayur Graphixer Home"><HeaderWordmark /></a>
      </header>
      <main>
        <h1>All work<span className="sr-only">: concert films, event aftermovies and brand reels edited by Mayur Joshi</span></h1>
        <Mosaic />
      </main>
      <Scripts names={scripts} />
    </>
  );
}
