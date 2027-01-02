import { useRef, type ReactNode } from 'react';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { QUALITY_GLARE_SCROLL_PARALLAX_PX } from '../lib/parallax';
import StrokeIcon from './icons/StrokeIcon';
import CodeHealthPanel from './quality/CodeHealthPanel';

interface ReviewStep {
  readonly number: string;
  readonly text: ReactNode;
}

interface StreamFeaturePoint {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

const DETERMINISTIC_CHECKS: readonly string[] = [
  'typecheck',
  'lint',
  'unit & integration tests',
  'SAST (OpenGrep / SARIF)',
  'Pre-merge Code Health Delta',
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
  'Design system consistency',
];

const EPHEMERAL_DB_ENGINES: readonly string[] = [
  'MySQL',
  'PostgreSQL',
  'SQLite',
  'MongoDB',
];

const HUMAN_REVIEW_CHECKS: readonly string[] = [
  'Unified file diff',
  'App code vs. Spec filters',
  'Per-commit history',
  'Manual or Auto-merge',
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

export const QUALITY_LIVE_STREAM_IMG = '/assets/img/quality/live-agent-stream.png';
export const QUALITY_CODE_DIFF_IMG = '/assets/img/quality/code-diff-review.png';

export default function QualityGate() {
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  useScrollParallax(sectionRef, backdropRef, QUALITY_GLARE_SCROLL_PARALLAX_PX, {
    onlyWhileVisible: true,
  });

  return (
    <section
      id="quality"
      ref={sectionRef}
      className="section-quality section-pad section-fade"
      aria-labelledby="quality-heading"
    >
      <div className="quality-backdrop" aria-hidden="true">
        <div className="quality-backdrop-motion" ref={backdropRef} />
      </div>
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">QUALITY GATE &amp; CODE HEALTH</span>
          <h2 id="quality-heading" className="section-heading">
            Deterministic tests first. A second model next. You stay in control throughout.
          </h2>
          <p className="section-lead">
            On every remote branch, you can steer agents and review changes before merging. Automated tests, independent model review, and a browser audit check each diff, and Code Health keeps the next change grounded in the same context.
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
                  model reviews the diff-no LLM opinion can override a failing test.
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

            <li className="quality-gate-step">
              <span className="quality-gate-num" aria-hidden="true">
                04
              </span>
              <div className="review-card quality-hitl-card">
                <h3 className="quality-gate-title">Human-in-the-Loop Code Review</h3>
                <p className="review-verdict-desc">
                  Review files, diffs, and commits from any remote repository in the web app or VS Code. Request targeted changes or merge without switching tools.
                </p>
                <ul
                  className="db-chips quality-gate-checks"
                  aria-label="Human-in-the-loop review capabilities"
                >
                  {HUMAN_REVIEW_CHECKS.map((check) => (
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

                <figure className="how-window quality-diff-window">
                  <div className="how-window-bar">
                    <span className="how-window-dots" aria-hidden="true">
                      <span className="how-window-dot" />
                      <span className="how-window-dot" />
                      <span className="how-window-dot" />
                    </span>
                    <span className="how-window-title">changed-files-diff</span>
                    <span className="how-window-note">Live panel UI</span>
                  </div>

                  <div className="how-window-body how-window-body--media">
                    <img
                      src={QUALITY_CODE_DIFF_IMG}
                      alt="asyncode.ai changed-files diff viewer showing Application code vs. Specification filters, unified Git diff lines, and per-commit history for human-in-the-loop review"
                      width={1200}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      className="how-screenshot-img"
                    />
                  </div>

                  <figcaption className="stream-caption">
                    Unified changed-files diff viewer with Application code vs. Specification
                    filters for human-in-the-loop review before merge.
                  </figcaption>
                </figure>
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
                <span className="how-window-note">Live panel UI</span>
              </div>

              <div className="how-window-body how-window-body--media">
                <img
                  src={QUALITY_LIVE_STREAM_IMG}
                  alt="asyncode.ai Live Agent Stream showing Code Graph inspection, mid-flight user steering, and a passing Deterministic Code Test Gate in real time"
                  width={1200}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="how-screenshot-img"
                />
              </div>

              <figcaption className="stream-caption">
                Live agent stream with Code Graph context, mid-flight steering, and Deterministic
                Code Test Gate output.
              </figcaption>
            </figure>
          </div>
        </div>

        <CodeHealthPanel />
      </div>
    </section>
  );
}
