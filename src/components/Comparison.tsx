import type { ReactNode } from 'react';

export interface ComparisonRow {
  readonly capability: string;
  readonly ide: ReactNode;
  readonly agents: ReactNode;
  readonly reviewBots: ReactNode;
  readonly asyncode: ReactNode;
}

const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    capability: 'Asynchronous background execution',
    ide: 'No (IDE-bound)',
    agents: 'Yes',
    reviewBots: 'Partial (review only)',
    asyncode: 'Yes (parallel worktrees)',
  },
  {
    capability: 'Explicit spec & UI contract before code',
    ide: 'Manual',
    agents: 'Opaque',
    reviewBots: 'No',
    asyncode: (
      <>
        Yes (<code>spec.md</code> + <code>ui-spec.md</code>)
      </>
    ),
  },
  {
    capability: 'Deterministic Code Test Gate + Cross-Model Review',
    ide: 'No',
    agents: 'Single-stack',
    reviewBots: 'Comments only',
    asyncode: 'Yes (typecheck & tests first, short-circuit on FAIL, then cross-model review + fix loops)',
  },
  {
    capability: 'Live Visual UI Audit + Preview URLs',
    ide: 'No',
    agents: 'Limited',
    reviewBots: 'No',
    asyncode: (
      <>
        Yes (MySQL/PostgreSQL/SQLite/MongoDB + private <code>*.asyncode.dev</code> previews)
      </>
    ),
  },
  {
    capability: 'Complexity-based Multi-LLM cost routing',
    ide: 'Manual switch',
    agents: 'Fixed / opaque',
    reviewBots: 'Fixed',
    asyncode: 'Tiered SpecKit + minModel–maxModel routing (Claude/OpenAI/Gemini)',
  },
  {
    capability: 'Cost optimization (KV-Cache + loop caps + CLI-first)',
    ide: 'None',
    agents: 'Opaque credits',
    reviewBots: 'Flat fee',
    asyncode: 'KV-Cache + 2-loop cap + CLI/API hybrid',
  },
  {
    capability: 'Controlled Telemetry, Time Points & AI Telemetry Analyst',
    ide: 'No',
    agents: 'Opaque credits',
    reviewBots: 'No',
    asyncode: 'Yes (per-step cost & KV-Cache, Before vs. After Time Points, plain-language analyst)',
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
    asyncode: 'Yes (intake chat + RBAC + telemetry)',
  },
];

const COLUMNS = [
  { key: 'ide', label: 'IDE Copilots', detail: '(Cursor / Copilot)' },
  { key: 'agents', label: 'Black-Box Cloud Agents', detail: '(Devin / Factory)' },
  { key: 'reviewBots', label: 'PR Review Bots', detail: '(CodeRabbit / Greptile)' },
  { key: 'asyncode', label: 'asyncode.ai', detail: '' },
] as const;

export default function Comparison() {
  return (
    <section id="comparison" className="section-comparison section-pad section-fade" aria-labelledby="comparison-heading">
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">HOW WE COMPARE</span>
          <h2 id="comparison-heading" className="section-heading">
            Why teams choose an async factory over single-agent tools.
          </h2>
        </header>

        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <caption className="visually-hidden">Capabilities across IDE copilots, cloud agents, review bots, and asyncode.ai</caption>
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
      </div>
    </section>
  );
}
