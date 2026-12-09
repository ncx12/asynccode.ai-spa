import type { ReactNode } from 'react';

export type VsCodeStepId = 'submit' | 'inspect' | 'execute' | 'review';

export type VsCodeStepNumber = '01' | '02' | '03' | '04';

export type VsCodeSurfaceId = 'web' | 'vscode';

export type VsCodeCapabilityId =
  | 'zero-git-stash'
  | 'five-second-delegation'
  | 'collision-protection'
  | 'multi-project-cockpit'
  | 'code-wiki'
  | 'ai-stack';

export interface VsCodeSurfaceItem {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
}

export interface VsCodeSurfacePane {
  readonly surface: VsCodeSurfaceId;
  readonly role: string;
  readonly title: string;
  readonly items: readonly VsCodeSurfaceItem[];
}

export interface VsCodeWorkflowStep {
  readonly id: VsCodeStepId;
  readonly number: VsCodeStepNumber;
  readonly title: string;
  readonly summary: string;
  readonly web: VsCodeSurfacePane;
  readonly vscode: VsCodeSurfacePane;
}

export interface VsCodeCapabilityCard {
  readonly id: VsCodeCapabilityId;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: ReactNode;
  readonly chips: readonly string[];
  /** Child nodes for `StrokeIcon` (24×24 viewBox, 1.5 stroke). */
  readonly icon: ReactNode;
}

export const VSCODE_SURFACE_ROLES: Readonly<Record<VsCodeSurfaceId, string>> = {
  web: 'Product Owner / Client (Web)',
  vscode: 'Engineer / Tech Lead (VS Code)',
};

export const VSCODE_WORKFLOW_STEPS: readonly VsCodeWorkflowStep[] = [
  {
    id: 'submit',
    number: '01',
    title: 'Product Owner submits in the browser',
    summary:
      'Intent enters through the web panel. No ticket grooming, no IDE required on the product side.',
    web: {
      surface: 'web',
      role: VSCODE_SURFACE_ROLES.web,
      title: 'Describe it, drop it, send it',
      items: [
        {
          id: 'intake',
          label: 'AI Intake',
          content:
            'Write a sentence, attach screenshots, or paste a full PRD. The repo-aware Assistant turns it into a scoped Feature Request.',
        },
        {
          id: 'approve',
          label: 'Approve',
          content: 'Review the generated draft and approve it in one click.',
        },
      ],
    },
    vscode: {
      surface: 'vscode',
      role: VSCODE_SURFACE_ROLES.vscode,
      title: 'The request appears in your editor',
      items: [
        {
          id: 'queue',
          label: 'Task queue',
          content:
            'The new Feature Request shows up in the extension sidebar next to your local repositories. Nothing to refresh, nothing to switch.',
        },
      ],
    },
  },
  {
    id: 'inspect',
    number: '02',
    title: 'Engineer checks the spec, read-only',
    summary:
      'Technical leads see exactly what the agents will build and can step in before any code is written.',
    web: {
      surface: 'web',
      role: VSCODE_SURFACE_ROLES.web,
      title: 'Answer questions when asked',
      items: [
        {
          id: 'status',
          label: 'Status',
          content: (
            <>
              If the agents need a decision, the task moves to <code>awaiting_user_input</code>{' '}
              and the Product Owner answers in the panel.
            </>
          ),
        },
      ],
    },
    vscode: {
      surface: 'vscode',
      role: VSCODE_SURFACE_ROLES.vscode,
      title: 'Read the contract, then steer',
      items: [
        {
          id: 'specs',
          label: 'Read-only specs',
          content: (
            <>
              Open <code>spec.md</code> and <code>ui-spec.md</code> straight from the sidebar.
              Nothing is checked out and your working tree stays untouched.
            </>
          ),
        },
        {
          id: 'steer',
          label: 'Reply / Swap Agent',
          content:
            'Reply to a clarifying question or swap the agent on a task without leaving VS Code.',
        },
      ],
    },
  },
  {
    id: 'execute',
    number: '03',
    title: 'Cloud executes and verifies in isolation',
    summary:
      'Agents work away from your machine, while the extension streams progress and watches for overlaps.',
    web: {
      surface: 'web',
      role: VSCODE_SURFACE_ROLES.web,
      title: 'Follow progress live',
      items: [
        {
          id: 'progress',
          label: 'Live progress',
          content:
            'Watch the task move through implementation, verification, and review without asking for a status update.',
        },
      ],
    },
    vscode: {
      surface: 'vscode',
      role: VSCODE_SURFACE_ROLES.vscode,
      title: 'Isolated worktree, live signals',
      items: [
        {
          id: 'worktree',
          label: 'Isolated execution',
          content: (
            <>
              Every task runs in its own <code>git worktree</code>, so your local branch is never
              touched while agents work.
            </>
          ),
        },
        {
          id: 'stream',
          label: 'Live stream',
          content: (
            <>
              Logs and status arrive over <code>SSE</code> directly in the extension.
            </>
          ),
        },
        {
          id: 'radar',
          label: 'Collision protection',
          content: (
            <>
              The <code>File-Collision Radar</code> warns you when a file you are editing is also
              being changed by a running task.
            </>
          ),
        },
      ],
    },
  },
  {
    id: 'review',
    number: '04',
    title: 'Review the diff and merge, or take over',
    summary:
      'Finish in the same editor you already use: inspect the result, preview it, then merge or continue by hand.',
    web: {
      surface: 'web',
      role: VSCODE_SURFACE_ROLES.web,
      title: 'Preview and accept',
      items: [
        {
          id: 'preview',
          label: 'Live preview',
          content: (
            <>
              Open the running build on a <code>*.asyncode.dev</code> preview URL to confirm the
              change looks right.
            </>
          ),
        },
      ],
    },
    vscode: {
      surface: 'vscode',
      role: VSCODE_SURFACE_ROLES.vscode,
      title: 'Diff, merge, or check out',
      items: [
        {
          id: 'diff',
          label: 'Virtual Diff',
          content: (
            <>
              Review changes through <code>asyncode-worktree://</code> virtual diffs, with no
              checkout and no stash.
            </>
          ),
        },
        {
          id: 'merge',
          label: 'Merge',
          content: (
            <>
              Happy with it? Click <code>Merge PR</code>.
            </>
          ),
        },
        {
          id: 'takeover',
          label: 'Take over',
          content: (
            <>
              Want to keep going by hand? Use <code>Checkout in New Local Worktree</code> to
              continue from the exact agent state.
            </>
          ),
        },
      ],
    },
  },
];

