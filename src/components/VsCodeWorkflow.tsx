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
import '../styles/vscode-workflow.css';
import StrokeIcon from './icons/StrokeIcon';
import DualSurfaceWalkthrough from './vscode/DualSurfaceWalkthrough';

export default function VsCodeWorkflow() {
  return (
    <section
      id={VSCODE_SECTION_ID}
      className="section-vscode vscode-section section-pad section-fade"
      aria-labelledby="vscode-heading"
    >
      <div className="container">
        <header className="vscode-header">
          <p className="vscode-eyebrow">{VSCODE_EYEBROW}</p>
          <h2 id="vscode-heading" className="vscode-heading">
            {VSCODE_HEADING}
          </h2>
          <p className="vscode-lead">{VSCODE_LEAD}</p>
        </header>

        <DualSurfaceWalkthrough />

        <ul className="vscode-cards" aria-label="VS Code extension capabilities">
          {VSCODE_CARDS.map((card) => (
            <li key={card.id} className="vscode-card" data-card={card.id}>
              <span className="vscode-card-icon">
                <StrokeIcon size={20}>{card.icon}</StrokeIcon>
              </span>
              <h3 className="vscode-card-title">{card.title}</h3>
              <p className="vscode-card-subtitle">{card.subtitle}</p>
              <p className="vscode-card-description">{card.description}</p>
            </li>
          ))}
        </ul>

        <div className="vscode-cta">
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
