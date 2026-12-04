import { CODE_GRAPH_POINTS, MODE_SELECTION_RULES, SPEC_TRACKS } from '../../constants/costControl';
import StrokeIcon from '../icons/StrokeIcon';

export default function ModeSelectionCard() {
  return (
    <div className="cost-card cost-modes">
      <h3 className="cost-heading">How the mode is chosen</h3>
      <dl className="cost-modes-list">
        {SPEC_TRACKS.map(({ id, label, tierRange, fileScope, scopeExamples, artifacts, summary }) => (
          <div key={id} className="cost-modes-item">
            <dt className="cost-modes-title">{label} · Tiers {tierRange.join('–')}</dt>
            <dd>{fileScope}. {scopeExamples} {summary}.</dd>
            <dd className="cost-track-artifacts">
              {artifacts.map((artifact) => <code key={artifact}>{artifact}</code>)}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="cost-modes-list">
        {MODE_SELECTION_RULES.map((rule) => (
          <li key={rule.title} className="cost-modes-item">
            <strong className="cost-modes-title">{rule.title}</strong>
            <span>{rule.description}</span>
          </li>
        ))}
      </ul>

      <div className="cost-modes-graph">
        <h4 className="cost-modes-subhead">Code Graph &amp; blast radius</h4>
        <ul className="cost-graph-list">
          {CODE_GRAPH_POINTS.map((point) => (
            <li key={point} className="cost-graph-item">
              <span className="cost-graph-icon" aria-hidden="true">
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
  );
}
