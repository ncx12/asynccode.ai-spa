import type { HowStageContract } from '../../constants/howItWorks';

export interface StageContractProps {
  readonly contract: HowStageContract;
}

export default function StageContract({ contract }: StageContractProps) {
  return (
    <dl className="how-contract">
      <dt className="how-contract-term" data-actor="you">
        You
      </dt>
      <dd className="how-contract-desc">{contract.you}</dd>

      <dt className="how-contract-term">Factory</dt>
      <dd className="how-contract-desc">{contract.factory}</dd>

      <dt className="how-contract-term">Artifacts</dt>
      <dd className="how-contract-desc how-contract-artifacts">
        {contract.artifacts.map((artifact) => (
          <code
            key={artifact}
            className="how-contract-artifact"
            data-tone={artifact === 'APPROVED' ? 'success' : undefined}
          >
            {artifact}
          </code>
        ))}
      </dd>
    </dl>
  );
}
