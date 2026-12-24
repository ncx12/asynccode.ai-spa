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
    badge: 'SYNCHRONOUS WORKFLOW',
    title: 'Synchronous AI Tools',
    subtitle: '(IDE Copilots & Terminal Agents)',
    points: [
      'One engineer babysits one prompt loop at a time.',
      'Context drifts across long sessions; single models miss their own blind spots.',
      'No specification contract before editing production files.',
      'Hard to delegate from Product, QA, or CTO level without opening an IDE.',
    ],
  },
  {
    id: 'asynchronous',
    badge: 'ASYNCHRONOUS FACTORY',
    title: 'Asynchronous Software Factory',
    subtitle: (
      <>
        (<code>asyncode.ai</code>)
      </>
    ),
    emphasized: true,
    points: [
      <>
        Run tickets in parallel across multiple remotes from one place, each in an isolated <code>git worktree</code>.
      </>,
      <>
        Explicit artifacts before code: <code>spec.md</code>, <code>ui-spec.md</code>,{' '}
        <code>plan.md</code>, and atomic <code>tasks.md</code>.
      </>,
      'Independent cross-model review catches regressions and drives automated fix loops.',
      'Engineers use live streams to steer agents mid-task, answer questions at Q&A checkpoints, and track costs per PR.',
      <>
        No need to leave VS Code: the native extension and MCP Server bring the async factory, Virtual
        Diffs, and Collision Radar right alongside your local work.
      </>,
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
