import { FooterWordmark } from "./logos";

export type FooterLink = { label: string; href: string; newTab?: boolean; current?: boolean; title?: string };

type Props = { links: FooterLink[]; className: string; logo?: boolean; tagline?: boolean };

export function Footer({ links, className, logo, tagline }: Props) {
  return (
    <section className={`section no__p footer ${className}`}>
      <div className="footer__wrapper">
        <div className="footer__logoStack">{logo && <FooterWordmark />}</div>
        <div className="layout no__pt">
          <div className="layout__third monospace">
            <div className="address">
              MAYUR JOSHI<br />Story. Rhythm. Detail.
              {tagline && <><br /><br />Tell me what you are making.</>}
            </div>
          </div>
          <div className="layout__second">
            <div className="buttons">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={`button button__half hover_effect${link.current ? " router-link-active" : ""}`}
                  title={link.title ?? link.label}
                  aria-current={link.current ? "page" : undefined}
                  target={link.newTab ? "_blank" : undefined}
                  rel={link.newTab ? "noopener noreferrer" : undefined}
                >
                  <span>{link.label}</span>{" "}
                  <span className="arrow">{link.href.startsWith("#") ? "↑" : "↗"}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
