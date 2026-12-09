import { PANEL_REGISTER_FREE_URL } from '../constants/navigation';
import { VSCODE_CAPABILITIES } from '../constants/vscodeWorkflow';
import StrokeIcon from './icons/StrokeIcon';
import DualSurfaceWalkthrough from './vscode-workflow/DualSurfaceWalkthrough';

export default function VsCodeWorkflow() {
  return (
    <section
      id="vscode"
      className="section-vscode section-pad section-fade"
      aria-labelledby="vscode-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">VS CODE EXTENSION · MCP · CODE WIKI</span>
          <h2 id="vscode-heading" className="section-heading">
            Product delegates from the browser. Engineers supervise, diff, and merge straight from
            VS Code.
          </h2>
          <p className="section-lead">
            Engineers never leave the IDE. They review with zero <code>git stash</code>, get live
            file-collision protection, monitor remote and local projects together, and learn any
            codebase with Code Wiki.
          </p>
        </header>

        <DualSurfaceWalkthrough />

        <ul className="vscode-capabilities-grid">
          {VSCODE_CAPABILITIES.map((capability) => (
            <li key={capability.id} className="vscode-capability-card">
              <span className="vscode-capability-icon">
                <StrokeIcon size={20}>{capability.icon}</StrokeIcon>
              </span>
              <span className="vscode-capability-eyebrow">{capability.eyebrow}</span>
              <h3 className="vscode-capability-title">{capability.title}</h3>
              <p className="vscode-capability-desc">{capability.description}</p>
              <ul className="vscode-chips">
                {capability.chips.map((chip) => (
                  <li key={chip} className="vscode-chip">
                    {chip}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="vscode-cta-bar">
          <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
            Start free ($0)
          </a>
          <a href="#contact" className="cta-btn-secondary">
            Book a live demo
          </a>
        </div>
      </div>
    </section>
  );
}
