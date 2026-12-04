import type { ReactNode } from 'react';
import StrokeIcon from './icons/StrokeIcon';

interface ReviewStep {
  readonly number: string;
  readonly text: ReactNode;
}

interface StreamFeaturePoint {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

type StreamRole = 'architect' | 'developer' | 'you' | 'reviewer';

interface StreamLogEntry {
  readonly id: string;
  readonly role: StreamRole;
  readonly roleLabel: string;
  readonly text: string;
}

const DETERMINISTIC_CHECKS: readonly string[] = [
  'typecheck',
  'lint',
  'unit & integration tests',
];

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

const STREAM_FEATURE_POINTS: readonly StreamFeaturePoint[] = [
  {
    id: 'realtime',
    title: 'Real-time stream',
    description: 'Reasoning, tool calls, and test runs streamed live as each agent works.',
  },
  {
    id: 'contact',
    title: 'Contact a running agent',
    description: 'Send guidance mid-flight without restarting the ticket.',
  },
  {
    id: 'checkpoints',
    title: 'Q&A checkpoints',
    description: (
      <>
        Agents pause on <code>awaiting_user_input</code> instead of guessing.
      </>
    ),
  },
];

const STREAM_LOG_ENTRIES: readonly StreamLogEntry[] = [
  {
    id: 'architect-graph',
    role: 'architect',
    roleLabel: 'Architect',
    text: 'Reading Code Graph and mapping touched modules before implementation.',
  },
  {
    id: 'developer-start',
    role: 'developer',
    roleLabel: 'Developer',
    text: 'Implementing validation update in isolated git worktree.',
  },
  {
    id: 'user-guidance',
    role: 'you',
    roleLabel: 'You',
    text: '→ Developer: reuse the existing validator',
  },
  {
    id: 'developer-apply',
    role: 'developer',
    roleLabel: 'Developer',
    text: 'Guidance applied. Reusing canonical validator and running unit tests.',
  },
  {
    id: 'reviewer-audit',
    role: 'reviewer',
    roleLabel: 'Reviewer',
    text: 'Cross-model diff audit started from an independent LLM family.',
  },
  {
    id: 'reviewer-pass',
    role: 'reviewer',
    roleLabel: 'Reviewer',
    text: 'No blocking defects found. Ready for visual audit and pull request.',
  },
];

export default function QualityGate() {
  return (
    <section
      id="quality"
      className="section-quality section-pad section-fade"
      aria-labelledby="quality-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">QUALITY GATE &amp; LIVE CONTROL</span>
          <h2 id="quality-heading" className="section-heading">
            Deterministic tests first. A second model next. You stay in control throughout.
          </h2>
          <p className="section-lead">
            Every diff passes hard tests, an independent model review, and a real-browser audit on
            its own preview—while you can watch and steer the agents live.
          </p>
        </header>

        <div className="quality-layout">
          <ol className="quality-gate">
            <li className="quality-gate-step">
              <span className="quality-gate-num" aria-hidden="true">
                01
              </span>
              <div className="review-card quality-gate-card--deterministic">
                <h3 className="quality-gate-title">Deterministic Code Test Gate</h3>
                <p className="review-verdict-desc">
                  Typecheck, linters, and unit &amp; integration tests must exit green before any
                  model reviews the diff—no LLM opinion can override a failing test.
                </p>
                <ul className="db-chips quality-gate-checks" aria-label="Deterministic gate checks">
                  {DETERMINISTIC_CHECKS.map((check) => (
                    <li key={check} className="db-chip">
                      <span className="audit-check-icon" aria-hidden="true">
                        <StrokeIcon size={16}>
                          <polyline points="20 6 9 17 4 12" />
                        </StrokeIcon>
                      </span>
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li className="quality-gate-step">
              <span className="quality-gate-num" aria-hidden="true">
                02
              </span>
              <div className="review-card review-loop-card">
                <h3 className="quality-gate-title">Cross-Model Review</h3>
                <p className="quality-gate-kicker">Self-healing review loop</p>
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
                    Structured findings, severity levels, and verification status recorded before
                    merge.
                  </p>
                </div>
              </div>
            </li>

            <li className="quality-gate-step">
              <span className="quality-gate-num" aria-hidden="true">
                03
              </span>
              <div className="review-card">
                <h3 className="quality-gate-title">Visual UI Audit &amp; Multi-DB Previews</h3>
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

                <div className="preview-envs">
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
            </li>
          </ol>

          <div className="quality-live">
            <h3 className="quality-live-title">Live Agent Stream &amp; Mid-Flight Steering</h3>
            <ul className="stream-points">
              {STREAM_FEATURE_POINTS.map((point) => (
                <li key={point.id} className="stream-point">
                  <h4 className="stream-point-title">{point.title}</h4>
                  <p className="stream-point-desc">{point.description}</p>
                </li>
              ))}
            </ul>

            <figure className="how-window stream-window">
              <div className="how-window-bar">
                <span className="how-window-dots" aria-hidden="true">
                  <span className="how-window-dot" />
                  <span className="how-window-dot" />
                  <span className="how-window-dot" />
                </span>
                <span className="how-window-title">live-agent-stream</span>
                <span className="how-window-note">Live channel</span>
              </div>

              <div className="how-window-body">
                <ol className="stream-log">
                  {STREAM_LOG_ENTRIES.map((entry) => (
                    <li key={entry.id} className="stream-log-line" data-role={entry.role}>
                      <span className="stream-role" data-role={entry.role}>
                        {entry.roleLabel}
                      </span>{' '}
                      <span className="stream-message">{entry.text}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <figcaption className="stream-caption">Illustrative stream</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
