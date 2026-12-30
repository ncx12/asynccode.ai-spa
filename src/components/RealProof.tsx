import { useRef, type ReactNode } from 'react';
import {
  PROOF_POLISH_ROUNDS,
  PROOF_STATS,
  PROOF_TIMELINE,
  PROOF_TOTAL_COST,
  PROOF_TOTAL_DURATION_HOURS,
  PROOF_TYPICAL_ITERATION_COST,
  PROOF_TYPICAL_ITERATION_TIME,
} from '../constants/realProof';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { PROOF_GLARE_SCROLL_PARALLAX_PX } from '../lib/parallax';
import StrokeIcon from './icons/StrokeIcon';

const PROOF_FACTS: readonly ReactNode[] = [
  <>
    Every PR went through spec → deterministic tests → cross-model review →{' '}
    <code>*.asyncode.dev</code> preview.
  </>,
  'This page\u2019s design system and layout, along with its hero, pricing, and legal pages, were all shipped as reviewed tickets.',
  'The same pipeline runs daily on production Next.js/TypeScript and Laravel/PHP repositories-not toy demos.',
];

export default function RealProof() {
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useScrollParallax(sectionRef, backdropRef, PROOF_GLARE_SCROLL_PARALLAX_PX, {
    onlyWhileVisible: true,
  });

  return (
    <section
      id="proof"
      ref={sectionRef}
      className="section-proof section-pad section-fade"
      aria-labelledby="proof-heading"
    >
      <div className="proof-backdrop" aria-hidden="true">
        <div className="proof-backdrop-motion" ref={backdropRef} />
      </div>
      <div className="container">
        <div className="proof-layout">
          <header className="section-header">
            <span className="section-eyebrow">REAL PROOF</span>
            <h2 id="proof-heading" className="section-heading">
              Asyncode built asyncode.ai in 1 day.
            </h2>
            <p className="section-lead proof-credibility">
              <em>Asyncode builds Asyncode.</em> This page is the case study: every section shipped
              through the same closed loop.
            </p>
          </header>

          <div className="proof-card">
            <p className="proof-stat-value">
              <strong className="proof-stat-number">{PROOF_STATS[0].value}</strong>{' '}
              <span className="proof-stat-label">PRs in 1 day</span>
            </p>

            <ul className="proof-facts">
              {PROOF_FACTS.map((fact, index) => (
                <li key={index} className="proof-fact">
                  <span className="proof-fact-icon" aria-hidden="true">
                    <StrokeIcon size={16}>
                      <polyline points="20 6 9 17 4 12" />
                    </StrokeIcon>
                  </span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="proof-card proof-production">
          <div className="proof-production-header">
            <span className="proof-production-eyebrow">
              PRODUCTION LOG · ALL {PROOF_TIMELINE.length} MERGED PRS
            </span>
            <ul className="proof-production-totals" aria-label="1-day build totals">
              {PROOF_STATS.slice(1).map(({ id, value, label }) => (
                <li key={id} className="proof-production-total">
                  <strong>{value}</strong> {label}
                </li>
              ))}
              <li className="proof-production-total is-cost">
                <strong>{PROOF_TOTAL_COST}</strong> raw API cost
              </li>
            </ul>
          </div>

          <ol
            className="proof-timeline"
            aria-label="All 8 merged pull requests from the 1-day build"
          >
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
                    <dd>~{entry.durationMin} min</dd>
                  </div>
                  <div className="proof-entry-metric is-cost">
                    <dt>API cost</dt>
                    <dd>{entry.costUsd}</dd>
                  </div>
                  <div className="proof-entry-metric">
                    <dt>KV-Cache</dt>
                    <dd>{entry.kvCachePct}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>

          <p className="proof-summary">
            A typical UI iteration (<code>#250</code>–<code>#254</code>) runs in{' '}
            <strong>{PROOF_TYPICAL_ITERATION_TIME}</strong> for{' '}
            <strong>{PROOF_TYPICAL_ITERATION_COST}</strong>. Building the entire site from an empty
            repo plus {PROOF_POLISH_ROUNDS} follow-up PRs-full landing copy, pricing, animations,
            and Light Mode-comes to <strong>{PROOF_TOTAL_COST}</strong> ({PROOF_TOTAL_DURATION_HOURS}{' '}
            active) in raw API tokens.*
          </p>
          <p className="proof-footnote">
            *Cost and duration normalized to current pipeline rates (Deterministic Code Test Gate +
            Tiered SpecKit), measured across our latest 23 merged <code>asyncode.ai</code> PRs at
            $0.70/subtask.
          </p>
        </div>
      </div>
    </section>
  );
}
