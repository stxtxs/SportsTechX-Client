/* eslint-disable @next/next/no-img-element -- partner logos and photos are plain static files, as elsewhere in this report */
/**
 * GSTVCR26 · PEAKCONF partner feature. Follows PEAKCONF's own one-pager
 * (headline, event facts and stats, the three audiences with a quote each, the
 * organisations attending, the discount code) inside the same panel as the
 * GP Bullhound feature: card with a PEAKCONF violet bar (logo, event line),
 * headline and visit button; white and light grey in the light theme, dark in
 * the dark theme, report type (Bebas Neue, New Frank, CommitMono).
 * Rendered inside `.stx-report.gstvcr26-partner`, which supplies the type tokens.
 */
import type { CSSProperties } from "react";
import type { PeakFeatureContent, PeakLogo } from "./peak-feature-content";
import "./peak-feature.css";

const ACCENT = "#6750FF";

function ExternalLogo({ logo, className }: { logo: PeakLogo; className: string }) {
  const img = <img src={logo.src} alt={logo.name} loading="lazy" />;
  if (!logo.href) return <span className={className}>{img}</span>;
  return (
    <a className={className} href={logo.href} target="_blank" rel="noopener noreferrer" aria-label={`${logo.name} (opens in a new tab)`}>
      {img}
    </a>
  );
}

const Check = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" />
  </svg>
);

/** `light` follows the report's light theme (white page, grey cards, as on PEAKCONF's own page). */
export function PeakFeature({ content: P, id, light = false }: { content: PeakFeatureContent; id: string; light?: boolean }) {
  const titleId = `${id}-title`;
  const style = { "--pk-accent": ACCENT } as CSSProperties;
  return (
    <section className={`pk-feature${light ? " pk-feature--light" : ""}`} id={id} aria-labelledby={titleId} style={style}>
      <div className="pk-bar">
        <img className="pk-logo" src={P.logo} alt={P.name} />
        <p className="pk-topline"><span>{P.topline}</span><span>{P.partnerLine}</span></p>
      </div>

      <header className="pk-header">
        <div className="pk-title">
          <h2 className="pk-headline" id={titleId}>{P.headline}</h2>
          <p className="pk-sub">{P.subline}</p>
        </div>
        <a className="pk-visit" href={P.url} target="_blank" rel="noopener noreferrer">{P.visit}</a>
      </header>

      <div className="pk-hero-row">
        <figure className="pk-hero">
          <img src={P.hero.src} alt={P.hero.alt} loading="lazy" />
        </figure>
        <div className="pk-facts">
          <p className="pk-when">{P.when}<span aria-hidden="true"> • </span>{P.where}</p>
          <p className="pk-intro">{P.intro}</p>
          <dl className="pk-stats">
            {P.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p className="pk-band">{P.band}</p>

      <div className="pk-cards">
        {P.audiences.map((a) => (
          <article key={a.label} className="pk-card">
            <figure className="pk-card-img">
              <img src={a.image.src} alt={a.image.alt} loading="lazy" style={{ objectPosition: a.image.position ?? "center" }} />
            </figure>
            <div className="pk-card-body">
              <h3 className="pk-label">{a.label}</h3>
              <p className="pk-card-title">{a.title}</p>
              <p className="pk-card-text">{a.body}</p>
              <ul className="pk-points">
                {a.points.map((pt) => <li key={pt}><Check />{pt}</li>)}
              </ul>
            </div>
            <figure className="pk-quote">
              <blockquote>“{a.quote}”</blockquote>
              <figcaption><ExternalLogo logo={a.quoteBy} className="pk-quote-logo" /></figcaption>
            </figure>
          </article>
        ))}
      </div>

      <p className="pk-orgs-label"><span>{P.orgsLabel}</span></p>
      <ul className="pk-orgs">
        {P.orgs.map((o) => <li key={o.name}><ExternalLogo logo={o} className="pk-org" /></li>)}
      </ul>

      <div className="pk-cta">
        <p className="pk-cta-title">{P.cta.title}</p>
        <p className="pk-cta-sub">{P.cta.subtitle}</p>
        <div className="pk-cta-box">
          <div className="pk-code">
            <span>{P.cta.codeLabel}</span>
            <strong>{P.cta.code}</strong>
          </div>
          <a className="pk-cta-button" href={P.cta.url} target="_blank" rel="noopener noreferrer">{P.cta.button}</a>
        </div>
        <p className="pk-cta-note">{P.cta.note}</p>
        <a className="pk-cta-site" href={P.cta.url} target="_blank" rel="noopener noreferrer">{P.cta.site}</a>
      </div>
    </section>
  );
}
