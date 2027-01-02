import { useRef } from 'react';
import {
  FACTORY_CONSTITUTION_PRINCIPLES,
  HOW_PILLARS,
  HOW_SDLC_LOOP,
} from '../constants/howItWorks';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { HOW_GRID_SCROLL_PARALLAX_PX } from '../lib/parallax';
import ExecutionBlueprintCard from './how-it-works/ExecutionBlueprintCard';
import HowStageList from './how-it-works/HowStageList';
import HowStepper from './how-it-works/HowStepper';
import SdlcLoopDiagram from './how-it-works/SdlcLoopDiagram';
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
          <span className="section-eyebrow">CLOSED-LOOP SDLC</span>
          <h2 id="how-heading" className="section-heading">
            One closed loop, from intake to merge-and back into the next ticket.
          </h2>
          <p className="section-lead">
            Each ticket moves through the same loop across your remote repositories:{' '}
            <code>Architect → Designer → Developer → Reviewer</code>. You clarify scope, approve the
            plan and choose what to merge. Every agent follows{' '}
            <strong>Factory Constitutions</strong>.
          </p>
        </header>
        <ul className="how-pillars" aria-label="What the closed loop adds">
          {HOW_PILLARS.map((pillar) => (
            <li className="how-pillar" key={pillar.id}>
              <span className="how-pillar-icon"><StrokeIcon size={20}>{pillar.icon}</StrokeIcon></span>
              <span className="how-pillar-label">{pillar.label}</span>
              <h3 className="how-pillar-title">{pillar.title}</h3>
              <p className="how-pillar-desc">{pillar.description}</p>
            </li>
          ))}
        </ul>

        {HOW_SDLC_LOOP.length > 0 && (
          <ol className="how-loop" aria-label="Closed-loop SDLC">
            {HOW_SDLC_LOOP.map((step, index) => {
              const isLoopBack = step.id === 'maintenance';
              const stepNumber = String(index + 1).padStart(2, '0');
              return (
                <li
                  key={step.id}
                  className="how-loop-step"
                  data-step={step.id}
                  data-loops-back={isLoopBack ? 'true' : undefined}
                >
                  <span className="how-loop-num" aria-hidden="true">
                    {stepNumber}
                  </span>
                  <span className="how-loop-body">
                    <strong className="how-loop-label">
                      {step.label}
                      {isLoopBack && (
                        <span className="how-loop-return" aria-hidden="true">
                          <StrokeIcon size={14}>
                            <polyline points="1 4 1 10 7 10" />
                            <path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10" />
                          </StrokeIcon>
                        </span>
                      )}
                    </strong>
                    <span className="how-loop-desc">{step.description}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <SdlcLoopDiagram />

        {layoutMode === 'tabs' ? <HowStepper /> : <HowStageList />}

        <ExecutionBlueprintCard />

        <article className="how-constitutions" aria-labelledby="how-constitutions-heading">
          <h3 id="how-constitutions-heading" className="how-constitutions-title">
            Battle-tested Factory Constitutions - start building immediately
          </h3>
          <p className="how-constitutions-lead">
            Every role ships with built-in engineering constitutions from minute one - zero tedious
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
