"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

// Where messages go: the number with country code, digits only.
const WHATSAPP = "919978580156";

const KINDS = ["Concert", "Event", "Brand reel", "Something else"];
// What each button that leads here puts in the form. Keys are the words on the button;
// buttons not listed (the plain "Let's talk" ones) leave the form empty.
const TOPICS: Record<string, [message: string, kind?: string]> = {
  "Talk about your show": ["I have footage from a show and want it edited.", "Concert"],
  "Plan your next reel": ["I want to plan my next reel.", "Brand reel"],
  "Share a reference": ["I have a reference I like and want something in that style. Link: "],
  "Talk through the cut": ["I have a cut I would like to talk through."],
  "Ask for a showreel": ["Could you send me your showreel?", "Something else"],
  "Discuss a project": ["I have a project I would like to discuss."],
  "Share your brief": ["Here is my brief: "],
  "Discuss your film": ["I want to discuss a film."],
  "Choose Regular edits": ["I am interested in regular edits."],
  "Choose More to make": ['I am interested in the "More to make" plan.'],
};

let topic: [string, string?] | null | undefined;
/** mj-curtain.js notes the button that was pressed. Read once, and only if it was just now. */
function readTopic() {
  if (topic !== undefined) return topic;
  topic = null;
  try {
    const note = JSON.parse(localStorage.getItem("mj-topic") ?? "null");
    localStorage.removeItem("mj-topic");
    if (note && Date.now() - note.at < 60000) topic = TOPICS[note.from] ?? null;
  } catch { /* storage not available: an empty form */ }
  return topic;
}

/** The message box grows with the text. */
function grow(box: HTMLTextAreaElement) {
  box.style.height = "auto";
  box.style.height = `${box.scrollHeight}px`;
}

function Field({ n, name, label, children }: { n: number; name: string; label: string; children: ReactNode }) {
  return (
    <div className="mj-talk__field">
      <label className="monospace" htmlFor={`talk-${name}`}><span>Nº00{n}</span>{label}</label>
      {children}
    </div>
  );
}

export function TalkForm() {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const note = readTopic();
    if (!note || !form.current) return;
    const [message, kind] = note;
    const box = form.current.querySelector("textarea")!;
    box.value = message;
    grow(box);
    const choice = kind && form.current.querySelector<HTMLInputElement>(`input[value="${kind}"]`);
    if (choice) choice.checked = true;
  }, []);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const text = [
      `Hi Mayur, I am ${data.name}.`,
      `What: ${data.kind}`,
      data.when && `When: ${data.when}`,
      `About: ${data.about}`,
      data.email && `Email: ${data.email}`,
    ].filter(Boolean).join("\n");
    open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setStatus("WhatsApp should now be open with your message. Press send there to finish.");
  }

  return (
    <form ref={form} onSubmit={send}>
      <fieldset className="mj-talk__field">
        <legend className="monospace"><span>Nº001</span>What is it?</legend>
        <div className="mj-talk__kinds">
          {KINDS.map((kind) => (
            <label key={kind}><input type="radio" name="kind" value={kind} required /><span>{kind}</span></label>
          ))}
        </div>
      </fieldset>
      <Field n={2} name="name" label="Your name">
        <input id="talk-name" name="name" autoComplete="name" placeholder="Rahul Sharma" required />
      </Field>
      <Field n={3} name="email" label="Email (optional)">
        <input id="talk-email" name="email" type="email" autoComplete="email" placeholder="rahul@example.com" />
      </Field>
      <Field n={4} name="when" label="When do you need it? (optional)">
        <input id="talk-when" name="when" autoComplete="off" placeholder="By Friday, or 20 January" />
      </Field>
      <Field n={5} name="about" label="About the video">
        <textarea id="talk-about" name="about" rows={3} required onInput={(e) => grow(e.currentTarget)}
          placeholder="For example: I shot a concert and need a 60-second reel for Instagram by Friday." />
      </Field>
      <div className="mj-talk__send">
        <button type="submit"><span>Send on WhatsApp</span><span aria-hidden="true">↗</span></button>
      </div>
      <p className="mj-talk__status monospace" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
