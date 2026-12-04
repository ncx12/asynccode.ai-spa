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

interface GateOutcome {
  readonly id: 'fail' | 'pass';
  readonly verdict: 'FAIL' | 'PASS';
  readonly title: string;
  readonly description: ReactNode;
}

const TEST_GATE_CHECKS = ['typecheck', 'i18n:check', 'Vitest', 'PHPUnit', 'go test', 'pytest'] as const;

const TEST_GATE_OUTCOMES: readonly GateOutcome[] = [
  {
    id: 'fail',
    verdict: 'FAIL',
    title: 'Short-circuit',
    description:
      'A broken build goes straight back to the Developer — without burning a single Reviewer token.',
  },
  {
    id: 'pass',
    verdict: 'PASS',
    title: 'Read-Only Reviewer',
    description:
      'Proof of a passing build and tests lands in the context of an independent Reviewer from a different model family, which spends 100% of its window on logic, architecture, and regressions.',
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
            Deterministic build &amp; test checks, independent model review, bounded self-healing, and automated browser checks run on
            ephemeral per-branch environments before any pull request reaches your team.
          </p>
        </header>

        <div className="review-card review-gate-card">
          <h3 className="review-subhead">Deterministic Code Test Gate</h3>
          <p className="review-gate-desc">
            Before the costly LLM Reviewer is ever called, the orchestrator runs your
            repository&apos;s own deterministic checks in an isolated worktree.
          </p>
          <span className="review-gate-caption" aria-hidden="true">
            Runs before LLM review
          </span>
          <ul className="review-gate-checks" aria-label="Deterministic checks run before review">
            {TEST_GATE_CHECKS.map((check) => (
              <li key={check} className="review-gate-check">
                <code>{check}</code>
              </li>
            ))}
          </ul>
          <ul className="review-gate-outcomes" aria-label="Test gate outcomes">
            {TEST_GATE_OUTCOMES.map((outcome) => (
              <li key={outcome.id} className={`review-gate-outcome is-${outcome.id}`}>
                <span className="review-gate-verdict">
                  <code>{outcome.verdict}</code>
                  <StrokeIcon size={16}>
                    {outcome.id === 'fail' ? (
                      <>
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </>
                    ) : (
                      <polyline points="20 6 9 17 4 12" />
                    )}
                  </StrokeIcon>
                </span>
                <strong className="review-gate-outcome-title">{outcome.title}</strong>
                <p className="review-gate-outcome-desc">{outcome.description}</p>
              </li>
            ))}
          </ul>
        </div>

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
