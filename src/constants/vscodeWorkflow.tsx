import type { ReactNode } from 'react';

export type VsCodeStepId = 'submit' | 'supervise' | 'execute' | 'review';

export type VsCodeStepNumber = '01' | '02' | '03' | '04';

export type VsCodeRowTone = 'default' | 'warning' | 'success';

export interface VsCodeSurfaceRow {
  readonly label: string;
  readonly detail: ReactNode;
  readonly tone?: VsCodeRowTone;
}

export interface VsCodeSurfacePane {
  readonly windowTitle: string;
  readonly title: string;
  readonly summary: string;
  /** Exactly three rows per window keeps every step the same height. */
  readonly rows: readonly [VsCodeSurfaceRow, VsCodeSurfaceRow, VsCodeSurfaceRow];
  readonly chips: readonly string[];
}

export interface VsCodeWorkflowStep {
  readonly id: VsCodeStepId;
  readonly number: VsCodeStepNumber;
  readonly label: string;
  readonly description: string;
  readonly syncDirection: string;
  readonly syncText: string;
  readonly web: VsCodeSurfacePane;
  readonly vscode: VsCodeSurfacePane;
}

export interface VsCodeCapabilityCard {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: ReactNode;
  readonly chips: readonly string[];
  /** Child nodes for `StrokeIcon` (24×24 viewBox). */
  readonly icon: ReactNode;
}

export const VSCODE_STEPS_ARIA_LABEL = 'Dual-surface workflow steps';

export const VSCODE_SURFACE_ROLES = {
  web: { role: 'Product Owner / Client (Web)', note: 'Web panel' },
  vscode: { role: 'Engineer / Tech Lead (VS Code)', note: 'VS Code' },
} as const;

