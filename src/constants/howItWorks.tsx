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
      'Connect your GitHub, GitLab or local Git repository, set model and budget guardrails, and submit a feature request—optionally refining scope and attaching screenshots with the built-in AI intake assistant.',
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
      alt: 'asyncode.ai panel showing the Feature Requests board and AI Assistant drafting a new onboarding walkthrough ticket with SpecKit auto-tiering',
      caption: 'AI Intake Assistant turns plain-language requirements into a structured Feature Request draft.',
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
    title: 'Architecture, Spec & UI Contract',
    description: (
      <>
        Using your repository&apos;s Code Graph, the Architect generates <code>spec.md</code>,{' '}
        <code>plan.md</code>, and atomic <code>tasks.md</code>. For UI work, the Designer uses{' '}
        <code>ui-spec.md</code> to define design tokens, reusable components, and responsive layouts.
        Large multi-module requests can split into an Epic automatically.
      </>
    ),
    contract: {
      you: 'Read and accept the plan before any code exists.',
      factory:
        'The Architect reads your Code Graph and applies built-in Factory Constitutions (SOLID, DRY, zero placeholders). The Designer documents token rules, component usage, and how layouts adapt across screen sizes.',
      artifacts: ['spec.md', 'plan.md', 'tasks.md', 'ui-spec.md'],
      edge: {
        agent: 'Architect + Designer · model class routed by tier',
        gate: <><code>Code Graph</code> + <code>ui-spec.md</code> contract</>,
        vsOneshot: 'A reviewed plan exists before any code.',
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
      alt: 'asyncode.ai stage history showing Architect generating spec.md, plan.md, tasks.md and Designer producing the ui-spec.md contract',
      caption: 'Architect (Claude Opus) and Designer (Claude Sonnet) publish spec.md, plan.md, tasks.md, and ui-spec.md with per-stage token telemetry.',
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
      alt: 'asyncode.ai live implementation view with Developer-1 running in an isolated git worktree and streaming the Deterministic Code Test Gate in the Live Reasoning Terminal',
      caption: 'Developer-1 (GPT-6.2 Sol) implements subtasks in an isolated git worktree while streaming live reasoning and Deterministic Code Test Gate checks.',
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
    title: 'Visual Audit, Cross-Model Review & Merge',
    description: (
      <>
        UI work is visually audited on a live ephemeral environment; an independent Reviewer from
        another LLM family audits the PR and triggers automated fixes until <code>APPROVED</code>.
        Preview live on <code>*.asyncode.dev</code> and merge with one click—or let auto-merge close
        the loop.
      </>
    ),
    contract: {
      you: 'Open the preview and merge with one click.',
      factory: 'Visual UI audit plus cross-model review with automated fix loops.',
      artifacts: ['APPROVED', '*.asyncode.dev', 'per-step cost log'],
      edge: {
        agent: 'Reviewer · different LLM family than the Developer',
        gate: <>Visual audit on a live <code>*.asyncode.dev</code> preview</>,
        vsOneshot: 'A second model reviews, not the author; fix loops capped at 2.',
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
      alt: 'asyncode.ai Pull Request #84 panel showing GitHub Gates Passed, CI checks 3/3, AI Reviewer VERDICT APPROVED, and Squash & Merge / Auto-merge controls',
      caption: 'Cross-Model Review (GPT-6.2 Astra) verifies CI, visual audit, and mergeability—ready for one-click merge or Auto-merge.',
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

export interface HowPillar {
  readonly id: 'multi-model' | 'optimised-setup' | 'tune-with-ai';
  readonly label: string;
  readonly title: string;
  readonly description: ReactNode;
  readonly icon: ReactNode;
}

export const HOW_PILLARS: readonly HowPillar[] = [
  {
    id: 'multi-model',
    label: 'Claude · GPT · Gemini',
    title: 'Specialist agents, routed by complexity',
    description: (
      <>
        Claude · GPT · Gemini — each Feature Request is routed by complexity 1–10. The Reviewer always comes from a different LLM family than the Developer.
      </>
    ),
    icon: (
      <>
        {/* routing nodes icon */}
        <path d="M6 3v12" />
        <circle cx={18} cy={6} r={3} />
        <circle cx={6} cy={18} r={3} />
        <path d="M18 9a9 9 0 0 1-9 9" />
      </>
    ),
  },
  {
    id: 'optimised-setup',
    label: 'Zero-config defaults',
    title: 'Optimised setup from day one',
    description: (
      <>
        Default agent pools and best modes picked for you: SpecKit Fast-Track, Spec Lite or Full Spec. 2-loop fix caps and budget guardrails. CLI-first, automatic API fallback.
      </>
    ),
    icon: (
      <>
        {/* sliders icon */}
        <line x1="4" y1="21" x2="4" y2="14" />
        <line x1="4" y1="10" x2="4" y2="3" />
        <line x1="12" y1="21" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12" y2="3" />
        <line x1="20" y1="21" x2="20" y2="16" />
        <line x1="20" y1="12" x2="20" y2="3" />
        <line x1="1" y1="14" x2="7" y2="14" />
        <line x1="9" y1="8" x2="15" y2="8" />
        <line x1="17" y1="16" x2="23" y2="16" />
      </>
    ),
  },
  {
    id: 'tune-with-ai',
    label: 'AI Assistant + Telemetry Analyst',
    title: 'Tweak settings with AI',
    description: (
      <>
        The AI Assistant and AI Telemetry Analyst convert cost, model and quality recommendations into ready Feature Requests or settings changes.
      </>
    ),
    icon: (
      <>
        {/* spark icon */}
        <path d="M12 2v6" />
        <path d="M12 16v6" />
        <path d="M2 12h6" />
        <path d="M16 12h6" />
        <path d="m19 9-4 4" />
        <path d="m9 11-4-4" />
        <path d="m15 9-3 3" />
        <path d="m9 15 3-3" />
      </>
    ),
  },
];
