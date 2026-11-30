import type { ReactNode } from 'react';

export interface ProcessStep {
  readonly number: string;
  readonly title: string;
  readonly description: ReactNode;
}

const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    number: '01',
    title: 'Connect Repo & Delegate',
    description:
      'Connect your GitHub or local Git repository, set model and budget guardrails, and submit a feature request—optionally refining scope and attaching screenshots with the built-in AI intake assistant.',
  },
  {
    number: '02',
    title: 'Architecture, Spec & UI Contract',
    description: (
      <>
        Using your repository&apos;s Code Graph, the Architect generates <code>spec.md</code>,{' '}
        <code>plan.md</code>, and atomic <code>tasks.md</code> (plus <code>ui-spec.md</code> from
        the Designer for UI scope). Large multi-module requests can split into an Epic
        automatically.
      </>
    ),
  },
  {
    number: '03',
    title: 'Parallel Implementation in Isolated Worktrees',
    description: (
      <>
        Dynamic Developer agents execute subtasks inside dedicated <code>git worktree</code>{' '}
        sandboxes, running typechecks, unit and integration tests, and resolving Git conflicts
        automatically.
      </>
    ),
  },
  {
    number: '04',
    title: 'Visual Audit, Cross-Model Review & Merge',
    description: (
      <>
        UI work is visually audited on a live ephemeral environment; an independent Reviewer from
        another LLM family audits the PR and triggers automated fixes until <code>APPROVED</code>.
        Preview live on <code>*.asyncode.dev</code> and merge with one click—or let auto-merge close
        the loop.
      </>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="section-how section-pad section-fade" aria-labelledby="how-heading">
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">WORKFLOW</span>
          <h2 id="how-heading" className="section-heading">
            From plain-language ticket to reviewed Pull Request in four stages.
          </h2>
          <p className="section-lead">
            Every ticket advances through dedicated roles—
            <code>Architect → Designer → Developer → Reviewer</code>—with verifiable artifacts at
            every stage.
          </p>
        </header>

        <ol className="how-grid">
          {PROCESS_STEPS.map((step) => (
            <li key={step.number} className="how-card">
              <span className="how-step-num" aria-hidden="true">
                {step.number}
              </span>
              <h3 className="how-card-title">{step.title}</h3>
              <p className="how-card-desc">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
