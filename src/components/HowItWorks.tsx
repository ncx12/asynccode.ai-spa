import { useRef } from 'react';
import { FACTORY_CONSTITUTION_PRINCIPLES } from '../constants/howItWorks';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { HOW_GRID_SCROLL_PARALLAX_PX } from '../lib/parallax';
import HowStageList from './how-it-works/HowStageList';
import HowStepper from './how-it-works/HowStepper';
import { useHowLayoutMode } from './how-it-works/useHowLayoutMode';
import StrokeIcon from './icons/StrokeIcon';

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
      <div className="how-backdrop-fade" aria-hidden="true">
        <div ref={backdropRef} className="how-backdrop" />
      </div>
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">0-TO-PR WORKFLOW</span>
          <h2 id="how-heading" className="section-heading">
            From plain-language ticket to a previewed, reviewed PR in four steps.
          </h2>
          <p className="section-lead">
            Four specialised agents—<code>Architect → Designer → Developer → Reviewer</code>—carry
            every ticket through the same governed pipeline, with built-in{' '}
            <strong>Factory Constitutions</strong> enforcing SOLID, DRY, and zero placeholders.
          </p>
        </header>

        {layoutMode === 'tabs' ? <HowStepper /> : <HowStageList />}

        <article className="how-constitutions" aria-labelledby="how-constitutions-heading">
          <h3 id="how-constitutions-heading" className="how-constitutions-title">
            Battle-tested Factory Constitutions — start building immediately
          </h3>
          <p className="how-constitutions-lead">
            Every role ships with built-in engineering constitutions from minute one — zero tedious
            system-prompt writing before your first ticket.
          </p>
          <ul className="how-constitutions-principles" aria-label="Built-in engineering principles">
            {FACTORY_CONSTITUTION_PRINCIPLES.map((principle) => (
              <li key={principle.id} className="how-constitutions-chip">
                <StrokeIcon size={14}>
                  <polyline points="20 6 9 17 4 12" />
                </StrokeIcon>
                {principle.isCode ? <code>{principle.label}</code> : <span>{principle.label}</span>}
              </li>
            ))}
          </ul>
          <p className="how-constitutions-plan">
            <span className="plan-tag">Team+</span>
            <span>
              Team and above: fully edit constitutions per role and per project, and tune complexity
              bands 1–10.
            </span>
          </p>
        </article>
      </div>
    </section>
  );
}
