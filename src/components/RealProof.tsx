import {
  PROOF_POLISH_ROUNDS,
  PROOF_STATS,
  PROOF_TIMELINE,
  PROOF_TOTAL_COST,
  PROOF_TYPICAL_ITERATION_COST,
  PROOF_TYPICAL_ITERATION_TIME,
} from '../constants/realProof';
import { PANEL_REGISTER_URL } from '../constants/navigation';

export default function RealProof() {
  return (
    <section
      id="proof"
      className="section-proof section-pad section-fade"
      aria-labelledby="proof-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow proof-eyebrow">REAL PROOF</span>
          <h2 id="proof-heading" className="section-heading">
            asyncode.ai built itself in 1 day.
          </h2>
          <p className="section-lead">
            From an empty repository to a production-ready SPA — this very website was specified,
            built, reviewed, and merged by the asyncode.ai factory.
          </p>
        </header>

        <ul className="proof-stats" aria-label="Build statistics">
          {PROOF_STATS.map((stat) => (
            <li key={stat.id} className="proof-stat">
              <strong className="proof-stat-value">{stat.value}</strong>
              <span className="proof-stat-label">{stat.label}</span>
            </li>
          ))}
        </ul>

        <ol className="proof-timeline" aria-label="Selected pull requests">
          {PROOF_TIMELINE.map((entry) => (
            <li key={entry.pr} className="proof-entry">
              <span className="proof-entry-pr">
                <code>{entry.pr}</code>
              </span>
              <h3 className="proof-entry-title">{entry.title}</h3>
              <dl className="proof-entry-metrics">
                <div className="proof-entry-metric">
                  <dt>Subtasks</dt>
                  <dd>{entry.subtasks}</dd>
                </div>
                <div className="proof-entry-metric">
                  <dt>Time</dt>
                  <dd>{entry.durationMin} min</dd>
                </div>
                <div className="proof-entry-metric is-cost">
                  <dt>API cost</dt>
                  <dd>{entry.costUsd}</dd>
                </div>
                {entry.kvCachePct ? (
                  <div className="proof-entry-metric proof-entry-kv">
                    <dt>KV-Cache</dt>
                    <dd>{entry.kvCachePct}</dd>
                  </div>
                ) : null}
              </dl>
            </li>
          ))}
        </ol>

        <p className="proof-summary">
          A typical UI iteration costs <strong>{PROOF_TYPICAL_ITERATION_COST}</strong> in{' '}
          {PROOF_TYPICAL_ITERATION_TIME}, running in the background without opening an IDE. The
          whole site from scratch plus {PROOF_POLISH_ROUNDS} rounds of UX polish ≈{' '}
          <strong>{PROOF_TOTAL_COST}</strong> in raw API tokens.
        </p>

        <div className="proof-cta">
          <a href={PANEL_REGISTER_URL} className="cta-btn">
            Start building your first PR <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
