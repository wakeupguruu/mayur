import type { ReactNode } from "react";
import { HeaderWordmark } from "./logos";

const links = [["Home", "/"], ["About", "/about"], ["Edit notes", "/journal"]] as const;

/* The pages are linked with plain <a>: each one is loaded as a whole document, which is what
   the shared scripts and the change-of-page animation expect. */
function Header() {
  return (
    <>
      <header>
        <div className="layout cursor_disabled">
          <div className="layout__third">
            <a href="/" className="logo" aria-label="Mayur Graphixer Home">
              <span className="line"><span className="line__inner"><HeaderWordmark /></span></span>
            </a>
          </div>
          <div className="nav layout__second">
            {links.map(([label, href]) => <a key={href} href={href} className="hover_effect"><span>{label}</span></a>)}
            <a href="/lets-talk" className="start hover_effect"><span>{"Let's talk"}</span></a>
            <span className="rec">●</span>
          </div>
        </div>
        <button className="menu" type="button" aria-controls="mobile-navigation" aria-expanded="false">Menu</button>
      </header>
      <div className="mobilenav__backdrop" />
      <div id="mobile-navigation" className="mobilenav">
        <div className="mobilenav__main">
          {links.map(([label, href]) => <a key={href} href={href}><span>{label}</span></a>)}
          <a href="/lets-talk" className="start">{"Let's talk"}</a>
        </div>
        <div className="mobilenav__social" />
      </div>
    </>
  );
}

/** Header, the screen effects and the wrapper every page sits in. */
export function Chrome({ children }: { children: ReactNode }) {
  return (
    <div id="__nuxt">
      <div>
        <Header />
        <main className="main">
          <div className="scanlines" />
          <div className="gloom" />
          <div className="vignette" />
          <div className="wrapper">
            <svg className="font__filter">
              <filter id="filter" x="-20%" y="-20%" width="140%" height="140%">
                <feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1 1" /></feComponentTransfer>
              </filter>
            </svg>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
