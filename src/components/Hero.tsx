import { useRef } from 'react';
import HeroDotField from './HeroDotField';
import { useHeroTilt } from '../hooks/useHeroTilt';

export const HERO_ARCHITECTURE_ITEMS: readonly string[] = [
  'Architect → Designer → Developer → Reviewer',
  'Multi-LLM: Claude · OpenAI · Gemini',
  'Tiered SpecKit: Fast-Track · Spec Lite · Full Spec',
  'Isolated git worktrees',
  'Per-branch *.asyncode.dev previews',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const boardImgRef = useRef<HTMLImageElement>(null);

  useHeroTilt(sectionRef, boardImgRef);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="section-hero has-gradient section-fade"
      aria-labelledby="hero-heading"
    >
      <HeroDotField areaRef={sectionRef} />
      <div className="hero-section-blend" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-eyebrow">CONTROLLED, AUDITABLE SPEC-TO-PR FACTORY</span>
          <h1 id="hero-heading" className="hero-title">
            Stop babysitting AI in your IDE.{' '}
            <span className="hero-title-line">Delegate tickets. Ship reviewed PRs.</span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> is an asynchronous software factory for product and
            engineering teams. Describe a feature in plain language—our multi-LLM pipeline routes
            every step across <strong>Claude, OpenAI, and Gemini</strong> to balance quality and
            cost, writes code in an isolated <code>git worktree</code>,
            runs visual &amp; cross-model code review, and delivers a merge-ready Pull Request with
            a live preview.
          </p>
          <div className="hero-actions">
            <a href="#contact" className="cta-btn">
              See it on your backlog
            </a>
            <a href="#how" className="cta-btn-secondary">
              Explore the pipeline
            </a>
          </div>
          <ul className="hero-arch-strip" aria-label="Platform architecture highlights">
            {HERO_ARCHITECTURE_ITEMS.map((item) => (
              <li key={item} className="hero-arch-item">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <figure className="hero-visual">
          <div className="hero-board-frame">
            <img
              ref={boardImgRef}
              src="/assets/img/board.png"
              alt="Supplied asyncode.ai brand identity board showing light and dark wordmark variants, app icon scaling, spinner-and-cursor mark construction, color palette swatches, and alternative mark concepts"
              width={1600}
              height={1530}
              className="hero-board-img"
              loading="eager"
              decoding="async"
            />
          </div>
          <figcaption className="hero-board-caption">
            Supplied asyncode.ai brand identity board — wordmark variants, icon scaling, mark
            construction, and palette swatches
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
