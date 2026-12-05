import type { ReactNode } from 'react';
import {
  PROOF_POLISH_ROUNDS,
  PROOF_STATS,
  PROOF_TIMELINE,
  PROOF_TOTAL_COST,
  PROOF_TYPICAL_ITERATION_COST,
  PROOF_TYPICAL_ITERATION_TIME,
} from '../constants/realProof';
import StrokeIcon from './icons/StrokeIcon';

const PROOF_FACTS: readonly ReactNode[] = [
  <>
    Every PR went through spec → deterministic tests → cross-model review →{' '}
    <code>*.asyncode.dev</code> preview.
  </>,
  'This page\u2019s design system and layout, along with its hero, pricing, and legal pages, were all shipped as reviewed tickets.',
  'The same pipeline runs daily on production Next.js/TypeScript and Laravel/PHP repositories—not toy demos.',
];

export default function RealProof() {
  return (
    <section
      id="proof"
      className="section-proof section-pad section-fade"
      aria-labelledby="proof-heading"
    >
      <div className="container">
        <div className="proof-layout">
          <header className="section-header">
            <span className="section-eyebrow">REAL PROOF</span>
            <h2 id="proof-heading" className="section-heading">
              Asyncode built asyncode.ai in 1 day.
            </h2>
            <p className="section-lead proof-credibility">
              <em>Asyncode builds Asyncode.</em> This page is the case study.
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
          <p>{PROOF_STATS.slice(1).map(({ value, label }) => `${value} ${label}`).join(' · ')}</p>
          <ol className="proof-timeline" aria-label="Selected pull requests">
            {PROOF_TIMELINE.map((entry) => (
              <li key={entry.pr}>
                <h3><code>{entry.pr}</code> {entry.title}</h3>
                <p>
                  {entry.subtasks} subtasks · {entry.durationMin} min · {entry.costUsd} API cost
                  {entry.kvCachePct && ` · ${entry.kvCachePct} KV-Cache`}
                </p>
              </li>
            ))}
          </ol>
          <p className="proof-summary">
            A typical UI iteration took {PROOF_TYPICAL_ITERATION_TIME} and cost{' '}
            <strong>{PROOF_TYPICAL_ITERATION_COST}</strong>. Building the site from scratch and
            completing {PROOF_POLISH_ROUNDS} rounds of UX polish cost about{' '}
            <strong>{PROOF_TOTAL_COST}</strong> in raw API tokens.
          </p>
        </div>
      </div>
    </section>
  );
}
