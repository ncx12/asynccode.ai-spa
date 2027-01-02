import { useRef, type ReactNode } from 'react';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { SHIFT_GLOW_SCROLL_PARALLAX_PX } from '../lib/parallax';

export interface ShiftColumn {
  readonly id: 'synchronous' | 'asynchronous';
  readonly badge: string;
  readonly title: string;
  readonly subtitle: ReactNode;
  readonly points: readonly ReactNode[];
  readonly emphasized?: boolean;
}

const SHIFT_COLUMNS: readonly ShiftColumn[] = [
  {
    id: 'synchronous',
    badge: 'SINGLE-IDE ASSISTANT',
    title: 'Single IDE Assistant',
    subtitle: '(IDE Copilots & Terminal Agents)',
    points: [
      'One engineer is tied to one local branch and one synchronous prompt loop at a time.',
      'No Execution Blueprint, file-scope guardrails, or cost estimate before code touches your repo.',
      'AI-generated diffs silently add placeholders, duplication, and SAST regressions with no health gate.',
      'Reviewing UI changes means screenshots in Slack instead of clicking directly inside a live sandbox.',
    ],
  },
  {
    id: 'asynchronous',
    badge: 'MULTI-AGENT SOFTWARE FACTORY',
    title: 'Multi-Agent Closed-Loop SDLC',
    subtitle: (
      <>
        (<code>asyncode.ai</code>)
      </>
    ),
    emphasized: true,
    points: [
      <>
        Specialized roles (Architect, Designer, Developer, Reviewer) execute parallel tickets in isolated{' '}
        <code>git worktree</code> and Docker sandboxes.
      </>,
      <>
        Pre-Flight <strong>Execution Blueprint</strong> before code: editable <code>tasks.md</code>, file-scope
        guardrails, per-role model routing, and calibrated USD cost at Plan Gate.
      </>,
      '5-pillar Code Health + SAST/SCA + Deterministic Test Gate + Cross-Model Review stop AI slop before merge.',
      <>
        File new FRs directly from live <code>*.asyncode.dev</code> sandboxes (with DOM selector, route &amp;
        viewport) and inspect Virtual Diffs or File-Collision Radar in VS Code.
      </>,
      'Built-in Release Pipelines (staging to prod via SSH, Webhook, or GitHub Actions) with Release Risk Cards, Post-Deploy Smoke Tests, 1-click Rollback, and Sentry-to-Fix-FR.',
    ],
  },
];

function ShiftMarkerIcon({ emphasized }: { readonly emphasized?: boolean }) {
  if (emphasized) {
    return (
      <svg
        width={16}
        height={16}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
      </svg>
    );
  }

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 8h8" />
    </svg>
  );
}

export default function TheShift() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useScrollParallax(sectionRef, gridRef, SHIFT_GLOW_SCROLL_PARALLAX_PX);

  return (
    <section
      ref={sectionRef}
      id="shift"
      className="section-shift section-pad section-fade"
      aria-labelledby="shift-heading"
    >
      <div className="container">
        <header className="section-header shift-header">
          <span className="section-eyebrow shift-eyebrow">THE PARADIGM SHIFT</span>
          <h2 id="shift-heading" className="section-heading">
            IDE copilots speed up typing. They still bottleneck on one human per terminal.
          </h2>
        </header>

        <div ref={gridRef} className="shift-grid">
          {SHIFT_COLUMNS.map((column) => (
            <article
              key={column.id}
              className={`shift-card${column.emphasized ? ' shift-card--async' : ''}`}
            >
              <header className="shift-card-header">
                <span
                  className={`shift-col-badge${column.emphasized ? ' shift-col-badge--async' : ''}`}
                >
                  {column.badge}
                </span>
                <h3 className="shift-col-title">
                  {column.title} <span className="shift-col-subtitle">{column.subtitle}</span>
                </h3>
              </header>

              <ul className="shift-list">
                {column.points.map((point, index) => (
                  <li key={`${column.id}-${index}`} className="shift-list-item">
                    <span
                      className={`shift-marker${column.emphasized ? ' shift-marker--async' : ''}`}
                    >
                      <ShiftMarkerIcon emphasized={column.emphasized} />
                    </span>
                    <span className="shift-point-text">{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
