import styles from "./not-found.module.css";

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/journal", label: "Journal" },
  { href: "/start", label: "Start a project" },
];

// Plain <a> tags on purpose: every site page is a full document that boots its
// own Nuxt runtime, so client-side Next navigation would not load it.
export default function NotFound() {
  return (
    <main className={styles.page}>
      <p className={styles.label}>⬤ Error 404</p>
      <h1 className={styles.title}>Cut from the edit.</h1>
      <p className={styles.copy}>This page isn&apos;t part of the final cut. Try one of these instead.</p>
      <nav className={styles.nav} aria-label="Site pages">
        {PAGES.map((page) => (
          <a key={page.href} href={page.href} className={styles.link}>
            <span>{page.label}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </nav>
    </main>
  );
}
