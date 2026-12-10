import type { ReactNode } from 'react';

export const VSCODE_SECTION_ID = 'vscode';
export const VSCODE_EYEBROW = 'VS CODE EXTENSION · MCP · CODE WIKI';
export const VSCODE_HEADING =
  'Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.';

export const VSCODE_LEAD: ReactNode = (
  <>
    No IDE switching and zero <code>git stash</code>. Get live file-collision protection, work across
    multiple cloud and local projects from one window, and explore any codebase with the built-in
    Code Wiki.
  </>
);

export const VSCODE_EXTENSION_ID = 'asyncode.asyncode-vscode';
export const VSCODE_INSTALL_COMMAND = `ext install ${VSCODE_EXTENSION_ID}`;
export const VSCODE_MARKETPLACE_CTA_LABEL = 'Install from VS Code Marketplace';
export const VSCODE_INSTALL_HINT = 'Or press Cmd+P / Ctrl+P in VS Code and run:';

export const VSCODE_FREE_URL = 'https://panel.asyncode.ai/en/register?plan=free';
export const VSCODE_DEMO_HREF = '#contact';
export const VSCODE_PRIMARY_CTA_LABEL = 'Start free ($0)';
export const VSCODE_SECONDARY_CTA_LABEL = 'Book a live demo';

export const VSCODE_PO_ROLE = 'Product Owner / Client (Web)';
export const VSCODE_ENGINEER_ROLE = 'Engineer / Tech Lead (VS Code)';
export const VSCODE_SPLIT_NOTE = 'Illustrative views of the web panel and the VS Code extension.';

export type VscodeStepNumber = '01' | '02' | '03' | '04';
export type VscodeStatusTone = 'success' | 'warning' | 'info';

export type VscodeSurfaceRow =
  | { readonly kind: 'text'; readonly content: ReactNode }
  | { readonly kind: 'file'; readonly name: string; readonly badge?: string }
  | { readonly kind: 'status'; readonly tone: VscodeStatusTone; readonly label: string }
  | { readonly kind: 'action'; readonly labels: readonly string[] };

export interface VscodeSurface {
  readonly title: string;
  readonly rows: readonly VscodeSurfaceRow[];
}

export interface VscodeStep {
  readonly number: VscodeStepNumber;
  readonly tabLabel: string;
  readonly summary: ReactNode;
  readonly web: VscodeSurface;
  readonly vscode: VscodeSurface;
}

const web = (rows: readonly VscodeSurfaceRow[]): VscodeSurface => ({ title: VSCODE_PO_ROLE, rows });
const editor = (rows: readonly VscodeSurfaceRow[]): VscodeSurface => ({
  title: VSCODE_ENGINEER_ROLE,
  rows,
});

