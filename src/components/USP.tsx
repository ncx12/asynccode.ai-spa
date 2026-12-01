import { AUDIT_PIPELINE_STEPS } from '../constants/auditPipeline';
import AuditRail from './audit-pipeline/AuditRail';

export default function USP() {
  return (
    <section
      id="capabilities"
      className="section-audit section-pad section-fade"
      aria-labelledby="capabilities-heading"
    >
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
