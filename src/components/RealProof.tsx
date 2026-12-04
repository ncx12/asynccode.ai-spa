import type { ReactNode } from 'react';
import StrokeIcon from './icons/StrokeIcon';

const PROOF_FACTS: readonly ReactNode[] = [
  <>
    Every PR went through spec → deterministic tests → cross-model review →{' '}
    <code>*.asyncode.dev</code> preview.
  </>,
  'Hero, pricing, legal pages, and this page\u2019s layout were all shipped as reviewed tickets.',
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
              <strong className="proof-stat-number">8</strong>{' '}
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
      </div>
    </section>
  );
}
