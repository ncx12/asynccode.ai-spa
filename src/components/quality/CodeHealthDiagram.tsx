import type { ReactNode } from 'react';
import '../../styles/media-visuals.css';

interface CodeHealthDiagramStep {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly meta: string;
  readonly graphic: ReactNode;
}

const CODE_HEALTH_DIAGRAM_STEPS: readonly CodeHealthDiagramStep[] = [
  {
    id: 'code-graph',
    number: '01',
    title: 'Code Graph',
    meta: 'Hub → blast radius',
    graphic: (
      <svg
        className="code-health-diagram-svg"
        viewBox="0 0 120 44"
        width={120}
        height={44}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle
          cx="26"
          cy="22"
          r="14"
          className="media-svg-brand-stroke"
          strokeDasharray="3 3"
        />
        <path d="M32 19 L62 10 M32 22 L66 22 M32 25 L62 34" className="media-svg-stroke" />
        <path d="M70 10 L96 10 M74 22 L100 22 M70 34 L96 34" className="media-svg-stroke-muted" />
        <circle cx="26" cy="22" r="6" className="media-svg-brand-fill" />
        <circle cx="66" cy="10" r="4" className="media-svg-surface" />
        <circle cx="70" cy="22" r="4" className="media-svg-surface" />
        <circle cx="66" cy="34" r="4" className="media-svg-surface" />
        <circle cx="100" cy="10" r="2.5" className="media-svg-surface" />
        <circle cx="104" cy="22" r="2.5" className="media-svg-surface" />
        <circle cx="100" cy="34" r="2.5" className="media-svg-surface" />
      </svg>
    ),
  },
  {
    id: 'code-wiki',
    number: '02',
    title: 'Code Wiki',
    meta: 'asyncode-wiki:// → FR',
    graphic: (
      <svg
        className="code-health-diagram-svg"
        viewBox="0 0 120 44"
        width={120}
        height={44}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="14" y="8" width="34" height="28" rx="4" className="media-svg-surface" />
        <path d="M22 16 H40 M22 22 H36 M22 28 H32" className="media-svg-stroke" />
        <path d="M54 22 H74 M70 18 L74 22 L70 26" className="media-svg-brand-stroke" />
        <rect x="78" y="12" width="28" height="20" rx="4" className="media-svg-info-fill" />
        <path d="M85 19 H99 M85 25 H94" className="media-svg-stroke" />
      </svg>
    ),
  },
  {
    id: 'constitutions',
    number: '03',
    title: 'Factory Constitutions',
    meta: 'SOLID · DRY · Zero Placeholders',
    graphic: (
      <svg
        className="code-health-diagram-svg"
        viewBox="0 0 120 44"
        width={120}
        height={44}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M34 8 L48 13 V22 C48 29 42 35 34 38 C26 35 20 29 20 22 V13 Z"
          className="media-svg-brand-fill"
        />
        <path d="M29 22 L33 26 L40 18" className="media-svg-brand-stroke" />
        <path d="M60 14 H104 M60 22 H96 M60 30 H100" className="media-svg-stroke" />
      </svg>
    ),
  },
  {
    id: 'run-evidence',
    number: '04',
    title: 'Run Evidence',
    meta: 'Time Points Δ → next ticket',
    graphic: (
      <svg
        className="code-health-diagram-svg"
        viewBox="0 0 120 44"
        width={120}
        height={44}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M16 36 H104" className="media-svg-stroke-muted" />
        <rect x="24" y="20" width="12" height="16" rx="2" className="media-svg-muted-bar" />
        <rect x="44" y="14" width="12" height="22" rx="2" className="media-svg-muted-bar" />
        <rect x="64" y="24" width="12" height="12" rx="2" className="media-svg-success-fill" />
        <rect x="84" y="28" width="12" height="8" rx="2" className="media-svg-success-bar" />
        <path d="M28 16 L50 10 L70 18 L90 22" className="media-svg-stroke" />
      </svg>
    ),
  },
];

export default function CodeHealthDiagram() {
  return (
    <figure
      className="media-diagram code-health-diagram"
      aria-label="Code Health pipeline embedded in every ticket"
    >
      <div className="media-diagram-head">
        <span className="media-diagram-eyebrow">CODE HEALTH LOOP</span>
        <span className="media-diagram-badge">Built into every ticket</span>
      </div>

      <ol className="code-health-diagram-flow">
        {CODE_HEALTH_DIAGRAM_STEPS.map((step) => (
          <li key={step.id} className="code-health-diagram-node" data-node={step.id}>
            <div className="code-health-diagram-node-top">
              <span className="media-diagram-step-num" aria-hidden="true">
                {step.number}
              </span>
            </div>
            {step.graphic}
            <strong className="media-diagram-node-title">{step.title}</strong>
            <span className="media-diagram-meta">{step.meta}</span>
          </li>
        ))}
      </ol>

      <div className="media-diagram-return">
        <span className="media-diagram-return-icon" aria-hidden="true">
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10" />
          </svg>
        </span>
        <span className="media-diagram-return-text">
          Run evidence flows back into intake for the next Feature Request
        </span>
      </div>

      <figcaption className="media-diagram-caption">
        Code Health runs inside every ticket: Code Graph maps blast radius before planning, Code
        Wiki grounds changes in existing behavior, Factory Constitutions enforce engineering rules,
        and Time Points evidence informs the next request.
      </figcaption>
    </figure>
  );
}
