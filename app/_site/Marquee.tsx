/** The big title that runs sideways: eight copies, so there is never a gap. */
export function Marquee({ title, fade, scrub }: { title: string; fade?: boolean; scrub?: string }) {
  return (
    <div className="marqueeText" data-fade={fade || undefined} data-scrub={scrub} suppressHydrationWarning>
      <div className="marqueeText__track" suppressHydrationWarning>
        {Array.from({ length: 8 }, (_, i) => (
          <h1 key={i} className="marqueeText__title lead" aria-hidden={i > 0 || undefined} suppressHydrationWarning>
            <span className="marqueeText__symbol" aria-hidden="true" suppressHydrationWarning>●</span>
            <span className="marqueeText__name" suppressHydrationWarning>{title}</span>
          </h1>
        ))}
      </div>
    </div>
  );
}
