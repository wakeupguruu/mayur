import { Chrome } from "../Chrome";
import { Effects } from "../Effects";
import { Footer, siteLinks } from "../Footer";
import { Notes } from "./Notes";

const scripts = ["site-local", "mj-stretch", "mj-crowd", "mj-strips", "mj-pointer", "mj-nav", "mj-credits", "mj-topfade"];

/** Edit notes: one blue screen with six tiles, then the footer. */
export function JournalPage({ initial }: { initial?: number }) {
  return (
    <Chrome>
      <Notes initial={initial} />
      <Footer className="section__grey mj-footer" links={siteLinks("/journal")} logo tagline />
      <Effects scripts={scripts} />
    </Chrome>
  );
}
