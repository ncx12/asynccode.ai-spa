import type { ReactNode } from 'react';
import StrokeIcon, { type StrokeIconProps } from './icons/StrokeIcon';

export { StrokeIcon as UspIcon, type StrokeIconProps as UspIconProps };

export interface UspItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly description: ReactNode;
  readonly icon: ReactNode;
}

const USP_ITEMS: readonly UspItem[] = [
  {
    id: 'four-role-pipeline',
    title: (
      <>
        Four-Role Engineering Pipeline (<code>Architect → Designer → Developer → Reviewer</code>)
      </>
    ),
    description: (
      <>
        No single prompt winging it. An Architect maps the repo and writes <code>spec.md</code>,{' '}
        <code>plan.md</code>, and <code>tasks.md</code>; a UI/UX Designer defines{' '}
        <code>ui-spec.md</code>; Developers implement atomic subtasks; an independent Reviewer
        audits the diff against strict engineering constitutions (SOLID, DRY, zero placeholders,
        regression tests).
      </>
    ),
    icon: (
      <StrokeIcon>
        <circle cx={6} cy={6} r={2.5} />
        <circle cx={18} cy={6} r={2.5} />
        <circle cx={6} cy={18} r={2.5} />
        <circle cx={18} cy={18} r={2.5} />
        <path d="M8.5 6h7" />
        <path d="M18 8.5v7" />
        <path d="M15.5 18h-7" />
      </StrokeIcon>
    ),
  },
  {
    id: 'cross-model-review',
    title: 'Cross-Model Code Review & Self-Healing Fixes',
    description: (
      <>
        Review bots only leave comments. Asyncode assigns a Reviewer from a different LLM family
        than the Developer—eliminating shared blind spots—then automatically implements every
        requested fix, adds missing tests, and drives the PR to <code>APPROVED</code>.
      </>
    ),
    icon: (
      <StrokeIcon>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </StrokeIcon>
    ),
  },
  {
    id: 'code-graph',
    title: 'Code Graph & Blast-Radius Awareness',
    description:
      "Before writing a line of code, Asyncode indexes your repository's module graph, hub files, and symbol dependencies. Architects reuse existing canonical modules instead of duplicating logic, and Reviewers inspect blast radius across dependent files.",
    icon: (
      <StrokeIcon>
        <circle cx={12} cy={5} r={2.5} />
        <circle cx={5} cy={19} r={2.5} />
        <circle cx={19} cy={19} r={2.5} />
        <path d="M10.8 7.2 6.2 16.8" />
        <path d="M13.2 7.2l4.6 9.6" />
        <path d="M7.5 19h9" />
      </StrokeIcon>
    ),
  },
  {
    id: 'visual-audit-previews',
    title: (
      <>
        Automated Visual UI Audit &amp; Per-Branch Previews (<code>*.asyncode.dev</code>)
      </>
    ),
    description: (
      <>
        UI changes are verified on a running application—not just static diffs. Asyncode spins up
        ephemeral multi-DB environments (MySQL, PostgreSQL, SQLite, MongoDB) for automated visual
        review, and gives teams password-protected preview URLs (
        <code>{'https://<project>--<branch>.asyncode.dev'}</code>) per branch.
      </>
    ),
    icon: (
      <StrokeIcon>
        <rect x={3} y={4} width={18} height={14} rx={2} />
        <path d="M3 9h18" />
        <path d="M8 21h8" />
      </StrokeIcon>
    ),
  },
  {
    id: 'multi-llm-cost',
    title: 'Multi-LLM Orchestration & Aggressive Cost Optimization',
    description: (
      <>
        Never overpay by throwing one flagship model at every step—and never get locked into a
        single vendor. Asyncode combines Anthropic Claude, OpenAI, and Google Gemini through a
        10-level complexity router: fast, economical models handle triage, chat, and first-pass
        fixes, while flagship models escalate only when real architectural complexity requires it.
        Cache-optimized static prefixes (KV-Cache), 2-iteration loop caps, and optional per-project
        CLI-first execution (<code>cli:openai</code>, <code>cli:anthropic</code>) with automatic API
        fallback keep token spend predictable and transparent.
      </>
    ),
    icon: (
      <StrokeIcon>
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </StrokeIcon>
    ),
  },
  {
    id: 'worktree-epics',
    title: (
      <>
        Parallel <code>git worktree</code> Isolation &amp; Smart Epic Splitting
      </>
    ),
    description:
      'Run multiple features and subtasks concurrently in the same repository without branch collisions. Complex multi-module requests are automatically evaluated and decomposed into tracked child tickets under an Epic, with lossless Git conflict resolution and optional auto-merge.',
    icon: (
      <StrokeIcon>
        <circle cx={6} cy={6} r={2.5} />
        <circle cx={6} cy={18} r={2.5} />
        <circle cx={18} cy={12} r={2.5} />
        <path d="M6 8.5v7" />
        <path d="M8.5 6h4a3 3 0 0 1 3 3v3" />
      </StrokeIcon>
    ),
  },
  {
    id: 'stakeholder-intake',
    title: 'Built for Product, Tech Leads & Clients Together',
    description: (
      <>
        Submit tasks in English or Polish via an interactive AI intake sidebar with screenshots and
        attachments. When requirements are ambiguous, agents pause cleanly (
        <code>awaiting_user_input</code>) to ask targeted questions—giving non-coding stakeholders
        full visibility into progress, diffs, and live execution streams.
      </>
    ),
    icon: (
      <StrokeIcon>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M8 9h8" />
        <path d="M8 13h5" />
      </StrokeIcon>
    ),
  },
  {
    id: 'isolation-rbac-telemetry',
    title: 'Project Isolation, RBAC & Full Cost Transparency',
    description:
      'Strict organization and project isolation, role-based access control, encrypted secrets, and granular per-step token and USD cost telemetry (including KV-cache hit rates and net API spend excluding subscription CLI runs).',
    icon: (
      <StrokeIcon>
        <rect x={3} y={11} width={18} height={11} rx={2} ry={2} />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </StrokeIcon>
    ),
  },
];

export default function USP() {
  return (
    <section
      id="capabilities"
      className="section-usp section-pad section-fade"
      aria-labelledby="capabilities-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">BUILT FOR REAL CODEBASES</span>
          <h2 id="capabilities-heading" className="section-heading">
            Not a black-box coder. An auditable engineering pipeline.
          </h2>
          <p className="section-lead">
            Every feature moves through strict architectural roles, verifiable artifacts, and hard
            cost guardrails.
          </p>
        </header>

        <ul className="usp-grid">
          {USP_ITEMS.map((item) => (
            <li key={item.id} className="usp-card">
              <div className="usp-icon-box">{item.icon}</div>
              <h3 className="usp-card-title">{item.title}</h3>
              <p className="usp-card-desc">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
