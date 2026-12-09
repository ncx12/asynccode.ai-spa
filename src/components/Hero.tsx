import { useRef } from 'react';
import LoginDotField from './LoginDotField';
import HeroProductWindow from './HeroProductWindow';
import { useHeroTilt } from '../hooks/useHeroTilt';
import { PANEL_REGISTER_FREE_URL } from '../constants/navigation';

export const HERO_VALUE_ITEMS: readonly string[] = [
  'Free $0 · BYOK 0% markup',
  'PO in Web ↔ Engineer in VS Code',
  'Deterministic Test Gate + Cross-Model Review',
  'Code Wiki + Blast-Radius Graph',
  'Per-branch *.asyncode.dev previews',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const productWindowRef = useRef<HTMLDivElement>(null);

  useHeroTilt(sectionRef, productWindowRef);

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
          <span className="hero-eyebrow">AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP</span>
          <h1 id="hero-heading" className="hero-title">
            Add a ticket.{' '}
            <span className="hero-title-line">
              Watch the entire engineering flow run live.
            </span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> runs the full spec-to-PR flow on any tech stack and GitHub or GitLab
            repo: spec, architecture, implementation in an isolated <code>git worktree</code>,
            tests, visual audit, and cross-model code review across{' '}
            <strong>Claude, OpenAI, and Gemini</strong>.{' '}
            <strong className="hero-lead-highlight">
              Your PO works in Web, your engineer continues in{' '}
              <span className="hero-lead-nowrap">VS Code</span> - zero <code>git stash</code>.
            </strong>
          </p>
          <div className="hero-actions">
            <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
              Start free get $5 AI credits
            </a>
            <a href="#vscode" className="cta-btn-secondary">
              Explore VS Code Extension
            </a>
            <a href="#contact" className="hero-demo-link">
              Book a live demo
            </a>
          </div>
          <p className="hero-cta-note">No credit card required</p>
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
          aria-label="asyncode.ai product preview: a plain-language ticket flows through Architect, Designer, Developer and Reviewer to an approved, previewed pull request"
        >
          <HeroProductWindow ref={productWindowRef} />
        </figure>
      </div>
    </section>
  );
}
