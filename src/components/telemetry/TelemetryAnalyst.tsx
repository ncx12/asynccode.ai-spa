import type { ReactNode } from 'react';

interface AnalystFeature {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

export const TELEMETRY_ANALYST_FEATURES: readonly AnalystFeature[] = [
  {
    id: 'zero-hallucinations',
    title: 'Zero hallucinations',
    description: (
      <>
        Answers come only from deterministic, read-only tools over <code>exact</code> telemetry,
        respecting RBAC, with sample size <code>n</code>, median next to mean, and clickable FR
        evidence.
      </>
    ),
  },
  {
    id: 'post-checkpoint-insights',
    title: 'Post-Checkpoint Insights',
    description: 'Automatic Before vs. After summaries for the Time Points you select.',
  },
  {
    id: 'saved-threads',
    title: 'Saved Analysis Threads',
    description: 'Keep investigations as saved threads and pick them up later.',
  },
  {
    id: 'recommendation-to-fr',
    title: '1-Click Recommendation → Feature Request',
    description:
      'Turn an optimization recommendation into a ready Feature Request with one click.',
  },
];

export default function TelemetryAnalyst() {
  return (
    <article className="telemetry-analyst" aria-labelledby="telemetry-analyst-heading">
      <header className="telemetry-analyst-header">
        <span className="plan-tag">Team+</span>
        <h3 id="telemetry-analyst-heading" className="telemetry-analyst-title">
          AI Telemetry Analyst
        </h3>
        <p className="telemetry-analyst-lead">
          Understand your factory&apos;s performance in plain language (EN/PL) — ask about costs,
          P95, errors, KV-Cache, model &amp; role effectiveness, and outliers.
        </p>
      </header>

      <div className="telemetry-analyst-body">
        <div
          className="telemetry-analyst-exchange"
          role="group"
          aria-label="Example AI Telemetry Analyst exchange"
        >
          <span className="analyst-exchange-caption" aria-hidden="true">
            Example exchange
          </span>
          <p className="analyst-msg is-question">
            <span className="analyst-msg-label">You</span>
            Why did P95 grow after the last Time Point?
          </p>
          <p className="analyst-msg is-answer">
            <span className="analyst-msg-label">Analyst</span>
            Based on <code>exact</code> step telemetry (sample size <code>n</code> shown per role),
            P95 grew on the Reviewer stage; median vs. mean shows the median staying flat while the
            mean is skewed by a few outliers. Open the{' '}
            <span className="analyst-evidence">
              FR evidence <span aria-hidden="true">↗</span>
            </span> to inspect them.
          </p>
        </div>

        <ul className="telemetry-analyst-features" aria-label="AI Telemetry Analyst capabilities">
          {TELEMETRY_ANALYST_FEATURES.map((feature) => (
            <li key={feature.id} className="telemetry-analyst-feature">
              <strong className="telemetry-analyst-feature-title">{feature.title}</strong>
              <p className="telemetry-analyst-feature-desc">{feature.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
