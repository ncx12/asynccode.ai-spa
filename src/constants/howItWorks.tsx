import type { ReactNode } from 'react';

export type HowRole = 'Architect' | 'Designer' | 'Developer' | 'Reviewer';

export const HOW_ROLES: readonly HowRole[] = ['Architect', 'Designer', 'Developer', 'Reviewer'];

export type HowStageId = 'delegate' | 'spec' | 'implement' | 'merge';

export type HowStageNumber = '01' | '02' | '03' | '04';

export interface HowTicketGuardrail {
  readonly label: string;
  readonly value: string;
  readonly code?: boolean;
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
  readonly footnote: string;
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
  readonly footnote: string;
}

export type HowArtifact = HowTicketArtifact | HowDocsArtifact | HowLogArtifact | HowVerdictArtifact;

export interface HowStageScreenshot {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly width: number;
  readonly height: number;
}

export interface HowStageEdge {
  readonly agent: string;
  readonly gate: ReactNode;
  readonly vsOneshot: string;
}

export interface HowStageContract {
  readonly you: string;
  readonly factory: ReactNode;
  readonly artifacts: readonly string[];
  readonly edge: HowStageEdge;
}

export interface HowStage {
  readonly id: HowStageId;
  readonly number: HowStageNumber;
  readonly title: string;
  readonly description: ReactNode;
  readonly contract: HowStageContract;
  readonly roles: readonly HowRole[];
  readonly icon: ReactNode;
  readonly windowTitle: string;
  readonly screenshot: HowStageScreenshot;
  readonly artifact: HowArtifact;
}

