import { useEffect, useRef, useState } from 'react';
import { PANEL_REGISTER_FREE_URL, VSCODE_MARKETPLACE_URL } from '../constants/navigation';
import {
  VSCODE_CARDS,
  VSCODE_DEMO_HREF,
  VSCODE_EYEBROW,
  VSCODE_HEADING,
  VSCODE_INSTALL_COMMAND,
  VSCODE_INSTALL_HINT,
  VSCODE_LEAD,
  VSCODE_MARKETPLACE_CTA_LABEL,
  VSCODE_PRIMARY_CTA_LABEL,
  VSCODE_SECONDARY_CTA_LABEL,
  VSCODE_SECTION_ID,
} from '../constants/vscodeWorkflow';
import { VSCODE_SPARKLE_TUNING } from '../lib/telemetryDotSparkles';
import '../styles/vscode-workflow.css';
import StrokeIcon from './icons/StrokeIcon';
import TelemetryDotField from './telemetry/TelemetryDotField';
import DualSurfaceWalkthrough from './vscode/DualSurfaceWalkthrough';
import EnvironmentsClickToPr from './vscode/EnvironmentsClickToPr';
import VsCodeCinemaShowcase from './vscode/VsCodeCinemaShowcase';

export default function VsCodeWorkflow() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copyLabel, setCopyLabel] = useState('Copy');

  useEffect(() => {
    if (copyLabel === 'Copy' || copyLabel === 'Copying…') return;

    const timer = window.setTimeout(() => setCopyLabel('Copy'), 2000);
    return () => window.clearTimeout(timer);
  }, [copyLabel]);

  async function copyInstallCommand() {
    if (!navigator.clipboard?.writeText || copyLabel === 'Copying…') return;

    setCopyLabel('Copying…');
    try {
      await navigator.clipboard.writeText(VSCODE_INSTALL_COMMAND);
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy failed');
    }
  }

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
          <div className="vscode-install-strip">
            <a
              className="vscode-marketplace-link"
              href={VSCODE_MARKETPLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {VSCODE_MARKETPLACE_CTA_LABEL}
            </a>
            <div className="vscode-install-instructions">
              <p>{VSCODE_INSTALL_HINT}</p>
              <div className="vscode-install-command-row">
                <code className="vscode-install-cmd">{VSCODE_INSTALL_COMMAND}</code>
                <button
                  type="button"
                  className="vscode-copy-btn"
                  aria-disabled={copyLabel === 'Copying…'}
                  onClick={copyInstallCommand}
                >
                  <StrokeIcon size={16}>
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                  </StrokeIcon>
                  <span aria-live="polite">{copyLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <VsCodeCinemaShowcase />

        <DualSurfaceWalkthrough />

        <EnvironmentsClickToPr />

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
