import articles from "../../../public/assets/video-editor-articles.json";

/** The edit notes, from the same file the homepage reads. Change the words there. */
export const notes = articles.map(({ slug, title, excerpt, banner, file, paragraphs }) => ({
  slug, title, excerpt, paragraphs, href: file, photo: `/${banner}`,
}));

export const journalTitle = "Journal by Mayur Joshi";
