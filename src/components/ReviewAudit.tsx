import type { ReactNode } from 'react';
import StrokeIcon from './icons/StrokeIcon';

interface ReviewStep {
  readonly number: string;
  readonly text: ReactNode;
}

const REVIEW_LOOP_STEPS: readonly ReviewStep[] = [
  {
    number: '01',
    text: (
      <>
        Developer implements; a Reviewer from a <strong>different LLM family</strong> audits the
        diff for defects, not nitpicks.
      </>
    ),
  },
  {
    number: '02',
    text: 'The first fix runs on a fast, low-cost model.',
  },
  {
    number: '03',
    text: 'Only unresolved findings escalate to a stronger model.',
  },
  {
    number: '04',
    text: (
      <>
        After 2 failed fix loops the task pauses in <code>awaiting_user_input</code>.
      </>
    ),
  },
];

const VISUAL_AUDIT_CHECKS: readonly string[] = [
  'Layout',
  'Responsiveness',
  'Light / Dark themes',
  'Console errors',
];

const EPHEMERAL_DB_ENGINES: readonly string[] = [
  'MySQL',
  'PostgreSQL',
  'SQLite',
  'MongoDB',
];

export default function ReviewAudit() {
  return (
    <section
      id="review"
      className="section-review section-pad section-fade"
      aria-labelledby="review-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow review-eyebrow">
            CROSS-MODEL REVIEW &amp; VISUAL AUDIT
          </span>
          <h2 id="review-heading" className="section-heading">
            A second model hunts defects. A real browser checks the UI.
          </h2>
          <p className="section-lead">
            Independent model review, bounded self-healing, and automated browser checks run on
            ephemeral per-branch environments before any pull request reaches your team.
          </p>
        </header>

        <div className="review-grid">
          <div className="review-card review-loop-card">
            <h3 className="review-subhead">Self-healing review loop</h3>
            <ol className="review-loop">
              {REVIEW_LOOP_STEPS.map((step) => (
                <li key={step.number} className="review-loop-step">
                  <span className="review-step-num" aria-hidden="true">
                    {step.number}
                  </span>
                  <span className="review-step-text">{step.text}</span>
                </li>
              ))}
            </ol>

            <div className="review-verdict">
              <strong className="review-verdict-title">Cross-Model Verdict</strong>
              <p className="review-verdict-desc">
                Structured findings, severity levels, and verification status recorded before merge.
              </p>
            </div>
          </div>

          <div className="review-audit-col">
            <div className="review-card">
              <h3 className="review-subhead">Visual UI Audit</h3>
              <ul className="audit-checklist">
                {VISUAL_AUDIT_CHECKS.map((item) => (
                  <li key={item} className="audit-checklist-item">
                    <span className="audit-check-icon" aria-hidden="true">
                      <StrokeIcon size={16}>
                        <polyline points="20 6 9 17 4 12" />
                      </StrokeIcon>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="review-card preview-envs">
              <h3 className="review-subhead">Ephemeral previews</h3>
              <ul className="db-chips" aria-label="Supported ephemeral database engines">
                {EPHEMERAL_DB_ENGINES.map((engine) => (
                  <li key={engine} className="db-chip">
                    {engine}
                  </li>
                ))}
              </ul>
              <p className="preview-envs-desc">
                Every branch spins up an isolated environment with a private preview on{' '}
                <code>*.asyncode.dev</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
