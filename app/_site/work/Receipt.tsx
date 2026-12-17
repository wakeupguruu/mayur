import type { Film } from "./films";
import { clipName, timecode } from "./timecode";

/** A fixed bar pattern per clip name, so the same piece always prints the same code. */
function bars(text: string) {
  let seed = 0;
  for (const c of text) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: 34 }, (_, i) => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return <i key={i} style={{ width: 1 + ((seed >>> 16) % 3), marginRight: 1 + ((seed >>> 20) % 2) }} />;
  });
}

const Row = ({ left, right }: { left: string; right: string }) => (
  <div className="wm-rc__row"><span>{left}</span><span>{right}</span></div>
);
const Rule = () => <hr className="wm-rc__rule" />;

/** The credits of the film being watched, printed once beside the player. */
export function Receipt({ film, index }: { film: Film; index: number }) {
  const clip = clipName(index);
  const roles = film.role.split("·").map((r) => r.trim()).filter(Boolean);
  return (
    <aside className="wm-rc" aria-label="Credits">
      <div className="wm-rc__paper">
        <p className="wm-rc__head">Mayur Joshi · Edit suite</p>
        <Row left="Job" right={`No. ${String(index + 1).padStart(3, "0")}`} />
        <Rule />
        <p className="wm-rc__title">{film.title}</p>
        <Row left="Client" right={film.client} />
        <Row left="Type" right={film.kind} />
        <Rule />
        {roles.map((role) => <Row key={role} left={role} right="×1" />)}
        <Rule />
        <Row left="Runtime" right={timecode(film.duration)} />
        <Row left="Format" right={film.format === "v" ? "9:16" : film.ratio ? "4:3" : "16:9"} />
        <Rule />
        <div className="wm-rc__code" aria-hidden="true">{bars(clip)}</div>
        <p className="wm-rc__clip">{clip}</p>
        <p className="wm-rc__foot">Thank you for watching</p>
      </div>
    </aside>
  );
}
