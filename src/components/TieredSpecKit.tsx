import { SPEC_TRACKS } from '../constants/costControl';
import StrokeIcon from './icons/StrokeIcon';

interface ModeSelectionRule {
  readonly title: string;
  readonly description: string;
}

const MODE_SELECTION_RULES: readonly ModeSelectionRule[] = [
  {
    title: 'Auto classifier',
    description: 'A fast LLM classifier picks the mode from the scope of changes.',
  },
  {
    title: 'Step 0 Escape Hatch',
    description: 'The Architect can escalate a ticket to a heavier mode before coding starts.',
  },
  {
    title: 'Manual override',
    description: 'Force a mode per ticket whenever you want direct control.',
  },
];

const CODE_GRAPH_POINTS: readonly string[] = [
  'Architecture map read before coding so agents respect module boundaries up front.',
  'Reuse of canonical modules (DRY) instead of duplicating helpers or business logic.',
  'A wide blast radius routes the ticket to Full Spec and triggers a deeper audit.',
];

export default function TieredSpecKit() {
  return (
    <section
      id="speckit"
      className="section-speckit section-pad section-fade"
      aria-labelledby="speckit-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow speckit-eyebrow">TIERED SPECKIT</span>
          <h2 id="speckit-heading" className="section-heading">
            Process sized to the change—not one heavyweight ritual for every ticket.
          </h2>
          <p className="section-lead">
            Every ticket enters one of three specification modes based on the scope of change,
            keeping small fixes fast while governing multi-module work.
          </p>
        </header>

        <ul className="speckit-grid">
          {SPEC_TRACKS.map((track) => (
            <li key={track.id} className="speckit-card" data-track={track.id}>
              <div className="speckit-card-head">
                <h3 className="speckit-card-title">{track.label}</h3>
                <span className="speckit-scope">{track.fileScope}</span>
              </div>
              <p className="speckit-examples">{track.scopeExamples}</p>
              <div className="speckit-artifacts" aria-label={`${track.label} artifacts`}>
                {track.artifacts.map((artifact) => (
                  <code key={artifact} className="speckit-artifact">
                    {artifact}
                  </code>
                ))}
              </div>
              <p className="speckit-summary">{track.summary}</p>
            </li>
          ))}
        </ul>

        <div className="speckit-modes-block">
          <h3 className="speckit-subhead">How the mode is chosen</h3>
          <ul className="speckit-modes">
            {MODE_SELECTION_RULES.map((rule) => (
              <li key={rule.title} className="speckit-mode-item">
                <strong className="speckit-mode-title">{rule.title}</strong>
                <span>{rule.description}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="speckit-graph">
          <h3 className="speckit-subhead">Code Graph &amp; blast radius</h3>
          <ul className="speckit-graph-list">
            {CODE_GRAPH_POINTS.map((point) => (
              <li key={point} className="speckit-graph-item">
                <span className="speckit-graph-icon" aria-hidden="true">
                  <StrokeIcon size={16}>
                    <polyline points="20 6 9 17 4 12" />
                  </StrokeIcon>
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
