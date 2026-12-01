import type { AuditArtifact } from '../../constants/auditPipeline';

export interface AuditArtifactChipProps {
  readonly artifact: AuditArtifact;
}

export default function AuditArtifactChip({ artifact }: AuditArtifactChipProps) {
  return (
    <li className="audit-artifact">
      {artifact.kind === 'code' ? <code>{artifact.label}</code> : <span>{artifact.label}</span>}
    </li>
  );
}
