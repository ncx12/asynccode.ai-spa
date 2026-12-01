import {
  AUDIT_PIPELINE_MAX_STEPS,
  AUDIT_PIPELINE_MIN_STEPS,
  type AuditPipelineStep,
} from '../../constants/auditPipeline';
import AuditStep from './AuditStep';

export interface AuditRailProps {
  readonly steps: readonly AuditPipelineStep[];
}

export function getAuditRailClassName(count: number): string {
  if (
    Number.isInteger(count) &&
    count >= AUDIT_PIPELINE_MIN_STEPS &&
    count <= AUDIT_PIPELINE_MAX_STEPS
  ) {
    return `audit-rail audit-rail--steps-${count}`;
  }

  return 'audit-rail';
}

export default function AuditRail({ steps }: AuditRailProps) {
  if (steps.length === 0) {
    return null;
  }

  return (
    <ol className={getAuditRailClassName(steps.length)}>
      {steps.map((step, index) => (
        <AuditStep key={step.id} step={step} index={index} />
      ))}
    </ol>
  );
}
