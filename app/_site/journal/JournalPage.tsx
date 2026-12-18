import { Chrome } from "../Chrome";
import { Effects } from "../Effects";
import { Footer, siteLinks } from "../Footer";
import { JsonLd } from "../JsonLd";
import { abs, breadcrumb, entities, NAME, PUBLISHED, ref } from "../seo";
import { notes } from "./data";
import { Notes } from "./Notes";

const scripts = ["site-local", "mj-stretch", "mj-crowd", "mj-strips", "mj-pointer", "mj-nav", "mj-credits", "mj-topfade"];

/** Edit notes: one blue screen with six tiles, then the footer. */
export function JournalPage({ initial }: { initial?: number }) {
  const note = initial === undefined ? undefined : notes[initial];
  const post = (n: (typeof notes)[number]) => ({
    "@type": "BlogPosting", "@id": abs(n.href) + "#post", headline: n.title, description: n.excerpt,
    image: { "@type": "ImageObject", url: abs(n.photo), width: 1280, height: 720 },
    author: ref.person, publisher: ref.business, mainEntityOfPage: abs(n.href), url: abs(n.href),
    datePublished: PUBLISHED, dateModified: PUBLISHED, inLanguage: "en", keywords: n.keywords.join(", "),
    articleBody: n.paragraphs.join("\n\n"), isPartOf: { "@id": abs("/journal") + "#blog" },
  });
  const graph = [
    ...entities(),
    breadcrumb(["Journal", "/journal"], ...(note ? [[note.title, note.href] as [string, string]] : [])),
    { "@type": "Blog", "@id": abs("/journal") + "#blog", url: abs("/journal"), name: `Journal by ${NAME}`, publisher: ref.business, ...(note ? {} : { blogPost: notes.map((n) => ({ "@id": abs(n.href) + "#post" })) }) },
    ...(note ? [post(note)] : notes.map(post)),
  ];
  return (
    <Chrome>
      <JsonLd graph={graph} />
      <Notes initial={initial} />
      <Footer className="section__grey mj-footer" links={siteLinks("/journal")} logo tagline />
      <Effects scripts={scripts} />
    </Chrome>
  );
}