export const HOW_STAGES: readonly HowStage[] = [
  {
    id: 'delegate',
    number: '01',
    title: 'Connect Repo & Delegate',
    description:
      'Connect your GitHub, GitLab or local Git repository, set model and budget guardrails, and submit a feature request-optionally refining scope and attaching screenshots with the built-in AI intake assistant.',
    contract: {
      you: 'Describe the ticket in plain language, attach a screenshot, and set model & budget guardrails.',
      factory: 'AI Intake clarifies scope, flags gaps, and scores complexity 1–10, then drafts either a single Feature Request or a stacked set of FRs when the scope warrants it.',
      artifacts: ['scoped ticket'],
      edge: {
        agent: 'AI Intake · lightweight model',
        gate: <>Complexity score 1–10 → SpecKit mode picked automatically</>,
        vsOneshot: 'Gaps and questions resolved before a single code token.',
      },
    },
    roles: [],
    icon: (
      <>
        <path d="M22 2 11 13" />
        <path d="M22 2 15 22l-4-9-9-4z" />
      </>
    ),
    windowTitle: 'new-ticket',
    screenshot: {
      src: '/assets/img/how/stage-01-delegate.png',
      alt: 'asyncode.ai Intake view showing the Feature Requests board and AI Intake Assistant scoping a multi-project ticket with complexity auto-tiering',
      caption: 'AI Intake Assistant turns plain-language requirements or a PRD into a scoped Feature Request draft with complexity tiering.',
      width: 1200,
      height: 750,
    },
    artifact: {
      kind: 'ticket',
      ticketTitle: 'Add CSV export to the invoices list',
      ticketBody:
        'Users need to download the filtered invoices as a CSV file. See the screenshot for button placement.',
      attachment: 'screenshot.png',
      guardrails: [
        { label: 'minModel', value: 'Lowest tier allowed for this ticket', code: true },
        { label: 'maxModel', value: 'Highest tier allowed for this ticket', code: true },
        { label: 'Budget', value: 'Budget guardrail: set per ticket' },
      ],
      status: 'Ready to delegate',
    },
  },
  {
    id: 'spec',
    number: '02',
    title: 'Architecture, Spec & Execution Blueprint',
    description: (
      <>
        Using your repository&apos;s Code Graph, the Architect generates <code>spec.md</code>,{' '}
        <code>plan.md</code>, <code>tasks.md</code>, and an editable <strong>Execution Blueprint</strong>{' '}
        with File Scope Guardrails, per-role model routing, and calibrated USD cost before Plan Gate
        approval. For UI work, the Designer uses <code>ui-spec.md</code> to define design tokens,
        reusable components, and responsive layouts.
      </>
    ),
    contract: {
      you: 'Edit subtasks, file scope, or models in the Execution Blueprint before any code exists.',
      factory:
        'The Architect reads your Code Graph, computes blast radius, and compiles the Execution Blueprint under built-in Factory Constitutions (SOLID, DRY, zero placeholders). The Designer defines token and responsive rules in ui-spec.md.',
      artifacts: ['spec.md', 'plan.md', 'tasks.md', 'Execution Blueprint', 'ui-spec.md'],
      edge: {
        agent: 'Architect + Designer · model class routed by tier',
        gate: <><code>Execution Blueprint</code> + <code>File Scope Guardrails</code> at Plan Gate</>,
        vsOneshot: 'Exact subtasks, allowed files, and USD cost reviewed before code runs.',
      },
    },
    roles: ['Architect', 'Designer'],
    icon: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </>
    ),
    windowTitle: 'spec artifacts',
    screenshot: {
      src: '/assets/img/how/stage-02-spec.png',
      alt: 'asyncode.ai Spec/UI stage showing Architect mapping Code Graph blast radius into spec.md, plan.md, tasks.md and Designer producing ui-spec.md',
      caption: 'Architect and Designer publish spec.md, plan.md, tasks.md, and ui-spec.md from your Code Graph with per-stage token telemetry.',
      width: 1200,
      height: 750,
    },
    artifact: {
      kind: 'docs',
      documents: [
        {
          file: 'spec.md',
          lines: ['## Goal', 'Export filtered invoices as CSV', '## Acceptance criteria'],
        },
        {
          file: 'plan.md',
          lines: ['## Affected modules', 'Reuse the existing invoice filters', '## Test strategy'],
        },
        {
          file: 'tasks.md',
          lines: [
            '- [ ] Add export endpoint',
            '- [ ] Add export button',
            '- [ ] Cover with tests',
          ],
        },
        {
          file: 'ui-spec.md',
          lines: ['## States', 'Loading · Empty · Error', 'Button next to filters'],
        },
      ],
      footnote: 'Large multi-module requests can split into an Epic.',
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
    contract: {
      you: 'Optional: watch the live stream or steer an agent mid-flight.',
      factory: (
        <>
          Developers run subtasks in parallel <code>git worktree</code> sandboxes; typecheck and
          tests must pass.
        </>
      ),
      artifacts: ['git worktree', 'tested commits'],
      edge: {
        agent: 'Developers · parallel git worktrees',
        gate: <>Deterministic test gate before any LLM review</>,
        vsOneshot: 'Broken builds never reach review.',
      },
    },
    roles: ['Developer'],
    icon: (
      <>
        <path d="M6 3v12" />
        <circle cx={18} cy={6} r={3} />
        <circle cx={6} cy={18} r={3} />
        <path d="M18 9a9 9 0 0 1-9 9" />
      </>
    ),
    windowTitle: 'parallel worktrees',
    screenshot: {
      src: '/assets/img/how/stage-03-implement.png',
      alt: 'asyncode.ai Implementation view with Developer-1 executing subtasks inside an isolated git worktree and streaming the Deterministic Code Test Gate',
      caption: 'Developer agents implement subtasks in an isolated git worktree while streaming live reasoning and Deterministic Code Test Gate checks.',
      width: 1200,
      height: 750,
    },
    artifact: {
      kind: 'log',
      lines: [
        '$ git worktree add ../wt-api -b ticket/csv-export-api',
        '$ git worktree add ../wt-ui -b ticket/csv-export-ui',
        '[api] typecheck … passed',
        '[ui]  typecheck … passed',
        '[api] unit + integration tests … passed',
        '[ui]  unit tests … passed',
        '[merge] Git conflict detected … resolved',
        '✓ Worktrees ready for review',
      ],
    },
  },
  {
    id: 'merge',
    number: '04',
    title: 'Visual Audit, Review, Merge & Deploy',
    description: (
      <>
        UI work is visually audited on a live ephemeral environment; an independent Reviewer from
        another LLM family audits the PR until <code>APPROVED</code>. Preview live on{' '}
        <code>*.asyncode.dev</code>, merge, and ship through built-in Release Pipelines (staging to
        production via SSH, Webhook, or GitHub Actions) with Release Risk Cards, HTTP + Playwright
        Smoke Tests, and 1-click Rollback.
      </>
    ),
    contract: {
      you: 'Open the preview, merge, and approve staging-to-production release with 1-click Rollback.',
      factory:
        'Visual UI audit, cross-model review, Release Risk Card, Post-Deploy Smoke Tests, and Sentry incident correlation.',
      artifacts: ['APPROVED', '*.asyncode.dev', 'Release Risk Card', 'Smoke Tests'],
      edge: {
        agent: 'Reviewer · different LLM family + Release Pipeline',
        gate: <>Visual audit on <code>*.asyncode.dev</code> + HTTP &amp; Playwright Smoke Tests</>,
        vsOneshot: 'A second model reviews, Smoke Tests verify deploy, and 1-click Rollback protects prod.',
      },
    },
    roles: ['Designer', 'Reviewer'],
    icon: (
      <>
        <circle cx={6} cy={6} r={3} />
        <circle cx={18} cy={18} r={3} />
        <path d="M6 21V9a9 9 0 0 0 9 9" />
      </>
    ),
    windowTitle: 'review & merge',
    screenshot: {
      src: '/assets/img/how/stage-04-merge.png',
      alt: 'asyncode.ai Review and Merge view showing passing CI checks, visual UI audit, Cross-Model Reviewer APPROVED verdict, and Squash & Merge or Auto-merge controls',
      caption: 'Cross-Model Review verifies CI, visual audit on *.asyncode.dev, and mergeability — ready for one-click merge or Auto-merge.',
      width: 1200,
      height: 750,
    },
    artifact: {
      kind: 'verdict',
      reviewer: 'Independent Reviewer · from a different LLM family',
      verdict: 'APPROVED',
      checks: [
        'Visual UI audit on a live ephemeral environment',
        'Requested fixes applied',
        'Tests passing',
      ],
      previewUrl: 'https://<project>--<branch>.asyncode.dev',
      mergeLabel: 'Merge Pull Request',
      footnote: 'Or let auto-merge close the loop.',
    },
  },
];

