import { useRef } from 'react';
import { PANEL_REGISTER_FREE_URL } from '../constants/navigation';
import {
  VSCODE_CARDS,
  VSCODE_DEMO_HREF,
  VSCODE_EYEBROW,
  VSCODE_HEADING,
  VSCODE_LEAD,
  VSCODE_PRIMARY_CTA_LABEL,
  VSCODE_SECONDARY_CTA_LABEL,
  VSCODE_SECTION_ID,
} from '../constants/vscodeWorkflow';
import { VSCODE_SPARKLE_TUNING } from '../lib/telemetryDotSparkles';
import '../styles/vscode-workflow.css';
import StrokeIcon from './icons/StrokeIcon';
import TelemetryDotField from './telemetry/TelemetryDotField';
import DualSurfaceWalkthrough from './vscode/DualSurfaceWalkthrough';
import VsCodeCinemaShowcase from './vscode/VsCodeCinemaShowcase';

export default function VsCodeWorkflow() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id={VSCODE_SECTION_ID}
      className="section-vscode section-pad section-fade"
      aria-labelledby="vscode-heading"
    >
      <TelemetryDotField
        areaRef={sectionRef}
        tuning={VSCODE_SPARKLE_TUNING}
        className="vscode-dot-field"
      />
      <div className="container">
        <header className="vscode-header">
          <p className="vscode-eyebrow">{VSCODE_EYEBROW}</p>
          <h2 id="vscode-heading" className="vscode-heading">
            {VSCODE_HEADING}
          </h2>
          <p className="vscode-lead">{VSCODE_LEAD}</p>
        </header>

        <VsCodeCinemaShowcase />

        <DualSurfaceWalkthrough />

        <ul className="vscode-cards" aria-label="VS Code extension capabilities">
          {VSCODE_CARDS.map((card) => (
            <li key={card.id} className="vscode-card-item">
              <article
                className={card.featured ? 'vscode-cap-card vscode-cap-card--featured' : 'vscode-cap-card'}
                data-card={card.id}
                data-featured={card.featured ? 'true' : undefined}
              >
                <div className="vscode-card-head">
                  <span className="vscode-card-icon">
                    <StrokeIcon size={20}>{card.icon}</StrokeIcon>
                  </span>
                  {card.featured && card.featuredBadge && (
                    <span className="vscode-card-badge">{card.featuredBadge}</span>
                  )}
                </div>
                <p className="vscode-card-eyebrow">{card.eyebrow}</p>
                <h3 className="vscode-card-title">{card.title}</h3>
                <p className="vscode-card-description">{card.description}</p>
                {card.chips.length > 0 ? (
                  <ul className="assistant-mode-chips vscode-card-chips" aria-label={`${card.title} highlights`}>
                    {card.chips.map((chip) => (
                      <li key={chip} className="assistant-mode-chip">
                        {chip}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            </li>
          ))}
        </ul>

        <div className="vscode-cta-bar">
          <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
            {VSCODE_PRIMARY_CTA_LABEL}
          </a>
          <a href={VSCODE_DEMO_HREF} className="cta-btn-secondary">
            {VSCODE_SECONDARY_CTA_LABEL}
          </a>
        </div>
      </div>
    </section>
  );
}