export const VSCODE_WORKFLOW_STEPS: readonly VsCodeWorkflowStep[] = [
  {
    id: 'submit',
    number: '01',
    label: 'PO submits in Web',
    description: 'A PO describes it. Engineers see it at once.',
    syncDirection: 'Web → VS Code',
    syncText: 'The approved request appears in the engineer’s sidebar.',
    web: {
      windowTitle: 'New Feature Request',
      title: 'Describe the outcome, not the code',
      summary:
        'AI Intake turns plain language, screenshots, or a full PRD into a scoped request.',
      rows: [
        { label: 'Request', detail: '“Let customers export invoices as CSV.”' },
        {
          label: 'Attachments',
          detail: (
            <>
              <code>invoices-mockup.png</code>, <code>prd.md</code>
            </>
          ),
        },
        { label: 'Scope', detail: 'Confirmed by the Product Owner', tone: 'success' },
      ],
      chips: ['AI Intake', 'Screenshots', 'PRD'],
    },
    vscode: {
      windowTitle: 'Multi-Project Cockpit',
      title: 'The task is already in your sidebar',
      summary: 'The full context arrives with it, so there is no browser tab to keep open.',
      rows: [
        { label: 'Request', detail: 'CSV export for invoices' },
        { label: 'Context', detail: 'Brief, screenshot, and PRD attached' },
        { label: 'Status', detail: 'Ready for spec' },
      ],
      chips: ['Full context attached'],
    },
  },
  {
    id: 'supervise',
    number: '02',
    label: 'Engineer checks the spec',
    description: 'Read the spec. Correct course before code.',
    syncDirection: 'Web ↔ VS Code',
    syncText: 'Replies from both sides land in one shared task thread.',
    web: {
      windowTitle: 'Task thread',
      title: 'Answer questions in plain language',
      summary: 'The PO follows progress and unblocks the agent without reading a line of code.',
      rows: [
        {
          label: 'Needs input',
          detail: <code>awaiting_user_input</code>,
          tone: 'warning',
        },
        { label: 'Question', detail: '“Should exports include archived invoices?”' },
        { label: 'PO reply', detail: '“Yes, with a status column.”' },
      ],
      chips: ['Shared thread'],
    },
    vscode: {
      windowTitle: 'spec.md (read-only)',
      title: 'Read the plan before code is written',
      summary: 'Specs open as read-only editor tabs. Reply to the agent or swap it on the spot.',
      rows: [
        { label: 'Spec', detail: <code>spec.md</code> },
        { label: 'UI contract', detail: <code>ui-spec.md</code> },
        { label: 'Your reply', detail: '“Reuse our existing table export helper.”' },
      ],
      chips: ['Reply', 'Swap Agent'],
    },
  },
  {
    id: 'execute',
    number: '03',
    label: 'Cloud executes & verifies',
    description: 'Agents build and test in an isolated worktree.',
    syncDirection: 'Cloud → Web + VS Code',
    syncText: 'Both sides watch the same run, live.',
    web: {
      windowTitle: 'Live progress',
      title: 'See progress without asking for it',
      summary:
        'Each stage updates live while agents build and automated tests check the result.',
      rows: [
        { label: 'Spec', detail: 'Approved', tone: 'success' },
        { label: 'Build', detail: 'In progress' },
        { label: 'Tests', detail: 'Run next' },
      ],
      chips: ['Live status', 'Automated test gate'],
    },
    vscode: {
      windowTitle: 'Agent stream',
      title: 'Agents work. Your files stay put.',
      summary: 'Cloud agents run in their own worktree. The radar warns you when edits overlap.',
      rows: [
        {
          label: 'Workspace',
          detail: (
            <>
              Isolated <code>git worktree</code>
            </>
          ),
        },
        {
          label: 'Stream',
          detail: (
            <>
              Live over <code>SSE</code>
            </>
          ),
        },
        {
          label: 'Collision',
          detail: (
            <>
              <code>src/invoices/export.ts</code> also has local edits
            </>
          ),
          tone: 'warning',
        },
      ],
      chips: ['File-Collision Radar', 'Zero git stash'],
    },
  },
  {
    id: 'review',
    number: '04',
    label: 'Review, preview & merge',
    description: 'Try the preview. Read the diff. Ship.',
    syncDirection: 'Web ↔ VS Code',
    syncText: 'The PO accepts the result. The engineer merges it.',
    web: {
      windowTitle: 'Preview',
      title: 'Try the real feature, then sign off',
      summary:
        'Every branch gets a running preview, so acceptance is a click-through, not a guess.',
      rows: [
        { label: 'Preview', detail: <code>*.asyncode.dev</code> },
        { label: 'Check', detail: 'CSV export includes the status column' },
        { label: 'Sign-off', detail: 'Accepted by the Product Owner', tone: 'success' },
      ],
      chips: ['Live preview'],
    },
    vscode: {
      windowTitle: 'Virtual Diff (read-only)',
      title: 'Review, then merge or take over',
      summary: 'Inspect the change without touching your branch. Merge it, or continue locally.',
      rows: [
        { label: 'Diff', detail: <code>asyncode-worktree://</code> },
        { label: 'Preview', detail: <code>*.asyncode.dev</code> },
        { label: 'Local work', detail: 'Untouched, no git stash', tone: 'success' },
      ],
      chips: ['Merge PR', 'Checkout in New Local Worktree'],
    },
  },
];

export const VSCODE_CAPABILITIES: readonly VsCodeCapabilityCard[] = [
  {
    id: 'virtual-diffs',
    eyebrow: 'ZERO GIT STASH',
    title: 'Virtual Diffs & 1-Click Worktree Takeover',
    description: (
      <>
        Review agent changes as read-only <code>asyncode-worktree://</code> diffs. To continue by
        hand, choose <strong>Checkout in New Local Worktree</strong>. Your uncommitted work stays
        untouched.
      </>
    ),
    chips: ['Read-only diffs', '1-click takeover'],
    icon: (
      <>
        <circle cx="6" cy="6" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
        <path d="M6 8.5V21" />
        <path d="M11 6h4a3 3 0 0 1 3 3v6.5" />
      </>
    ),
  },
  {
    id: 'code-dispatch',
    eyebrow: '5-SECOND DELEGATION',
    title: 'Code Dispatch & Unified Intake Chat',
    description: (
      <>
        Select code, press <code>Cmd+Alt+A</code> or <code>Ctrl+Alt+A</code>, and send it as a
        task. Or scope the work first in Unified Intake Chat.
      </>
    ),
    chips: ['Any editor selection', 'Chat in VS Code'],
    icon: (
      <>
        <path d="M21 3 10 14" />
        <path d="M21 3l-7 18-4-7-7-4 18-7z" />
      </>
    ),
  },
  {
    id: 'collision-radar',
    eyebrow: 'COLLISION PROTECTION',
    title: 'Live File-Collision Radar',
    description: (
      <>
        Get a warning over <code>SSE</code> when a cloud agent edits a file you have changed
        locally, before it becomes a merge conflict.
      </>
    ),
    chips: ['Live SSE alerts', 'Uncommitted files'],
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 12l6.4-6.4" />
      </>
    ),
  },
  {
    id: 'cockpit',
    eyebrow: 'MULTI-PROJECT COCKPIT',
    title: 'Monitor Remote & Local Repos Together',
    description:
      'Follow Feature Requests, pipeline stages, and agent streams for cloud and local repositories in one VS Code sidebar.',
    chips: ['Remote + local', 'One sidebar'],
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16" />
        <path d="M13 9h4" />
        <path d="M13 13h4" />
      </>
    ),
  },
  {
    id: 'code-wiki',
    eyebrow: 'CODE WIKI & CODEBASE Q&A',
    title: 'DeepWiki-Style Onboarding',
    description: (
      <>
        Browse architecture at <code>asyncode-wiki://</code>, check the blast-radius of a change,
        and ask questions about your code. Turn any answer into a task.
      </>
    ),
    chips: ['Blast-radius', 'Codebase Q&A', 'Insight → FR'],
    icon: (
      <>
        <path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z" />
        <path d="M12 6.5v14" />
      </>
    ),
  },
  {
    id: 'mcp',
    eyebrow: 'WORKS WITH YOUR AI STACK',
    title: 'Companion MCP Server',
    description: (
      <>
        <code>@sfaas/mcp-server</code> brings asyncode.ai to the assistants you already use
        through 7 stdio tools.
      </>
    ),
    chips: ['7 stdio tools', 'Copilot Chat', 'Cursor', 'Windsurf', 'Claude Code', 'Antigravity'],
    icon: (
      <>
        <path d="M9 3v5" />
        <path d="M15 3v5" />
        <path d="M6 8h12v3a6 6 0 0 1-12 0V8z" />
        <path d="M12 17v4" />
      </>
    ),
  },
];
