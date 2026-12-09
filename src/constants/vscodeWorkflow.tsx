import type { ReactNode } from 'react';

export const VSCODE_SECTION_ID = 'vscode';
export const VSCODE_EYEBROW = 'VS CODE EXTENSION · MCP · CODE WIKI';
export const VSCODE_HEADING =
  'Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.';

export const VSCODE_LEAD: ReactNode = (
  <>
    Product owners delegate in the web panel while engineers stay in the editor they already use — no IDE
    switching and no <code>git stash</code>. The extension adds live file-collision protection,
    multi-project monitoring and a Code Wiki for onboarding to any repository.
  </>
);

export const VSCODE_FREE_URL = 'https://panel.asyncode.ai/en/register?plan=free';
export const VSCODE_DEMO_HREF = '#contact';
export const VSCODE_PRIMARY_CTA_LABEL = 'Start free ($0)';
export const VSCODE_SECONDARY_CTA_LABEL = 'Book a live demo';

export const VSCODE_PO_ROLE = 'Product Owner / Client (Web)';
export const VSCODE_ENGINEER_ROLE = 'Engineer / Tech Lead (VS Code)';

export type VscodeStepNumber = '01' | '02' | '03' | '04';
export type VscodeStepId = 'submit' | 'inspect' | 'execute' | 'review';

export interface VscodeBullet {
  readonly id: string;
  readonly content: ReactNode;
}

export interface VscodePanel {
  readonly role: string;
  readonly headline: string;
  readonly summary: ReactNode;
  readonly bullets: readonly VscodeBullet[];
}

export interface VscodeStep {
  readonly id: VscodeStepId;
  readonly number: VscodeStepNumber;
  readonly tabLabel: string;
  readonly title: string;
  readonly po: VscodePanel;
  readonly engineer: VscodePanel;
}

