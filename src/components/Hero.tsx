import { useRef } from 'react';
import LoginDotField from './LoginDotField';
import HeroProductWindow, {
  HERO_VSCODE_BRANCH,
  HERO_VSCODE_COST,
  HERO_VSCODE_POSTER_SRC,
  HERO_VSCODE_PREVIEW_URL,
  HERO_VSCODE_VIDEO_SRC,
} from './HeroProductWindow';
import { useHeroTilt } from '../hooks/useHeroTilt';
import { PANEL_REGISTER_FREE_URL } from '../constants/navigation';

export const HERO_VALUE_ITEMS: readonly string[] = [
  'Closed-loop SDLC: Intake → Preview → Merge',
  'PO in Web ↔ Engineer in VS Code + MCP',
  'Multiple GitHub, GitLab & local repos',
  'Parallel git worktrees · Adaptive multi-LLM',
  'Test Gate, Cross-Model Review & *.asyncode.dev',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const vscodeWindowRef = useRef<HTMLDivElement>(null);

  useHeroTilt(sectionRef, vscodeWindowRef);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="section-hero has-gradient section-fade"
      aria-labelledby="hero-heading"
    >
      <LoginDotField areaRef={sectionRef} />
      <div className="hero-section-blend" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-eyebrow">CLOSED-LOOP SDLC PLATFORM · ONE ENGINEER, MULTIPLE REMOTE PROJECTS · WEB + VS CODE + MCP</span>
          <h1 id="hero-heading" className="hero-title">
            Stay in the engineering flow.{' '}
            <span className="hero-title-line">
              Multiple remotes, from one place.
            </span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> is a closed-loop SDLC platform for managing multiple projects across
            GitHub, GitLab, or local repos. Run features in parallel, each in an isolated <code>git worktree</code>.
            The platform routes tasks by complexity across{' '}
            <strong>Claude, OpenAI, and Gemini</strong>.{' '}
            <strong className="hero-lead-highlight">
              Guide agents, review diffs, and merge from{' '}
              <span className="hero-lead-nowrap">VS Code</span> - zero <code>git stash</code>.
            </strong>
          </p>
          <div className="hero-actions">
            <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
              Start free and get $5 AI credits
            </a>
            <a href="#vscode" className="cta-btn-secondary">
              Explore VS Code Extension
            </a>
            <a href="#contact" className="hero-demo-link">
              Book a live demo
            </a>
          </div>
          <p className="hero-cta-note">No credit card required · BYOK (0% markup) or Managed AI</p>
          <ul className="hero-arch-strip" aria-label="Why teams start today">
            {HERO_VALUE_ITEMS.map((item) => (
              <li key={item} className="hero-arch-item">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <figure
          className="hero-visual"
          aria-label="asyncode.ai product preview: closed-loop SDLC where a Feature Request moves from Web intake through isolated git worktrees, Deterministic Test Gate, Cross-Model Review, and Virtual Diff merge in VS Code"
        >
          <HeroProductWindow
            ref={vscodeWindowRef}
            surface="vscode"
            videoSrc={HERO_VSCODE_VIDEO_SRC}
            posterSrc={HERO_VSCODE_POSTER_SRC}
            branchTitle={HERO_VSCODE_BRANCH}
            liveLabel="VS Code · SSE"
            videoAriaLabel="Closed-loop SDLC walkthrough across Web and VS Code: Product Owner creates Feature Request #418 in Web, Engineer monitors the isolated git worktree live stream, checks File-Collision Radar, inspects Virtual Diff, and merges the reviewed PR in VS Code with zero git stash"
            statusLabel="APPROVED"
            previewUrl={HERO_VSCODE_PREVIEW_URL}
            costLabel={HERO_VSCODE_COST}
          />
        </figure>
      </div>
    </section>
  );
}
