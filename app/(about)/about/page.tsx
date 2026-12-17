import type { Metadata } from "next";
import { AboutMotion } from "../../_site/AboutMotion";
import { Accordion } from "../../_site/Accordion";
import { Chrome } from "../../_site/Chrome";
import { Effects } from "../../_site/Effects";
import { Footer, siteLinks } from "../../_site/Footer";
import { Marquee } from "../../_site/Marquee";
import { pageMetadata } from "../../_site/metadata";
import { Strips } from "../../_site/Strips";
import { Words } from "../../_site/Words";

export const metadata: Metadata = pageMetadata("/about", "About Mayur Joshi: how the edits are made", "Meet Mayur Joshi, a video editor of concert videos, event recaps and brand reels. How the edits are made and answers to common questions.");

const scripts = ["site-local", "mj-stretch", "mj-crowd", "mj-strips", "mj-pointer", "mj-nav", "mj-credits", "mj-topfade"];

const chapters = [
  {
    title: "Feel the crowd",
    role: "Pick the moments",
    paragraphs: [
      "Before any effects, I go through every angle and mark the moments people will remember. The first note, the drop, the front row singing every word.",
      "I open on a strong one, because a reel has about a second to stop the scroll. Then I build up to the big moment and leave it room to hit.",
      "Fast is not always better. Sometimes staying on one face in the crowd says more than ten quick cuts.",
    ],
    links: ["Talk about your show", "Share a reference", "Ask about an edit"],
  },
  {
    title: "Cut to the beat",
    role: "Rhythm and finish",
    paragraphs: [
      "The music leads. Cuts, speed changes and flashes land on the beat, so the video moves the way the night did.",
      "Stage lights are hard on a camera. I match the colour between angles, keep skin looking natural and let the lights stay loud.",
      "Then the finish: clean sound, the crowd underneath, titles you can read on a phone, and the right export for wherever it is going.",
    ],
    links: ["Plan your next reel", "Talk through the cut", "Ask for a showreel"],
  },
];

export default function AboutPage() {
  return (
    <Chrome>
      <section className="section section__grey about__intro">
        <div className="layout">
          <div className="layout__third monospace"><span>01 Behind the timeline</span></div>
          <div className="layout__second">
            <p className="lead lead__indent">
              I am Mayur Joshi. I edit concert videos, event recaps and brand reels. I have cut live shows by artists like Shreya Ghoshal, Badshah and Anuv Jain, and reels for brands like BMW, Nykaa and Crocs. The goal stays the same: make people who missed the night feel like they were there.
            </p>
          </div>
          <div className="mj-about-row monospace">
            <span><b>Scroll</b> <b>↓</b></span>
            <ul><li>Concerts</li><li>Events</li><li>Brand reels</li></ul>
          </div>
          <Marquee title="About" />
        </div>
        <Strips join="section" className="overlay__blue" />
      </section>

      <section className="section section__blue no__pt team">
        <div className="topOverlay topOverlay__section" />
        <Marquee title="Inside the edit" scrub="wipe away" />
        <div className="layout team__intro">
          <div className="layout__third" />
          <div className="layout__second">
            <p className="monospace">
              <span className="block" data-scrub="random">
                <Words text="A show runs for hours. The video gets a minute or two. So every cut has a job: pick the right moment, land it on the beat and keep the energy of the room. That is what I think about from the first clip to the last." />
              </span>
            </p>
          </div>
        </div>
        <div className="founders">
          {chapters.map((chapter, i) => (
            <div key={chapter.title} className="layout team__founder">
              <div className="layout__third monospace">{`Nº00${i + 1}`}</div>
              <div className="layout__second team__founderContent">
                <div className="team__founderHeader" data-scrub="wipe">
                  <div className="team__founderHeading">
                    <h3>{chapter.title}</h3>
                  </div>
                </div>
                <p className="monospace monospace__p team__role" data-reveal="rise">{chapter.role}</p>
                <div className="team__copy">
                  {chapter.paragraphs.map((text, n) => (
                    <p key={n} className={n ? "lead" : "lead__indent lead"} data-reveal="words"><Words text={text} /></p>
                  ))}
                </div>
                <div className="buttons team__links">
                  {chapter.links.map((label) => (
                    <a key={label} href="/lets-talk" className="button button__big hover_effect" target="_blank" rel="noopener noreferrer">
                      <span data-reveal="rise">{label}</span>
                      <span className="arrow">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Strips join="section" className="overlay__grey" />
      </section>

      <div className="faqs">
        <section className="section no__p">
          <div className="topOverlay topOverlay__section" />
          <Marquee title="A few useful answers" scrub="wipe away" />
        </section>
        <Accordion />
        <Strips join="footer" />
      </div>

      <Footer className="section__grey mj-footer" links={siteLinks("/about")} logo tagline />
      <AboutMotion />
      <Effects scripts={scripts} />
    </Chrome>
  );
}
