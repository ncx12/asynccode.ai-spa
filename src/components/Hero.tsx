import { useRef } from 'react';
import LoginDotField from './LoginDotField';
import HeroProductWindow from './HeroProductWindow';
import { useHeroTilt } from '../hooks/useHeroTilt';
import { PANEL_REGISTER_URL } from '../constants/navigation';

export const HERO_VALUE_ITEMS: readonly string[] = [
  'Start in 2 minutes',
  'Any tech stack (TS, Python, PHP, Go, Java, .NET…)',
  'UI/UX design systems & complex layouts',
  'Built-in Factory Constitutions',
  'Run 5+ tickets in parallel',
  'Advanced AI-powered cost optimization',
  'BYOK (0% markup) or Managed AI',
  'Full support for company-wide automations',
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
          <span className="hero-eyebrow">AUTONOMOUS TICKET-TO-PR WORKFLOW</span>
          <h1 id="hero-heading" className="hero-title">
            Add a ticket.{' '}
            <span className="hero-title-line">
              The entire engineering flow runs on its own.
            </span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> works on any tech stack and Git repo—running the full
            engineering and UI/UX design flow automatically: spec, architecture, implementation in
            an isolated <code>git worktree</code>, tests, visual audit, and cross-model code review
            across <strong>Claude, OpenAI, and Gemini</strong>, delivering a live-previewed,
            merge-ready PR.
          </p>
          <div className="hero-actions">
            <a href={PANEL_REGISTER_URL} className="cta-btn">
              Start building now
            </a>
            <a href="#contact" className="cta-btn-secondary">
              Book a live demo
            </a>
          </div>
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
