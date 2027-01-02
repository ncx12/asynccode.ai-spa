import type { ReactNode } from 'react';

export const VSCODE_SECTION_ID = 'vscode';
export const VSCODE_EYEBROW = 'VS CODE EXTENSION · MCP · CODE WIKI';
export const VSCODE_HEADING =
  'Product delegates from the browser. Engineers stay in the process across multiple remotes from VS Code.';

export const VSCODE_LEAD: ReactNode = (
  <>
    Follow the closed-loop SDLC from requirements and repository analysis through spec, isolated{' '}
    <code>git worktree</code> runs, Virtual Diffs, and merge across multiple cloud and local
    projects from one window. Get live file-collision protection, launch remote preview
    environments, and explore any codebase with the built-in Code Wiki, with zero{' '}
    <code>git stash</code>.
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
    summary:
      'Product describes the outcome in the browser and AI Intake analyzes the repository. Engineering sees the scoped task across remote projects without leaving the editor.',
    web: web([
      { kind: 'text', content: 'Describe the change to repo-aware AI Intake in plain language.' },
      { kind: 'file', name: 'checkout-flow.png' },
      { kind: 'file', name: 'product-requirements.md' },
      { kind: 'action', labels: ['Approve Feature Request'] },
    ]),
    vscode: editor([
      { kind: 'status', tone: 'info', label: 'New task received' },
      { kind: 'text', content: 'The scoped task appears live in your multi-project sidebar.' },
      { kind: 'text', content: 'Your local branch and open files stay untouched.' },
    ]),
  },
  {
    number: '02',
    tabLabel: 'Check the spec',
    summary:
      'Product follows the specification and answers questions. The engineer reviews the technical plan before agents write production code.',
    web: web([
      { kind: 'status', tone: 'info', label: 'Specification in progress' },
      { kind: 'text', content: 'Follow the plan and answer clarifying questions.' },
    ]),
    vscode: editor([
      { kind: 'file', name: 'spec.md', badge: 'Read-only' },
      { kind: 'file', name: 'ui-spec.md', badge: 'Read-only' },
      { kind: 'text', content: 'Inspect the spec and steer the plan inline, right next to your code.' },
      { kind: 'action', labels: ['Reply', 'Swap Agent'] },
    ]),
  },
  {
    number: '03',
    tabLabel: 'Run & verify',
    summary: (
      <>
        Agents build and verify in an isolated <code>git worktree</code> with deterministic tests
        and Cross-Model Review. Both sides watch the same run.
      </>
    ),
    web: web([
      { kind: 'status', tone: 'success', label: 'Specification approved' },
      { kind: 'status', tone: 'info', label: 'Implementation & quality gates running' },
      { kind: 'text', content: 'Follow live progress, test gate, and Cross-Model Review.' },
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
    summary: (
      <>
        Product approves a working <code>*.asyncode.dev</code> preview. The engineer reviews the
        Virtual Diff across remote projects and merges with zero <code>git stash</code>.
      </>
    ),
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
            Review the Virtual Diff across remote projects with zero <code>git stash</code>.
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
        Code Wiki, and merging PRs across multiple projects, even repos not cloned on your machine.
        Create, edit, and launch remote preview environments for any of them straight from the
        same cockpit.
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

export type VscodeEnvPointId =
  | 'remote-multi-project'
  | 'one-click-logs'
  | 'simple-browser-auth'
  | 'click-to-pr';

export interface VscodeEnvPoint {
  readonly id: VscodeEnvPointId;
  readonly number: '01' | '02' | '03' | '04';
  readonly title: string;
  readonly description: ReactNode;
  /** SVG geometry rendered inside <StrokeIcon> (24×24 viewBox). */
  readonly icon: ReactNode;
}

export const VSCODE_ENV_EYEBROW = 'LIVE SANDBOXES · OVERLAY · CLICK-TO-PR';
export const VSCODE_ENV_HEADING = 'File Feature Requests Directly from Live Sandboxes';
export const VSCODE_ENV_LEAD: ReactNode = (
  <>
    Every branch boots an isolated Docker preview with a real database on{' '}
    <code>*.asyncode.dev</code>. Engineers, PMs, QA, or clients open the live sandbox in any
    browser or VS Code&apos;s Simple Browser, click any UI element, and spawn a scoped Feature
    Request straight into the multi-agent pipeline.
  </>
);

export const VSCODE_ENV_POINTS: readonly VscodeEnvPoint[] = [
  {
    id: 'remote-multi-project',
    number: '01',
    title: 'Isolated Docker sandboxes with real databases',
    description:
      'Spin up per-branch preview environments (Node, Laravel/PHP, Python + PostgreSQL, MySQL, SQLite, or MongoDB) across all projects without cloning locally.',
    icon: (
      <path d="M6.5 19h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.6 9.5 3.5 3.5 0 0 0 6.5 19Z" />
    ),
  },
  {
    id: 'one-click-logs',
    number: '02',
    title: 'One-click start & live build logs',
    description: (
      <>
        Start or restart a branch sandbox in one click and stream container build and runtime logs
        in Web or the <code>VS Code Output Channel</code>.
      </>
    ),
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <polyline points="7 10 10 12.5 7 15" />
        <line x1="12" y1="15" x2="17" y2="15" />
      </>
    ),
  },
  {
    id: 'simple-browser-auth',
    number: '03',
    title: 'Auto-authorized sandbox overlay (Browser + VS Code)',
    description:
      'Inspect the running app in any browser or right beside your editor in VS Code Simple Browser - overlay auth attaches automatically with zero extra login.',
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <path d="m9.5 14.5 1.8 1.8 3.5-3.6" />
      </>
    ),
  },
  {
    id: 'click-to-pr',
    number: '04',
    title: 'FR straight from the running sandbox (Click-to-PR)',
    description: (
      <>
        Point at any broken button, layout, or component in the live preview and describe the
        change - <code>DOM selector</code>, <code>route</code>, <code>viewport</code>, and screenshot
        attach automatically, followed by implementation, tests, Playwright visual audit, and a
        ready PR.
      </>
    ),
    icon: (
      <>
        <path d="M5 4l6.5 15 2.2-5.3L19 11.5 5 4Z" />
        <path d="m14 14 5 5" />
      </>
    ),
  },
];
