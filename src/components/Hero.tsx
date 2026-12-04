import { useRef } from 'react';
import HeroDotField from './HeroDotField';
import HeroProductWindow from './HeroProductWindow';
import { useHeroTilt } from '../hooks/useHeroTilt';
import { PANEL_REGISTER_URL } from '../constants/navigation';

export const HERO_VALUE_ITEMS: readonly string[] = [
  'Start in 2 minutes',
  'Built-in Factory Constitutions',
  'Run 5+ tickets in parallel',
  'Advanced AI-powered cost optimization',
  'BYOK (0% markup) or Managed AI',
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
      <HeroDotField areaRef={sectionRef} enableParallax={false} mouseInteractionMode="bulge" />
      <div className="hero-section-blend" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-eyebrow">SELF-SERVE SPEC-TO-PR FACTORY</span>
          <h1 id="hero-heading" className="hero-title">
            Describe a feature.{' '}
            <span className="hero-title-line">
              Ship a tested, previewed PR—without opening an IDE.
            </span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> turns plain-language tickets into merge-ready Pull
            Requests. A multi-LLM pipeline across <strong>Claude, OpenAI, and Gemini</strong> writes
            the code in an isolated <code>git worktree</code>, runs cross-model and visual review,
            and hands you a live preview.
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
