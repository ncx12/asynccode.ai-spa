import type { ReactNode } from 'react';
import StrokeIcon from './icons/StrokeIcon';

export interface ComparisonRow {
  readonly capability: string;
  readonly ide: ReactNode;
  readonly agents: ReactNode;
  readonly reviewBots: ReactNode;
  readonly asyncode: ReactNode;
}

const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    capability: 'Closed-loop SDLC (intake → merge → next ticket)',
    ide: 'Per-session, in-editor',
    agents: 'Task-scoped',
    reviewBots: 'Review stage only',
    asyncode: 'Yes (AI Intake → spec → test gate → cross-model review → preview → merge → Time Points → follow-up FR)',
  },
  {
    capability: 'Asynchronous background execution',
    ide: 'No (IDE-bound)',
    agents: 'Yes',
    reviewBots: 'Partial (review only)',
    asyncode: 'Yes (parallel worktrees)',
  },
  {
    capability: 'Large tickets & Epics',
    ide: 'Manual split',
    agents: 'Single task',
    reviewBots: 'No',
    asyncode: 'Yes (auto-split into child tickets, parallel agents, lossless conflict resolution & auto-merge)',
  },
  {
    capability: 'Full specs, PRDs & Pre-Flight Execution Blueprint',
    ide: 'Manual',
    agents: 'Opaque',
    reviewBots: 'No',
    asyncode: (
      <>
        Yes (<code>spec.md</code> + <code>plan.md</code> + <code>tasks.md</code> + editable{' '}
        <strong>Execution Blueprint</strong> with file-scope guardrails &amp; USD estimate before code)
      </>
    ),
  },
  {
    capability: 'In-flight chat & agent Q&A',
    ide: 'Synchronous, in-editor',
    agents: 'Limited',
    reviewBots: 'PR comments only',
    asyncode: (
      <>
        Yes (Live Agent Stream, steer from the task chat, agents ask via <code>awaiting_user_input</code>)
      </>
    ),
  },
  {
    capability: 'Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP',
    ide: 'Local-only IDE',
    agents: 'No (separate desktop IDE)',
    reviewBots: 'Comment inline only',
    asyncode: 'Yes (VS Code Extension + MCP Server)',
  },
  {
    capability: '5-Pillar Code Health, SAST/SCA & Pre-Merge Health Delta',
    ide: 'Chat context only',
    agents: 'Web DeepWiki (Devin)',
    reviewBots: 'Lint comments only',
    asyncode: 'Yes (SOLID/DRY/SAST/SCA + Git churn hotspots + Pre-Merge Delta Gate + Advisor → 1-click FR)',
  },
  {
    capability: 'Live Sandboxes & Click-to-PR directly from the running UI',
    ide: 'No',
    agents: 'Limited',
    reviewBots: 'No',
    asyncode: (
      <>
        Yes (<code>ui-spec.md</code> + multi-DB <code>*.asyncode.dev</code> sandboxes + Click-to-PR overlay with DOM selector + Visual Audit)
      </>
    ),
  },
  {
    capability: 'Deterministic Code Test Gate + Cross-Model Review',
    ide: 'No',
    agents: 'Single-stack',
    reviewBots: 'Comments only',
    asyncode: 'Yes (typecheck, tests, SAST & Health Delta first, then cross-model review + fix loops)',
  },
  {
    capability: 'Release Pipelines, Post-Deploy Smoke Tests & 1-Click Rollback',
    ide: 'No',
    agents: 'No',
    reviewBots: 'No',
    asyncode:
      'Yes (staging → prod via SSH/Webhook/Actions, Release Risk Card, HTTP + Playwright Smoke Tests, 1-click Rollback & Sentry → Fix FR)',
  },
  {
    capability: 'Cost & quality telemetry',
    ide: 'No',
    agents: 'Opaque credits',
    reviewBots: 'No',
    asyncode: 'Yes (USD per step & per run, KV-Cache, Before vs. After Time Points, AI Telemetry Analyst)',
  },
  {
    capability: 'Multi-LLM Cost Routing & BYOK',
    ide: 'Manual / sub-bound',
    agents: 'Opaque ACUs / no BYOK',
    reviewBots: 'Fixed',
    asyncode: '10-level routing + Free $0 + BYOK (0% markup)',
  },
  {
    capability: 'Built-in Factory Constitutions (start immediately without prompt engineering)',
    ide: 'Manual rules files',
    agents: 'Opaque',
    reviewBots: 'Manual review instructions',
    asyncode: 'Yes (SOLID / DRY / KISS / Zero Placeholder, editable on Team+)',
  },
  {
    capability: 'Built for POs, CTOs & Agencies (RBAC)',
    ide: 'Dev-only',
    agents: 'Dev-focused',
    reviewBots: 'Dev-only',
    asyncode: 'Yes (PO in Web ↔ Dev in VS Code + RBAC)',
  },
];

