/** The big title that runs sideways: eight copies, so there is never a gap. `art` is drawn
    lettering shown in place of the typed title. public/assets/mj-title-strip.js centres both.
    Only the first copy is a heading for search engines and screen readers (`level`: the page's
    h1, a section's h2, or 0 for none); the others are boxes with the same look. */
export function Marquee({ title, art, fade, scrub, level = 1 }: { title: string; art?: string; fade?: boolean; scrub?: string; level?: 0 | 1 | 2 }) {
  return (
    <div className="marqueeText" data-fade={fade || undefined} data-scrub={scrub} suppressHydrationWarning>
      <div className="marqueeText__track" suppressHydrationWarning>
        {Array.from({ length: 8 }, (_, i) => {
          const Tag = i === 0 && level ? (`h${level}` as "h1" | "h2") : "div";
          return (
            <Tag key={i} className="marqueeText__title lead" aria-hidden={i > 0 || undefined} suppressHydrationWarning>
              <span className="marqueeText__symbol" aria-hidden="true" suppressHydrationWarning>●</span>
              {art
                ? <span className="marqueeText__name mj-marquee-name" aria-label={title} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: art }} />
                : <span className="marqueeText__name" suppressHydrationWarning>{title}</span>}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}
