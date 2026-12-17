import type { Metadata } from "next";
import NotFoundChrome from "./not-found-chrome";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "404, media offline | Mayur Joshi",
};

// Plain <a> tags on purpose: every site page is a full document that boots its
// own Nuxt runtime, so client-side Next navigation would not load it.
export default function NotFound() {
  return (
    <main className={styles.page}>
      <link rel="stylesheet" href="/assets/mj-nav.css" precedence="default" />
      <link rel="stylesheet" href="/assets/mj-fonts-cinematic.css" precedence="default" />
      <NotFoundChrome />
      <header className={styles.top}>
        <a href="/" className={styles.name}>Mayur Graphixer</a>
        <p className={styles.code} aria-hidden="true">TC 00:04:04:00</p>
      </header>

      <section className={styles.stage}>
        {/* The showreel plays inside the numbers (see .number). */}
        <div className={styles.screen} aria-hidden="true">
          <video className={styles.reel} autoPlay muted loop playsInline poster="/img/home/reel.webp">
            <source src="/img/home/reel-portrait.mp4" type="video/mp4" media="(max-aspect-ratio: 1/1)" />
            <source src="/img/home/reel.mp4" type="video/mp4" />
          </video>
          <div className={styles.number}>404</div>
        </div>
        <h1 className={styles.title}>This one didn&apos;t make the cut.</h1>
        <p className={styles.copy}>The page you asked for is offline, moved or never shot.</p>
        <a href="/" className={styles.back}>
          Back to home <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  );
}
