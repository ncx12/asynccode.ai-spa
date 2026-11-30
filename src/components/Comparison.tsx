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
    agents: 'Not exposed as artifacts',
    reviewBots: 'No',
    asyncode: (
      <>
        Yes (<code>spec.md</code> + <code>ui-spec.md</code>)
      </>
    ),
  },
  {
    capability: 'Independent cross-model Code Review',
    ide: 'No',
    agents: 'Not a core feature',
    reviewBots: 'Comments only',
    asyncode: 'Yes + automated fix loops',
  },
  {
    capability: 'Live Visual UI Audit + Preview URLs',
    ide: 'No',
    agents: 'Varies by tool',
    reviewBots: 'No',
    asyncode: (
      <>
        Yes (multi-DB + <code>*.asyncode.dev</code>)
      </>
    ),
  },
  {
    capability: 'Complexity-based Multi-LLM cost routing',
    ide: 'Manual switch',
    agents: 'Vendor-managed',
    reviewBots: 'Vendor-managed',
    asyncode: '10-level routing (Claude/OpenAI/Gemini)',
  },
  {
    capability: 'Cost optimization (KV-Cache + loop caps + CLI-first)',
    ide: 'None',
    agents: 'Vendor pricing',
    reviewBots: 'Vendor pricing',
    asyncode: 'KV-Cache + 2-loop cap + CLI/API hybrid',
  },
  {
    capability: 'Built for POs, CTOs & Agencies (RBAC)',
    ide: 'Developer-focused',
    agents: 'Developer-focused',
    reviewBots: 'Developer-focused',
    asyncode: 'Yes (intake chat + RBAC + telemetry)',
  },
];

const COLUMNS = [
  { key: 'ide', label: 'IDE Copilots' },
  { key: 'agents', label: 'Black-Box Cloud Agents' },
  { key: 'reviewBots', label: 'PR Review Bots' },
  { key: 'asyncode', label: 'asyncode.ai' },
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
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.capability}>
                  <th scope="row">{row.capability}</th>
                  {COLUMNS.map((column) => (
                    <td key={column.key} data-label={column.label} className={column.key === 'asyncode' ? 'comparison-asyncode' : undefined}>
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="comparison-note">
          Tool-category columns describe common default workflows, not specific vendors or plans.
          Individual products vary; check each vendor&apos;s current documentation.
        </p>
      </div>
    </section>
  );
}
