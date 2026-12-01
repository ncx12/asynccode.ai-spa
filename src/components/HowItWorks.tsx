import { useRef } from 'react';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { HOW_GRID_SCROLL_PARALLAX_PX } from '../lib/parallax';
import HowStageList from './how-it-works/HowStageList';
import HowStepper from './how-it-works/HowStepper';
import { useHowLayoutMode } from './how-it-works/useHowLayoutMode';

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const layoutMode = useHowLayoutMode();

  useScrollParallax(sectionRef, backdropRef, HOW_GRID_SCROLL_PARALLAX_PX);

  return (
    <section
      ref={sectionRef}
      id="how"
      className="section-how section-pad section-fade"
      aria-labelledby="how-heading"
    >
      <div ref={backdropRef} className="how-backdrop" aria-hidden="true" />
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">WORKFLOW</span>
          <h2 id="how-heading" className="section-heading">
            From plain-language ticket to reviewed Pull Request in four stages.
          </h2>
          <p className="section-lead">
            Every ticket advances through dedicated roles—
            <code>Architect → Designer → Developer → Reviewer</code>—with verifiable artifacts at
            every stage.
          </p>
        </header>

        {layoutMode === 'tabs' ? <HowStepper /> : <HowStageList />}
      </div>
    </section>
  );
}
