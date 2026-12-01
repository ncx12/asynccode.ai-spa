import { useRef } from 'react';
import { AUDIT_PIPELINE_STEPS } from '../constants/auditPipeline';
import { usePointerParallax } from '../hooks/usePointerParallax';
import { AUDIT_GRID_PARALLAX_MAX_OFFSET_PX } from '../lib/parallax';
import AuditRail from './audit-pipeline/AuditRail';

export default function USP() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  usePointerParallax(sectionRef, gridRef, AUDIT_GRID_PARALLAX_MAX_OFFSET_PX);

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      className="section-audit section-pad section-fade"
      aria-labelledby="capabilities-heading"
    >
      <div ref={gridRef} className="audit-grid-backdrop" aria-hidden="true" />
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">BUILT FOR REAL CODEBASES</span>
          <h2 id="capabilities-heading" className="section-heading">
            Not a black-box coder. An auditable engineering pipeline.
          </h2>
          <p className="section-lead">
            Every ticket leaves a trail you can open, question, and verify — from the first plan to
            the merged Pull Request.
          </p>
        </header>

        <AuditRail steps={AUDIT_PIPELINE_STEPS} />
      </div>
    </section>
  );
}
