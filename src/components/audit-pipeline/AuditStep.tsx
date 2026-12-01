import type { AuditPipelineStep } from '../../constants/auditPipeline';
import StrokeIcon from '../icons/StrokeIcon';
import AuditArtifactChip from './AuditArtifactChip';

export interface AuditStepProps {
  readonly step: AuditPipelineStep;
  readonly index: number;
}

export default function AuditStep({ step, index }: AuditStepProps) {
  const stepNumber = String(index + 1).padStart(2, '0');

  return (
    <li className="audit-step">
      <div className="audit-node">
        <StrokeIcon size={32}>{step.icon}</StrokeIcon>
      </div>
      <div className="audit-step-body">
        <span className="audit-step-num" aria-hidden="true">
          {stepNumber}
        </span>
        <h3 className="audit-step-title">{step.title}</h3>
        <p className="audit-step-desc">{step.description}</p>
        {step.artifacts.length > 0 && (
          <ul className="audit-artifacts" aria-label="Artifacts">
            {step.artifacts.map((artifact) => (
              <AuditArtifactChip
                key={`${artifact.kind}-${artifact.label}`}
                artifact={artifact}
              />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
