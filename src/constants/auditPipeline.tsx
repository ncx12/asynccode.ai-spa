import type { ReactNode } from 'react';

export type AuditArtifactKind = 'code' | 'text';

export interface AuditArtifact {
  readonly label: string;
  readonly kind: AuditArtifactKind;
}

export interface AuditPipelineStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly artifacts: readonly AuditArtifact[];
  readonly icon: ReactNode;
}

export const AUDIT_PIPELINE_MIN_STEPS = 3;
export const AUDIT_PIPELINE_MAX_STEPS = 5;

export const AUDIT_PIPELINE_STEPS: readonly AuditPipelineStep[] = [
  {
    id: 'plan-on-record',
    title: 'Plans you can read before code exists',
    description:
      'An Architect maps your repo and commits the spec, plan, and atomic tasks first. You review intent, not a guess.',
    artifacts: [
      { label: 'spec.md', kind: 'code' },
      { label: 'plan.md', kind: 'code' },
      { label: 'tasks.md', kind: 'code' },
    ],
    icon: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </>
    ),
  },
  {
    id: 'independent-review',
    title: 'A second model reviews every diff',
    description:
      'A Reviewer from a different LLM family audits each change, fixes what it flags, and adds missing tests before anything merges.',
    artifacts: [{ label: 'APPROVED', kind: 'code' }],
    icon: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    id: 'visible-changes',
    title: 'Every change visible — and runnable',
    description:
      'Per-branch previews on ephemeral multi-DB environments and live execution streams let owners and clients inspect the result, not just the diff.',
    artifacts: [{ label: '*.asyncode.dev', kind: 'code' }],
    icon: (
      <>
        <rect x={3} y={4} width={18} height={14} rx={2} />
        <path d="M3 8h18" />
        <path d="M7.5 13s1.8-2.5 4.5-2.5 4.5 2.5 4.5 2.5-1.8 2.5-4.5 2.5-4.5-2.5-4.5-2.5z" />
        <circle cx={12} cy={13} r={1} />
        <path d="M8 21h8" />
      </>
    ),
  },
  {
    id: 'full-trail',
    title: 'A full trail for every ticket',
    description:
      'Models used, reviewer verdicts, and per-step token and USD cost are logged per ticket, behind role-based access.',
    artifacts: [{ label: 'per-step cost log', kind: 'text' }],
    icon: (
      <>
        <circle cx={5} cy={6} r={1} />
        <circle cx={5} cy={12} r={1} />
        <circle cx={5} cy={18} r={1} />
        <path d="M9 6h11" />
        <path d="M9 12h11" />
        <path d="M9 18h7" />
      </>
    ),
  },
];
