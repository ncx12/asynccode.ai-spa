import type { ReactNode } from 'react';

export interface ShowcaseCallout {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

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
    id: 'live-agent-stream',
    title: 'Live Agent Stream',
    description:
      'Watch reasoning, tool calls, and test runs in real time—or steer a running task mid-flight.',
  },
  {
    id: 'cross-model-verdict',
    title: 'Cross-Model Verdict',
    description:
      'Inspect structured review findings, severity levels, and verification status before merging.',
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
      id="showcase"
      className="section-visuals section-pad section-fade"
      aria-labelledby="showcase-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">FULL VISIBILITY</span>
          <h2 id="showcase-heading" className="section-heading">
            Every decision, diff, and cent accounted for.
          </h2>
          <p className="section-lead">
            Inspect full task telemetry, cross-model verdicts, and exact token accounting from
            initial specification to merge.
          </p>
        </header>

        <figure className="visuals-figure">
          <div className="visuals-frame">
            <img
              src="/assets/img/board.png"
              alt="Supplied asyncode.ai brand identity board displaying primary and dark-surface wordmarks, favicon scaling from 72px to 16px, mark geometry, palette swatches, and alternative mark concepts"
              loading="lazy"
              decoding="async"
              width={1600}
              height={1530}
              className="visuals-img"
            />
          </div>
          <figcaption className="visuals-caption">
            Supplied asyncode.ai brand identity board (product telemetry capabilities detailed in
            the four callouts below)
          </figcaption>
        </figure>

        <ul className="showcase-callouts" aria-label="Product telemetry capabilities">
          {SHOWCASE_CALLOUTS.map((callout) => (
            <li key={callout.id} className="showcase-callout-card">
              <h3 className="showcase-callout-title">{callout.title}</h3>
              <p className="showcase-callout-desc">{callout.description}</p>
            </li>
          ))}
        </ul>

        <p className="showcase-credibility">
          <em>Asyncode builds Asyncode.</em> Built and battle-tested daily on production
          Next.js/TypeScript and Laravel/PHP repositories—not toy demos.
        </p>
      </div>
    </section>
  );
}