export interface ConstitutionPrinciple {
  readonly id: string;
  readonly label: string;
  readonly isCode?: boolean;
}

export const FACTORY_CONSTITUTION_PRINCIPLES: readonly ConstitutionPrinciple[] = [
  { id: 'solid', label: 'SOLID' },
  { id: 'dry', label: 'DRY' },
  { id: 'kiss', label: 'KISS' },
  { id: 'yagni', label: 'YAGNI' },
  { id: 'zero-placeholder', label: 'Zero Placeholder Policy' },
  { id: 'regression-tests', label: 'Regression tests' },
  { id: 'project-constitution', label: '.specify/memory/constitution.md', isCode: true },
];

export type HowLoopStepId =
  | 'intake'
  | 'spec'
  | 'implementation'
  | 'quality-gate'
  | 'preview'
  | 'merge'
  | 'maintenance';

export interface HowLoopStep {
  readonly id: HowLoopStepId;
  readonly label: string;
  readonly description: ReactNode;
}

export const HOW_SDLC_LOOP: readonly HowLoopStep[] = [
  {
    id: 'intake',
    label: 'Intake',
    description: 'Scope one Feature Request or approve a PR chain with the AI Intake Assistant.',
  },
  {
    id: 'spec',
    label: 'Spec/UI',
    description: (
      <>
        Review <code>spec.md</code>, <code>plan.md</code>, <code>tasks.md</code> and, for UI work,{' '}
        <code>ui-spec.md</code>.
      </>
    ),
  },
  {
    id: 'implementation',
    label: 'Implementation',
    description: (
      <>
        Independent changes run in isolated <code>git worktree</code>s.
      </>
    ),
  },
  {
    id: 'quality-gate',
    label: 'Quality Gate',
    description: 'Tests must pass before a reviewer from another model family audits the diff.',
  },
  {
    id: 'preview',
    label: 'Preview',
    description: (
      <>
        Inspect the branch on a private <code>*.asyncode.dev</code> environment.
      </>
    ),
  },
  {
    id: 'merge',
    label: 'Merge & Deploy',
    description:
      'Merge and ship via Release Pipelines (SSH, Webhook, GitHub Actions) with Release Risk Cards, Smoke Tests, and 1-click Rollback.',
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    description:
      'Track production incidents (Sentry, SSH logs, Synthetic Monitoring), compare runs, and create a 1-click Fix FR. The loop starts again.',
  },
];

export interface HowPillar {
  readonly id: 'parallel-delivery' | 'multi-project' | 'closed-loop';
  readonly label: string;
  readonly title: string;
  readonly description: ReactNode;
  readonly icon: ReactNode;
}

export const HOW_PILLARS: readonly HowPillar[] = [
  {
    id: 'parallel-delivery',
    label: 'Isolated git worktrees',
    title: 'Parallel waves, not one terminal',
    description: (
      <>
        Independent modules run side by side in <code>git worktree</code> sandboxes; dependent
        tickets wait on <code>depends_on</code> and start once their parent merges.
      </>
    ),
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="8" r="2" />
        <path d="M6 8v8" />
        <path d="M18 10c0 4-6 3-10 6" />
      </>
    ),
  },
  {
    id: 'multi-project',
    label: 'GitHub · GitLab · local Git',
    title: 'Many projects, one control plane',
    description:
      'Run tickets across client repositories in parallel within your plan limits. Organization and project isolation plus RBAC keep each codebase separate.',
    icon: (
      <>
        <polygon points="12 3 21 8 12 13 3 8 12 3" />
        <polyline points="3 13 12 18 21 13" />
      </>
    ),
  },
  {
    id: 'closed-loop',
    label: 'Time Points · AI Telemetry Analyst',
    title: 'The loop continues after merge',
    description:
      'Evidence from each run flows back into intake: compare runs before and after a settings change and turn an insight into the next Feature Request.',
    icon: (
      <>
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10" />
      </>
    ),
  },
];
