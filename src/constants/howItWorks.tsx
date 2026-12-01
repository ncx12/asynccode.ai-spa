import type { ReactNode } from 'react';

export type HowRole = 'Architect' | 'Designer' | 'Developer' | 'Reviewer';

export const HOW_ROLES: readonly HowRole[] = ['Architect', 'Designer', 'Developer', 'Reviewer'];

export type HowStageId = 'delegate' | 'spec' | 'implement' | 'merge';

export type HowStageNumber = '01' | '02' | '03' | '04';

export interface HowTicketGuardrail {
  readonly label: string;
  readonly value: string;
}

export interface HowTicketArtifact {
  readonly kind: 'ticket';
  readonly ticketTitle: string;
  readonly ticketBody: string;
  readonly attachment: string;
  readonly guardrails: readonly HowTicketGuardrail[];
  readonly status: string;
}

export interface HowDocExcerpt {
  readonly file: string;
  readonly lines: readonly string[];
}

export interface HowDocsArtifact {
  readonly kind: 'docs';
  readonly documents: readonly HowDocExcerpt[];
}

export interface HowLogArtifact {
  readonly kind: 'log';
  readonly lines: readonly string[];
}

export interface HowVerdictArtifact {
  readonly kind: 'verdict';
  readonly reviewer: string;
  readonly verdict: 'APPROVED';
  readonly checks: readonly string[];
  readonly previewUrl: string;
  readonly mergeLabel: string;
}

export type HowArtifact = HowTicketArtifact | HowDocsArtifact | HowLogArtifact | HowVerdictArtifact;

export interface HowStage {
  readonly id: HowStageId;
  readonly number: HowStageNumber;
  readonly title: string;
  readonly description: ReactNode;
  readonly roles: readonly HowRole[];
  readonly icon: ReactNode;
  readonly windowTitle: string;
  readonly artifact: HowArtifact;
}

export const HOW_STAGES: readonly HowStage[] = [
  {
    id: 'delegate',
    number: '01',
    title: 'Connect Repo & Delegate',
    description:
      'Connect your GitHub or local Git repository, set model and budget guardrails, and submit a feature request—optionally refining scope and attaching screenshots with the built-in AI intake assistant.',
    roles: [],
    icon: (
      <>
        <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4 3v-3H6a2 2 0 0 1-2-2z" />
        <path d="M8 9h8" />
        <path d="M8 12h5" />
      </>
    ),
    windowTitle: 'ticket.md',
    artifact: {
      kind: 'ticket',
      ticketTitle: 'Add CSV export to the invoices list',
      ticketBody:
        'Finance needs the filtered invoices list as a CSV file, with the current sort order kept and the export button disabled while the file is being prepared.',
      attachment: 'screenshot.png',
      guardrails: [
        { label: 'minModel', value: 'set per project' },
        { label: 'maxModel', value: 'set per project' },
        { label: 'Budget guardrail', value: 'set per ticket' },
      ],
      status: 'Ready to delegate',
    },
  },
  {
    id: 'spec',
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
    roles: ['Architect', 'Designer'],
    icon: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </>
    ),
    windowTitle: 'specs/invoice-csv-export/',
    artifact: {
      kind: 'docs',
      documents: [
        {
          file: 'spec.md',
          lines: [
            '## Requirements',
            '- FR-001 Export the filtered invoices list as CSV',
            '- FR-002 Keep the current sort order in the file',
          ],
        },
        {
          file: 'plan.md',
          lines: [
            '## Files',
            '- src/services/invoiceExport.ts (new)',
            '- src/components/InvoiceList.tsx',
          ],
        },
        {
          file: 'tasks.md',
          lines: [
            '- [ ] T001 Add the export service',
            '- [ ] T002 Wire the export button to the list',
          ],
        },
        {
          file: 'ui-spec.md',
          lines: [
            '## Export button',
            '- Disabled while the file is being prepared',
            '- Reachable by keyboard, visible focus ring',
          ],
        },
      ],
    },
  },
  {
    id: 'implement',
    number: '03',
    title: 'Parallel Implementation in Isolated Worktrees',
    description: (
      <>
        Dynamic Developer agents execute subtasks inside dedicated <code>git worktree</code>{' '}
        sandboxes, running typechecks, unit and integration tests, and resolving Git conflicts
        automatically.
      </>
    ),
    roles: ['Developer'],
    icon: (
      <>
        <circle cx={6} cy={5} r={2} />
        <circle cx={6} cy={19} r={2} />
        <circle cx={18} cy={12} r={2} />
        <path d="M6 7v10" />
        <path d="M8 19h4a4 4 0 0 0 4-4v-1" />
      </>
    ),
    windowTitle: 'terminal — git worktree',
    artifact: {
      kind: 'log',
      lines: [
        '$ git worktree add ../wt-t001 -b feat/invoice-csv-t001',
        '$ git worktree add ../wt-t002 -b feat/invoice-csv-t002',
        '[t001] typecheck … passed',
        '[t002] typecheck … passed',
        '[t001] unit + integration tests … passed',
        '[t002] unit + integration tests … passed',
        '[merge] conflict in src/components/InvoiceList.tsx … resolved',
        '✓ Worktrees ready for review',
      ],
    },
  },
  {
    id: 'merge',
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
    roles: ['Designer', 'Reviewer'],
    icon: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    windowTitle: 'review — pull request',
    artifact: {
      kind: 'verdict',
      reviewer: 'Reviewer from a different LLM family than the Developer',
      verdict: 'APPROVED',
      checks: [
        'Visual UI audit on a live ephemeral environment',
        'Requested fixes applied',
        'Tests passing',
      ],
      previewUrl: 'https://<project>--<branch>.asyncode.dev',
      mergeLabel: 'Merge Pull Request',
    },
  },
];