export const VSCODE_STEPS: readonly VscodeStep[] = [
  {
    id: 'submit',
    number: '01',
    tabLabel: 'PO submits',
    title: 'PO submits in Web',
    po: {
      role: VSCODE_PO_ROLE,
      headline: 'Describe the change in the web panel',
      summary: (
        <>
          The product owner talks to the <strong>AI Intake</strong> assistant, which turns the request into
          a structured ticket ready for delegation.
        </>
      ),
      bullets: [
        { id: 'intake', content: <>Chat with <strong>AI Intake</strong> in plain language</> },
        { id: 'attachments', content: <>Attach screenshots or paste a PRD</> },
        { id: 'delegate', content: <>Delegate the ticket — no IDE or Git knowledge needed</> },
      ],
    },
    engineer: {
      role: VSCODE_ENGINEER_ROLE,
      headline: 'The ticket appears in your editor',
      summary: (
        <>
          The new request shows up in the extension sidebar next to your local repositories, without
          leaving VS Code.
        </>
      ),
      bullets: [
        { id: 'sidebar', content: <>Incoming tickets listed per project in the sidebar</> },
        { id: 'dispatch', content: <>Delegate your own work with <code>Code Dispatch</code></> },
      ],
    },
  },
  {
    id: 'inspect',
    number: '02',
    tabLabel: 'Engineer checks',
    title: 'Engineer checks the spec',
    po: {
      role: VSCODE_PO_ROLE,
      headline: 'Product sees the engineer’s feedback',
      summary: (
        <>
          Replies from the engineer land in the same ticket thread, so questions and answers stay in one
          place.
        </>
      ),
      bullets: [
        { id: 'thread', content: <>Reply notifications in the ticket thread</> },
        { id: 'swap-visible', content: <>Agent changes are visible in the ticket history</> },
      ],
    },
    engineer: {
      role: VSCODE_ENGINEER_ROLE,
      headline: 'Review the generated spec, read-only',
      summary: (
        <>
          Open <code>spec.md</code> and <code>ui-spec.md</code> as read-only documents and decide whether
          the plan matches your intent before any code is written.
        </>
      ),
      bullets: [
        { id: 'specs', content: <>Inspect <code>spec.md</code> and <code>ui-spec.md</code> without risk of editing</> },
        { id: 'reply', content: <><strong>Reply</strong> to the ticket with corrections</> },
        { id: 'swap', content: <><strong>Swap Agent</strong> to rerun with a different one</> },
      ],
    },
  },
  {
    id: 'execute',
    number: '03',
    tabLabel: 'Cloud executes',
    title: 'Cloud executes & verifies',
    po: {
      role: VSCODE_PO_ROLE,
      headline: 'Follow progress in the browser',
      summary: (
        <>
          The web panel shows the same run as it happens, so product always knows what stage the ticket is
          in.
        </>
      ),
      bullets: [
        { id: 'status', content: <>Live status for every stage of the run</> },
        { id: 'no-blocking', content: <>No waiting on a developer machine</> },
      ],
    },
    engineer: {
      role: VSCODE_ENGINEER_ROLE,
      headline: 'Isolated worktree, live stream',
      summary: (
        <>
          The cloud agent works in an isolated git worktree and verifies the result while the log streams
          to the editor over <code>SSE</code>.
        </>
      ),
      bullets: [
        { id: 'worktree', content: <>Isolated <code>git worktree</code> — your local branch stays untouched</> },
        { id: 'sse', content: <>Live <code>SSE</code> log stream in VS Code</> },
        { id: 'radar', content: <><strong>File-Collision Radar</strong> flags files you are editing locally</> },
      ],
    },
  },
  {
    id: 'review',
    number: '04',
    tabLabel: 'Review & merge',
    title: 'Review, preview, merge',
    po: {
      role: VSCODE_PO_ROLE,
      headline: 'Accept on a live preview',
      summary: (
        <>
          Product opens the preview deployed on a <code>*.asyncode.dev</code> subdomain and approves the
          result in the browser.
        </>
      ),
      bullets: [
        { id: 'preview', content: <>Click through the <code>*.asyncode.dev</code> preview</> },
        { id: 'approve', content: <>Approve or request another iteration</> },
      ],
    },
    engineer: {
      role: VSCODE_ENGINEER_ROLE,
      headline: 'Diff, then merge or take over',
      summary: (
        <>
          Review the change as a virtual diff served from <code>asyncode-worktree://</code> — no checkout
          required.
        </>
      ),
      bullets: [
        { id: 'diff', content: <>Virtual Diff over <code>asyncode-worktree://</code></> },
        { id: 'merge', content: <><strong>Merge PR</strong> straight from the editor</> },
        { id: 'takeover', content: <><strong>Checkout in New Local Worktree</strong> to continue by hand</> },
      ],
    },
  },
];

export type VscodeCardId =
  | 'zero-git-stash'
  | 'five-second-delegation'
  | 'collision-protection'
  | 'multi-project-cockpit'
  | 'code-wiki'
  | 'ai-stack';

export interface VscodeCapabilityCard {
  readonly id: VscodeCardId;
  readonly title: string;
  readonly subtitle: string;
  readonly description: ReactNode;
  /** SVG geometry rendered inside <StrokeIcon> (24×24 viewBox). */
  readonly icon: ReactNode;
}

export const VSCODE_CARDS: readonly VscodeCapabilityCard[] = [
  {
    id: 'zero-git-stash',
    title: 'ZERO GIT STASH',
    subtitle: 'Virtual Diffs & 1-Click Worktree Takeover',
    description: (
      <>
        Inspect agent changes as virtual diffs, then take over in a new local worktree with one click — your
        current work is never stashed or disturbed.
      </>
    ),
    icon: (
      <>
        <circle cx="6" cy="5" r="2" />
        <circle cx="6" cy="19" r="2" />
        <circle cx="18" cy="9" r="2" />
        <path d="M6 7v10" />
        <path d="M18 11c0 4-6 3-12 6" />
      </>
    ),
  },
  {
    id: 'five-second-delegation',
    title: '5-SECOND DELEGATION',
    subtitle: 'Code Dispatch & Unified Intake Chat',
    description: (
      <>
        Press <code>Cmd+Alt+A</code> / <code>Ctrl+Alt+A</code> to open Code Dispatch, or use the Unified
        Intake Chat to hand work to the cloud without leaving the editor.
      </>
    ),
    icon: (
      <>
        <path d="M13 3 5 13h6l-1 8 8-10h-6l1-8z" />
      </>
    ),
  },
  {
    id: 'collision-protection',
    title: 'COLLISION PROTECTION',
    subtitle: 'Live File-Collision Radar',
    description: (
      <>
        The radar warns you when a cloud run and your local edits touch the same file, before a merge
        conflict can happen.
      </>
    ),
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
        <path d="M12 12 18 6" />
      </>
    ),
  },
  {
    id: 'multi-project-cockpit',
    title: 'MULTI-PROJECT COCKPIT',
    subtitle: 'Monitor Remote & Local Repos Together',
    description: (
      <>
        Track tickets and runs across every connected project, alongside your local repositories, in a
        single view.
      </>
    ),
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
    title: 'CODE WIKI & CODEBASE Q&A',
    subtitle: 'DeepWiki-Style Onboarding',
    description: (
      <>
        Browse generated documentation at <code>asyncode-wiki://</code>, ask questions about the codebase,
        see the blast radius of a change, and turn an Insight into a new FR.
      </>
    ),
    icon: (
      <>
        <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z" />
        <path d="M4 19a2 2 0 0 1 2-2h13" />
        <path d="M9 8h6" />
      </>
    ),
  },
  {
    id: 'ai-stack',
    title: 'WORKS WITH YOUR AI STACK',
    subtitle: 'Companion MCP Server',
    description: (
      <>
        <code>@sfaas/mcp-server</code> exposes 7 stdio tools to Copilot Chat, Cursor, Windsurf, Claude Code
        and Antigravity.
      </>
    ),
    icon: (
      <>
        <polyline points="8 8 4 12 8 16" />
        <polyline points="16 8 20 12 16 16" />
        <path d="M14 5l-4 14" />
      </>
    ),
  },
];
