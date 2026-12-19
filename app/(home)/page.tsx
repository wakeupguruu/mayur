import type { Metadata } from "next";
import { Chrome } from "../_site/Chrome";
import { Effects } from "../_site/Effects";
import { Footer, siteLinks } from "../_site/Footer";
import { JsonLd } from "../_site/JsonLd";
import { stripName } from "../_site/home/art";
import { Brands } from "../_site/home/Brands";
import { HeroVideo } from "../_site/home/Hero";
import { HomeMotion } from "../_site/home/HomeMotion";
import { Marquee } from "../_site/Marquee";
import { MiniVideo } from "../_site/home/MiniVideo";
import { SelectedWork } from "../_site/home/SelectedWork";
import { pageMetadata } from "../_site/metadata";
import { entities, ref, videoObject } from "../_site/seo";
import { Strips } from "../_site/Strips";
import { films } from "../_site/work/films";
import { Words } from "../_site/Words";

const TITLE = "Mayur Joshi | Video Editor for Concerts, Events & Brand Reels";
const DESCRIPTION = "Video editor Mayur Joshi (Mayur Graphixer) cuts concert films, event aftermovies and brand reels for Shreya Ghoshal, Badshah, BMW and more. See the work.";

export const metadata: Metadata = pageMetadata("/", TITLE, DESCRIPTION, { alt: "Mayur Joshi, video editor: video that holds your attention" });

const scripts = ["site-local", "mj-crowd", "mj-strips", "mj-pointer", "mj-nav", "mj-credits", "mj-topfade"];

const intro = [
  "You have the footage. Now it needs a point of view. I help creators, brands and teams turn their recordings into videos people want to watch. A strong opening, the right moments and a pace that feels right can make all the difference.",
  "Give your footage a story.",
  "I am Mayur Joshi, a video editor focused on the story inside your footage. I work with interviews, brand films, social videos and content for YouTube. You bring the idea and the material. I bring them together in the edit.",
  "Every project starts with what you want the viewer to feel or understand. Then comes the careful work of choosing takes, shaping the sequence, building the sound and finding the right colour. Nothing goes in just to fill the timeline.",
  "From a single film to a regular flow of content, let us find an editing setup that fits.",
];

const together = [
  ["Less back and forth", "Share your footage, brief and references in one place. I will ask the questions that matter, then get into the edit. Clear updates keep you involved without filling your calendar.", "Person at a crowded desk on the phone with papers flying"],
  ["Know the cost", "We agree on the scope, deliverables and price before the edit begins. If the brief changes, we talk through what that means before adding more work.", "Vintage computer showing an itemised bill on its screen"],
  ["Keep things moving", "A clear schedule keeps the edit moving. You will know when to expect a first cut, when to share notes and what is coming in the next version.", "Person standing still as a crowd moves past"],
  ["Everything in one place", "Footage, references, review links and notes stay together. You can see the latest version and leave feedback without digging through a long message thread.", "Shelf holding a television, plants and picture frames"],
  ["Room to change", "Some months call for a single film. Others need a run of social cuts. We can plan the work around your release schedule and adjust the brief as your needs change.", "Person in an open field with pages in the air"],
];

const featured = films.filter((film) => film.featured || films.indexOf(film) < 10);

const graph = [
  ...entities(),
  {
    "@type": "WebPage", "@id": "https://mayurgraphixer.com/#webpage", url: "https://mayurgraphixer.com/", name: TITLE, description: DESCRIPTION,
    isPartOf: ref.site, about: ref.person, primaryImageOfPage: { "@type": "ImageObject", url: "https://mayurgraphixer.com/img/og/index.jpg", width: 1200, height: 630 },
  },
  {
    "@type": "ItemList", name: "Selected work by Mayur Joshi",
    itemListElement: featured.map((film, i) => ({ "@type": "ListItem", position: i + 1, item: videoObject(film, "/work") })),
  },
];

