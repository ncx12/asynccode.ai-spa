import type { ReactNode } from 'react';
import { PANEL_REGISTER_FREE_URL } from '../constants/navigation';
import StrokeIcon from './icons/StrokeIcon';
import DualSurfaceWalkthrough from './vscode-workflow/DualSurfaceWalkthrough';

interface VsCodeCapability {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly icon: ReactNode;
}

export const VSCODE_CAPABILITIES: readonly VsCodeCapability[] = [
  {
    id: 'zero-git-stash',
    eyebrow: 'ZERO GIT STASH',
    title: 'Virtual Diffs & 1-Click Worktree Takeover',
    description:
      'Review agent changes as virtual diffs without touching your working tree, then take over in a new local worktree with one click.',
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="12" r="2" />
        <path d="M6 8v8M8 6h4a4 4 0 0 1 4 4v0" />
      </>
    ),
  },
  {
    id: 'delegation',
    eyebrow: '5-SECOND DELEGATION',
    title: 'Code Dispatch & Unified Intake Chat',
    description:
      'Hand work to the cloud from the editor with Code Dispatch (Cmd+Alt+A / Ctrl+Alt+A) or the Unified Intake Chat.',
    icon: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
  },
  {
    id: 'collision-protection',
    eyebrow: 'COLLISION PROTECTION',
    title: 'Live File-Collision Radar',
    description:
      'See when your local edits overlap files a running task is changing, before they turn into merge conflicts.',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
      </>
    ),
  },
  {
    id: 'multi-project',
    eyebrow: 'MULTI-PROJECT COCKPIT',
    title: 'Monitor Remote & Local Repos Together',
    description:
      'Track tasks across every connected project, remote and local, from a single VS Code sidebar.',
    icon: (
      <>
        <rect x="3" y="4" width="8" height="7" rx="1" />
        <rect x="13" y="4" width="8" height="7" rx="1" />
        <rect x="3" y="13" width="18" height="7" rx="1" />
      </>
    ),
  },
  {
    id: 'code-wiki',
    eyebrow: 'CODE WIKI & CODEBASE Q&A',
    title: 'DeepWiki-Style Onboarding',
    description:
      'Browse generated docs via asyncode-wiki://, ask questions about the codebase, check blast-radius, and turn an Insight into an FR.',
    icon: (
      <>
        <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" />
        <path d="M4 21V5" />
        <path d="M9 8h6M9 12h6" />
      </>
    ),
  },
  {
    id: 'mcp',
    eyebrow: 'WORKS WITH YOUR AI STACK',
    title: 'Companion MCP Server (@sfaas/mcp-server)',
    description:
      '7 stdio tools for Copilot Chat, Cursor, Windsurf, Claude Code, and Antigravity.',
    icon: (
      <>
        <path d="m8 8-4 4 4 4" />
        <path d="m16 8 4 4-4 4" />
        <path d="m14 5-4 14" />
      </>
    ),
  },
];

export default function VsCodeWorkflow() {
  return (
    <section
      id="vscode"
      className="section-vscode section-pad section-fade"
      aria-labelledby="vscode-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">VS CODE EXTENSION · MCP · CODE WIKI</span>
          <h2 id="vscode-heading" className="section-heading">
            Product delegates from the browser. Engineers supervise, diff, and merge straight from
            VS Code.
          </h2>
          <p className="section-lead">
            No IDE switching and zero git stash: review virtual diffs, get live file-collision
            protection, monitor multiple projects together, and onboard faster with the Code Wiki.
          </p>
        </header>

        <DualSurfaceWalkthrough />

        <ul className="vscode-capability-grid">
          {VSCODE_CAPABILITIES.map((capability) => (
            <li key={capability.id} className="vscode-capability-card">
              <span className="vscode-capability-icon">
                <StrokeIcon size={22}>{capability.icon}</StrokeIcon>
              </span>
              <span className="assistant-mode-eyebrow">{capability.eyebrow}</span>
              <h3 className="vscode-capability-title">{capability.title}</h3>
              <p className="vscode-capability-desc">{capability.description}</p>
            </li>
          ))}
        </ul>

        <div className="vscode-cta-bar">
          <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
            Start free ($0)
          </a>
          <a href="#contact" className="cta-btn-secondary">
            Book a live demo
          </a>
        </div>
      </div>
    </section>
  );
}