const COLUMNS = [
  { key: 'ide', label: 'IDE Copilots & VS Code Agents View', detail: '(Cursor / Copilot / VS Code Agents View)' },
  { key: 'agents', label: 'Black-Box Cloud Agents', detail: '(Devin / Factory)' },
  { key: 'reviewBots', label: 'PR Review Bots', detail: '(CodeRabbit / Greptile)' },
  { key: 'asyncode', label: 'asyncode.ai', detail: '' },
] as const;

export interface UseCaseCard {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly icon: ReactNode;
}

const useCaseGridIcon = (
  <StrokeIcon size={20}>
    <rect x={3} y={3} width={7} height={7} rx={1.5} />
    <rect x={14} y={3} width={7} height={7} rx={1.5} />
    <rect x={3} y={14} width={7} height={7} rx={1.5} />
    <rect x={14} y={14} width={7} height={7} rx={1.5} />
  </StrokeIcon>
);

export const USE_CASE_CARDS: readonly UseCaseCard[] = [
  {
    id: 'agencies',
    index: '01',
    title: 'Software Houses & Agencies',
    description:
      'Review changes across client repositories from one place. Project isolation and RBAC keep each client’s code separate.',
    icon: useCaseGridIcon,
  },
  {
    id: 'saas-teams',
    index: '02',
    title: 'SaaS Product Teams (5–50)',
    description:
      'Coordinate changes across services from one place. Run frontend and API tickets in parallel, check both previews, and decide what to merge first.',
    icon: (
      <StrokeIcon size={20}>
        <circle cx={6} cy={6} r={2.5} />
        <circle cx={18} cy={6} r={2.5} />
        <circle cx={18} cy={18} r={2.5} />
        <path d="M6 8.5v7a2.5 2.5 0 0 0 2.5 2.5H15.5" />
        <path d="M8.5 6h7" />
      </StrokeIcon>
    ),
  },
  {
    id: 'founders-ctos',
    index: '03',
    title: 'Technical Founders & CTOs',
    description:
      'Turn product ideas and annotated screenshots directly into specs, live branch previews, and cross-model reviewed Pull Requests-with transparent token cost per ticket.',
    icon: (
      <StrokeIcon size={20}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="m9 15 2 2 4-4" />
      </StrokeIcon>
    ),
  },
  {
    id: 'design-system',
    index: '04',
    title: 'Design system / UI kit',
    description:
      'Build a component library with design tokens and light and dark themes, then use it across complex, responsive layouts.',
    icon: useCaseGridIcon,
  },
];

export default function Comparison() {
  return (
    <section id="comparison" className="section-comparison section-pad section-fade" aria-labelledby="comparison-heading">
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">HOW WE COMPARE</span>
          <h2 id="comparison-heading" className="section-heading">
            Why teams choose an async factory over single-agent tools.
          </h2>
          <p className="section-lead">
            IDE assistants help inside one editor session. asyncode.ai runs the whole loop (spec,
            tests, cross-model review, preview and merge) across several repositories in
            parallel, with the cost of every step on record.
          </p>
        </header>

        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <caption className="visually-hidden">Capabilities across IDE copilots and VS Code Agents View, cloud agents, review bots, and asyncode.ai</caption>
            <thead>
              <tr>
                <th scope="col">Capability</th>
                {COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className={column.key === 'asyncode' ? 'comparison-asyncode' : undefined}>
                    {column.label}
                    {column.detail ? (
                      <>
                        {' '}
                        <em className="comparison-col-detail">{column.detail}</em>
                      </>
                    ) : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.capability}>
                  <th scope="row">{row.capability}</th>
                  {COLUMNS.map((column) => (
                    <td
                      key={column.key}
                      data-label={column.detail ? `${column.label} ${column.detail}` : column.label}
                      className={column.key === 'asyncode' ? 'comparison-asyncode' : undefined}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="use-cases" role="group" aria-labelledby="use-cases-heading">
          <div className="use-cases-intro">
            <span className="section-eyebrow use-cases-eyebrow">WHO IT&apos;S FOR</span>
            <h3 id="use-cases-heading" className="use-cases-heading">
              Designed for teams shipping across real production backlogs.
            </h3>
          </div>

          <ul className="use-cases-grid">
            {USE_CASE_CARDS.map((card) => (
              <li key={card.id} className="use-case-card">
                <div className="use-case-card-top">
                  <span className="use-case-icon">{card.icon}</span>
                  <span className="use-case-index" aria-hidden="true">
                    {card.index}
                  </span>
                </div>
                <h4 className="use-case-title">{card.title}</h4>
                <p className="use-case-description">{card.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
