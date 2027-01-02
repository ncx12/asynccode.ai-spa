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
  'Execution Blueprint: subtasks, file scope & USD estimate before coding',
  'Multi-Agent team across Claude, OpenAI & Gemini in Docker worktrees',
  '5-Pillar Code Health (SOLID, DRY, SAST/SCA) + Pre-Merge Delta Gate',
  'Click-to-PR directly inside live *.asyncode.dev sandboxes',
  'Release Pipeline: Risk Card, Smoke Tests, 1-click Rollback & VS Code/MCP',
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
          <span className="hero-eyebrow">MULTI-AGENT SOFTWARE FACTORY · BLUEPRINT · CODE HEALTH · SANDBOXES · DEPLOYMENTS</span>
          <h1 id="hero-heading" className="hero-title">
            Run a multi-agent software factory.{' '}
            <span className="hero-title-line">
              Blueprint first. Code Health gated.
            </span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> is a closed-loop multi-agent SDLC platform for shipping features in
            parallel across GitHub, GitLab, or local repos, each in an isolated <code>git worktree</code> and
            Docker sandbox. Review the <strong>Execution Blueprint</strong> (subtasks, file scope, and USD cost)
            before code is written, enforce <strong>5-pillar Code Health &amp; SAST</strong> gates across{' '}
            <strong>Claude, OpenAI, and Gemini</strong>, ship via Release Pipelines with Smoke Tests and
            1-click Rollback, and{' '}
            <strong className="hero-lead-highlight">
              file FRs straight from live <code>*.asyncode.dev</code> sandboxes or review in{' '}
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
            <a href="#design-partners" className="hero-demo-link hero-partner-link">
              <span className="design-partners-badge-dot" aria-hidden="true" />
              <span>Design Partners: 3 mo Team free (5 spots)</span>
            </a>
          </div>
          <p className="hero-cta-note">No credit card required · BYOK (0% markup) or Managed AI</p>
        </div>

        <div className="hero-visual-col">
          <figure
            className="hero-visual"
            aria-label="asyncode.ai product preview: highlights of Click-to-PR on live *.asyncode.dev sandboxes, Pre-Flight Execution Blueprint, Multi-Project VS Code cockpit, 5-Pillar Code Health & Pre-Merge Delta Gate, and Release Pipeline with Smoke Tests & 1-click Rollback"
          >
            <HeroProductWindow
              ref={vscodeWindowRef}
              surface="vscode"
              videoSrc={HERO_VSCODE_VIDEO_SRC}
              posterSrc={HERO_VSCODE_POSTER_SRC}
              branchTitle={HERO_VSCODE_BRANCH}
              liveLabel="VS Code · SSE"
              videoAriaLabel="asyncode.ai highlight reel: Click-to-PR Feature Request directly from a live *.asyncode.dev sandbox, Pre-Flight Execution Blueprint with locked File Scope and USD estimate, Multi-Project VS Code cockpit across cloud repos with zero git stash, 5-Pillar Code Health and Pre-Merge Delta Gate, and Release Pipeline with Risk Card, Playwright Smoke Tests, and 1-click Rollback"
              statusLabel="APPROVED"
              previewUrl={HERO_VSCODE_PREVIEW_URL}
              costLabel={HERO_VSCODE_COST}
            />
          </figure>

          <ul className="hero-arch-strip" aria-label="Why teams start today">
            {HERO_VALUE_ITEMS.map((item) => (
              <li key={item} className="hero-arch-item">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