export const VSCODE_CAPABILITIES: readonly VsCodeCapabilityCard[] = [
  {
    id: 'zero-git-stash',
    eyebrow: 'ZERO GIT STASH',
    title: 'Virtual Diffs & 1-Click Worktree Takeover',
    description:
      'Inspect any task as a virtual diff without touching your branch. When you want to continue manually, take over in a fresh local worktree.',
    chips: ['Virtual Diffs', 'No stash, no checkout', '1-click takeover'],
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="9" r="2" />
        <path d="M6 8v8" />
        <path d="M18 11c0 4-6 3-10.5 5.5" />
      </>
    ),
  },
  {
    id: 'five-second-delegation',
    eyebrow: '5-SECOND DELEGATION',
    title: 'Code Dispatch & Unified Intake Chat',
    description: (
      <>
        Hand work to the cloud from where you are. Press <kbd>Cmd+Alt+A</kbd> on macOS or{' '}
        <kbd>Ctrl+Alt+A</kbd> on Windows and Linux, then describe the task in the unified intake
        chat.
      </>
    ),
    chips: ['Code Dispatch', 'Unified Intake Chat', 'Cmd+Alt+A / Ctrl+Alt+A'],
    icon: (
      <>
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
      </>
    ),
  },
  {
    id: 'collision-protection',
    eyebrow: 'COLLISION PROTECTION',
    title: 'Live File-Collision Radar',
    description:
      'See when a file you are editing is also being changed by a running task, before it turns into a merge conflict.',
    chips: ['Live file overlap alerts', 'Local edits vs. cloud tasks'],
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
        <path d="M12 12 19 5" />
      </>
    ),
  },
  {
    id: 'multi-project-cockpit',
    eyebrow: 'MULTI-PROJECT COCKPIT',
    title: 'Monitor Remote & Local Repos Together',
    description:
      'Track cloud tasks and your local repositories in a single sidebar, across every project you work on.',
    chips: ['Remote + local', 'One sidebar', 'Many projects'],
    icon: (
      <>
        <rect x="3" y="4" width="8" height="7" rx="1" />
        <rect x="13" y="4" width="8" height="7" rx="1" />
        <rect x="3" y="13" width="8" height="7" rx="1" />
        <rect x="13" y="13" width="8" height="7" rx="1" />
      </>
    ),
  },
  {
    id: 'code-wiki',
    eyebrow: 'CODE WIKI & CODEBASE Q&A',
    title: 'DeepWiki-Style Onboarding',
    description: (
      <>
        Browse an auto-generated wiki of your repository through <code>asyncode-wiki://</code>,
        ask questions about the codebase, check the blast radius of a change, and turn an Insight
        into a Feature Request (Insight → FR).
      </>
    ),
    chips: ['asyncode-wiki://', 'Codebase Q&A', 'Blast-radius', 'Insight → FR'],
    icon: (
      <>
        <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" />
        <path d="M4 21h15" />
        <path d="M9 8h6" />
        <path d="M9 12h4" />
      </>
    ),
  },
  {
    id: 'ai-stack',
    eyebrow: 'WORKS WITH YOUR AI STACK',
    title: 'Companion MCP Server',
    description: (
      <>
        <code>@sfaas/mcp-server</code> exposes 7 stdio tools, so the AI assistant you already
        use can delegate and monitor tasks: Copilot Chat, Cursor, Windsurf, Claude Code, and
        Antigravity.
      </>
    ),
    chips: ['@sfaas/mcp-server', '7 stdio tools', 'Copilot Chat', 'Cursor', 'Windsurf', 'Claude Code', 'Antigravity'],
    icon: (
      <>
        <path d="M9 3v4" />
        <path d="M15 3v4" />
        <path d="M7 7h10v4a5 5 0 0 1-10 0V7Z" />
        <path d="M12 16v5" />
      </>
    ),
  },
];