export const VSCODE_STEPS: readonly VscodeStep[] = [
  {
    number: '01',
    tabLabel: 'Submit the work',
    summary: 'Product describes the outcome in the browser. Engineering sees it without leaving the editor.',
    web: web([
      { kind: 'text', content: 'Describe the change to AI Intake in plain language.' },
      { kind: 'file', name: 'checkout-flow.png' },
      { kind: 'file', name: 'product-requirements.md' },
      { kind: 'action', labels: ['Approve Feature Request'] },
    ]),
    vscode: editor([
      { kind: 'status', tone: 'info', label: 'New task received' },
      { kind: 'text', content: 'The task appears live in the sidebar.' },
      { kind: 'text', content: 'Your local branch and open files stay untouched.' },
    ]),
  },
  {
    number: '02',
    tabLabel: 'Check the spec',
    summary:
      'Product follows the plan and answers questions. The engineer checks the technical direction before code is written.',
    web: web([
      { kind: 'status', tone: 'info', label: 'Specification in progress' },
      { kind: 'text', content: 'Follow the plan and answer clarifying questions.' },
    ]),
    vscode: editor([
      { kind: 'file', name: 'spec.md', badge: 'Read-only' },
      { kind: 'file', name: 'ui-spec.md', badge: 'Read-only' },
      { kind: 'text', content: 'Steer the work inline, right next to your code.' },
      { kind: 'action', labels: ['Reply', 'Swap Agent'] },
    ]),
  },
  {
    number: '03',
    tabLabel: 'Run & verify',
    summary: (
      <>
        The cloud builds and tests in an isolated <code>git worktree</code>. Both sides watch the same
        run.
      </>
    ),
    web: web([
      { kind: 'status', tone: 'success', label: 'Specification approved' },
      { kind: 'status', tone: 'info', label: 'Implementation running' },
      { kind: 'text', content: 'Follow progress and verification gates.' },
    ]),
    vscode: editor([
      { kind: 'status', tone: 'info', label: 'Live SSE stream connected' },
      {
        kind: 'text',
        content: (
          <>
            Agents work in an isolated <code>git worktree</code>, not in your folder.
          </>
        ),
      },
      { kind: 'status', tone: 'warning', label: 'File-Collision Radar: overlapping edit' },
      { kind: 'file', name: 'src/checkout/total.ts' },
    ]),
  },
  {
    number: '04',
    tabLabel: 'Review & merge',
    summary:
      'Product accepts a working preview. The engineer reviews the real diff and decides how it lands.',
    web: web([
      { kind: 'status', tone: 'success', label: 'Live preview ready' },
      { kind: 'file', name: '*.asyncode.dev' },
      { kind: 'action', labels: ['Approve result'] },
    ]),
    vscode: editor([
      {
        kind: 'text',
        content: (
          <>
            Review the Virtual Diff with zero <code>git stash</code>.
          </>
        ),
      },
      { kind: 'file', name: 'asyncode-worktree://' },
      { kind: 'action', labels: ['Merge PR', 'Checkout in New Local Worktree'] },
    ]),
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
  readonly featured?: boolean;
  readonly featuredBadge?: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly chips: readonly string[];
  readonly description: ReactNode;
  /** SVG geometry rendered inside <StrokeIcon> (24×24 viewBox). */
  readonly icon: ReactNode;
}

export const VSCODE_CARDS: readonly VscodeCapabilityCard[] = [
  {
    id: 'multi-project-cockpit',
    featured: true,
    featuredBadge: 'KEY DIFFERENTIATOR',
    eyebrow: 'MULTI-PROJECT COCKPIT',
    title: 'Work Across Multiple Projects in One Window',
    chips: ['Multi-project select', 'No local clone needed'],
    description: (
      <>
        Code locally in one repo while actively delegating FRs, inspecting Virtual Diffs, switching
        Code Wiki, and merging PRs across multiple projects—even repos not cloned on your machine.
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
    id: 'zero-git-stash',
    eyebrow: 'ZERO GIT STASH',
    title: 'Virtual Diffs & 1-Click Worktree Takeover',
    chips: [],
    description: (
      <>
        Review agent changes through <code>asyncode-worktree://</code> without touching your working tree.
        Take over in a new local <code>git worktree</code> with one click.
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
    eyebrow: '5-SECOND DELEGATION',
    title: 'Code Dispatch & Unified Intake Chat',
    chips: ['Cmd+Alt+A', 'Ctrl+Alt+A'],
    description: (
      <>
        Select code, press the shortcut, and hand it to an agent. Or scope a larger change in the Unified
        Intake Chat.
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
    eyebrow: 'COLLISION PROTECTION',
    title: 'Live File-Collision Radar',
    chips: [],
    description: (
      <>
        Get a warning as soon as your local edits overlap with files an agent is changing in the cloud.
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
    id: 'code-wiki',
    eyebrow: 'CODE WIKI & CODEBASE Q&A',
    title: 'DeepWiki-Style Onboarding & Blast-Radius',
    chips: ['Insight -> FR'],
    description: (
      <>
        Browse <code>asyncode-wiki://</code>, ask how the code works, and check the blast radius of a
        change. Turn any insight into a Feature Request.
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
    eyebrow: 'WORKS WITH YOUR AI STACK',
    title: 'Companion MCP Server (@sfaas/mcp-server)',
    chips: ['Copilot Chat', 'Cursor', 'Windsurf', 'Claude Code', 'Antigravity'],
    description: (
      <>
        Connect <code>@sfaas/mcp-server</code> to the AI tools you already use. It exposes 7 stdio tools.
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