export default function HomePage() {
  return (
    <Chrome>
      <JsonLd graph={graph} />
      <div className="homeHeroIntro">
        <h1 className="home__name">Video That Holds Your Attention</h1>
        <section className="section no__p">
          <div className="banner__hero">
            <div className="banner__hero--wrapper">
              <HeroVideo />
            </div>
            <div className="mj-hero-copy">
              <div className="mj-hero-title" role="heading" aria-level={2}><span>Mayur Joshi.</span></div>
              <div className="mj-hero-subtitle"><span>{"The night ends. The vibe doesn't."}</span></div>
            </div>
            <Strips join="section" className="overlay__lightgrey" />
          </div>
        </section>
      </div>

      <section className="section section__grey no__pt homeworksSection">
        <div className="topOverlay topOverlay__section" />
        <div className="homeworks" id="homeworks">
          <h2 className="sr-only">Selected work: concert films, event aftermovies and brand reels</h2>
          <div className="layout">
            <div className="layout__third" />
            <div className="layout__second">
              <p className="opacity__50 monospace">
                <span className="block" data-scrub="random"><Words text="A good edit gives each shot a job. It makes room for the important moments and knows when to move on." /></span>
              </p>
            </div>
          </div>
          <div className="layout">
            <div className="layout__third monospace opacity__50"><span data-scrub="random"><Words text="01 Selected work" /></span></div>
            <div className="layout__second" data-scrub="read">
              <p className="lead lead__indent last"><Words text="Concerts, music videos, brand films, interviews, social cuts and videos for YouTube. Different formats, with the same care for the story. I shape the footage, sound and pacing around what your video needs to say." /></p>
            </div>
          </div>
          <div className="homeworks__showcaseHold">
            <Brands />
          </div>
          <SelectedWork />
        </div>
        <Strips join="section" className="overlay__blue" />
      </section>

      <div className="mj-intro-wrap">
        <section className="section section__lightgrey no__pt">
          <div className="topOverlay topOverlay__section" />
          <div className="intro" id="intro">
            <h2 className="sr-only">About Mayur Joshi, video editor</h2>
            <Marquee title="Mayur Graphixer" art={stripName} scrub="wipe clear" level={0} />
            <div className="layout">
              <div className="layout__third monospace"><span data-scrub="random"><Words text="02 About the edit" /></span></div>
              <div className="layout__second" data-scrub="read">
                {intro.map((text, i) => (
                  <p key={i} className={i ? "lead" : "lead lead__indent"} data-reveal="fade"><Words text={text} /></p>
                ))}
                <div className="buttons" data-reveal="rise">
                  <a href="/lets-talk" className="button button__big hover_effect"><span>{"Let's talk"}</span> <span className="arrow">↗</span></a>
                </div>
              </div>
            </div>
          </div>
        </section>
        <MiniVideo />
        <Strips join="section" className="overlay__blue" />
      </div>

      <section className="section section__blue no__pt">
        <div className="topOverlay topOverlay__section" />
        <div className="benefits">
          <h2 className="sr-only">Working together: clear scope, clear schedule, one place for everything</h2>
          <div className="benefits__title layout">
            <div className="layout__third monospace"><span className="block" data-scrub="random-long" data-reveal="rise"><Words text="03 Working together" /></span></div>
            <div className="layout__second">
              <h4 data-scrub="random"><Words text="Good footage deserves a great edit. Make every moment worth watching." /></h4>
            </div>
          </div>
          <div className="benefits__items">
            {together.map(([title, text, alt], i) => (
              <div key={title} className="benefits__items--item">
                <div className="layout">
                  <div className="layout__third monospace">{`Nº00${i + 1}`}</div>
                  <div className="layout__second">
                    <div className="benefits__items--text">
                      <p className="lead last" data-reveal="focus">{title}</p>
                      <p className="monospace monospace__p" data-reveal="rise">{text}</p>
                    </div>
                    <div className="benefits__items--image">
                      <picture><img loading="lazy" decoding="async" src={`/img/home/benefit${i + 1}.webp`} alt={alt} width={700} height={900} /></picture>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Strips join="footer" className="overlay__black" />
      </section>

      <Footer className="section__blue mj-footer" links={siteLinks("/")} logo tagline />
      <HomeMotion />
      <Effects scripts={scripts} />
    </Chrome>
  );
}
