/** The big title that runs sideways: eight copies, so there is never a gap. `art` is drawn
    lettering shown in place of the typed title. public/assets/mj-title-strip.js centres both. */
export function Marquee({ title, art, fade, scrub }: { title: string; art?: string; fade?: boolean; scrub?: string }) {
  return (
    <div className="marqueeText" data-fade={fade || undefined} data-scrub={scrub} suppressHydrationWarning>
      <div className="marqueeText__track" suppressHydrationWarning>
        {Array.from({ length: 8 }, (_, i) => (
          <h1 key={i} className="marqueeText__title lead" aria-hidden={i > 0 || undefined} suppressHydrationWarning>
            <span className="marqueeText__symbol" aria-hidden="true" suppressHydrationWarning>●</span>
            {art
              ? <span className="marqueeText__name mj-marquee-name" aria-label={title} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: art }} />
              : <span className="marqueeText__name" suppressHydrationWarning>{title}</span>}
          </h1>
        ))}
      </div>
    </div>
  );
}
