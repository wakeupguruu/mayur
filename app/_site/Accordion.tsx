"use client";

import { useState } from "react";
import { faqs } from "./faqs";

const number = (i: number) => `Nº${String(i + 1).padStart(3, "0")}`;

/** The questions, by subject. One answer on the page is open at a time. */
export function Accordion() {
  const [open, setOpen] = useState("");

  return faqs.map((group, g) => (
    <section key={group.label} className="section no__p">
      <div className="topOverlay topOverlay__section" />
      <div className="layout">
        <div className="layout__third" />
        <div className="layout__second"><p className="monospace" data-reveal="rise">{group.label}</p></div>
      </div>
      <ol className="accordion">
        {group.items.map(([question, answer], i) => {
          const id = `faq-${g}-${i}`;
          const shown = open === id;
          const toggle = () => setOpen(shown ? "" : id);
          return (
            <li key={question} className={`faqs__list${shown ? " selected" : ""}`} onClick={toggle}>
              <div className="layout">
                <div className="layout__third monospace opacity__50">{number(i)}</div>
                <div className="layout__second">
                  <a
                    role="button"
                    tabIndex={0}
                    aria-expanded={shown}
                    aria-controls={id}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      toggle();
                    }}
                  >
                    <p className="faqs__q" data-reveal="rise">{question}</p>
                  </a>
                  <span className="more" aria-hidden="true">{shown ? "–" : "+"}</span>
                  {/* the height of the answer itself, so it can slide open */}
                  <div className="accordion__content" id={id} ref={(node) => { if (node) node.style.height = shown ? `${node.scrollHeight}px` : "0px"; }}>
                    <p className="faqs__a monospace monospace__p">{answer}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  ));
}
