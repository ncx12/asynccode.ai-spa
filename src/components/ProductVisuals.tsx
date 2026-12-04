import type { ReactNode } from 'react';

export interface ShowcaseCallout {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

interface TelemetryMetric {
  readonly id: string;
  readonly label: ReactNode;
  readonly detail: string;
}

const TELEMETRY_METRICS: readonly TelemetryMetric[] = [
  {
    id: 'gross-net-cost',
    label: 'Gross & net cost',
    detail: 'Spend tracked before and after prompt-cache savings on every ticket.',
  },
  {
    id: 'tokens-kv-cache',
    label: 'Tokens & KV-Cache hit ratio',
    detail: 'Input, cached, and output token accounting — typically 78–94% KV-Cache hit ratio.',
  },
  {
    id: 'success-rate',
    label: 'Success rate',
    detail: 'First-pass and post-review completion outcomes across runs.',
  },
  {
    id: 'fix-review-rounds',
    label: (
      <>
        <code>fix_review_issues</code> rounds
      </>
    ),
    detail: 'Automated self-healing iterations executed before merge or escalation.',
  },
  {
    id: 'median-p95-duration',
    label: 'Median & P95 duration',
    detail: 'Typical and tail execution times across the full Spec-to-PR pipeline.',
  },
  {
    id: 'lifecycle-timeline',
    label: 'Lifecycle timeline',
    detail: 'Stage-by-stage trace of transitions, providers, and verification outcomes.',
  },
];

const TELEMETRY_SCREENSHOT_LABEL =
  'asyncode.ai telemetry dashboard showing the detailed history of AI decisions with per-step token and cost accounting';

const TELEMETRY_BREAKDOWNS: readonly string[] = [
  'per role',
  'per stage',
  'per model',
  'per agent',
];

const SHOWCASE_CALLOUTS: readonly ShowcaseCallout[] = [
  {
    id: 'lifecycle-timeline',
    title: 'Lifecycle Timeline',
    description: (
      <>
        Track every stage (<code>Specify → Design → Implement → Visual Audit → Review → Merge</code>
        ) with exact durations and providers.
      </>
    ),
  },
  {
    id: 'token-cost-ledger',
    title: 'Token & Cost Ledger',
    description:
      'Exact input, KV-cache, and output token breakdown per model, per role, and per step.',
  },
];

export default function ProductVisuals() {
  return (
    <section
      id="telemetry"
      className="section-visuals section-pad section-fade"
      aria-labelledby="telemetry-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow telemetry-eyebrow">CONTROLLED TELEMETRY</span>
          <h2 id="telemetry-heading" className="section-heading">
            Every decision, diff, and cent accounted for.
          </h2>
          <p className="section-lead">
            Inspect cost, cache efficiency, review iterations, and stage durations across every
            ticket from initial specification to merge.
          </p>
        </header>

        <figure
          className="visuals-figure"
          aria-label={TELEMETRY_SCREENSHOT_LABEL}
        >
          <div className="visuals-frame">
            <img
              src="/assets/img/telemetry-decisions.png"
              alt={TELEMETRY_SCREENSHOT_LABEL}
              width={2588}
              height={1774}
              className="visuals-img"
              loading="lazy"
              decoding="async"
            />
          </div>
        </figure>

        <ul className="telemetry-grid" aria-label="Tracked telemetry metrics">
          {TELEMETRY_METRICS.map((metric) => (
            <li key={metric.id} className="telemetry-metric">
              <h3 className="telemetry-metric-title">{metric.label}</h3>
              <p className="telemetry-metric-desc">{metric.detail}</p>
            </li>
          ))}
        </ul>

        <div className="telemetry-breakdowns">
          <span className="telemetry-breakdown-label">Breakdowns</span>
          <ul className="telemetry-breakdown-list" aria-label="Telemetry breakdown dimensions">
            {TELEMETRY_BREAKDOWNS.map((dimension) => (
              <li key={dimension} className="telemetry-breakdown-chip">
                {dimension}
              </li>
            ))}
          </ul>
        </div>

        <ul className="showcase-callouts" aria-label="Product telemetry capabilities">
          {SHOWCASE_CALLOUTS.map((callout) => (
            <li key={callout.id} className="showcase-callout-card">
              <h3 className="showcase-callout-title">{callout.title}</h3>
              <p className="showcase-callout-desc">{callout.description}</p>
            </li>
          ))}
        </ul>

        <div className="telemetry-insights">
          <article className="telemetry-checkpoints">
            <h3 className="telemetry-checkpoints-title">Config Checkpoints (Time Points)</h3>
            <p className="telemetry-checkpoints-desc">
              Before vs. After Config Checkpoints — measure exact Δ cost, P95 latency, success rate,
              and review loops after every settings change.
            </p>
          </article>

          <article className="telemetry-analyst">
            <h3 className="telemetry-analyst-title">AI Telemetry Analyst</h3>
            <p className="telemetry-analyst-desc">
              Ask plain-language questions about cost, latency, and review loops—the analyst answers
              from your own telemetry and Time Points and points to the config change that moved the
              numbers.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
