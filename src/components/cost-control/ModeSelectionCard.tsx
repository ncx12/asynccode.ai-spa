import { CODE_GRAPH_POINTS, MODE_SELECTION_RULES } from '../../constants/costControl';

export default function ModeSelectionCard() {
  return (
    <div className="cost-card cost-modes">
      <h3 className="cost-heading">How the mode is chosen</h3>
      <dl className="cost-modes-rules">
        {MODE_SELECTION_RULES.map(({ title, description }) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <h3 className="cost-heading">Code Graph &amp; blast radius</h3>
      <ul className="cost-modes-graph">
        {CODE_GRAPH_POINTS.map((point) => <li key={point}>{point}</li>)}
      </ul>
    </div>
  );
}
