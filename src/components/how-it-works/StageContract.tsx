import type { HowStageContract } from '../../constants/howItWorks';
import StrokeIcon from '../icons/StrokeIcon';

const USER_ICON = (
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.6-3.6 4.4-5.4 8-5.4s6.4 1.8 8 5.4" />
  </>
);

export interface StageContractProps {
  readonly contract: HowStageContract;
}

export default function StageContract({ contract }: StageContractProps) {
  return (
    <>
      <dl className="how-contract">
        <dt className="how-contract-term" data-actor="you">
          <span className="how-contract-actor-badge">
            <StrokeIcon size={14}>{USER_ICON}</StrokeIcon>
            <span>You</span>
          </span>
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
      <ul className="how-edge" aria-label="What sets this step apart">
        <li className="how-edge-item" data-kind="agent">
          <span className="how-edge-label">Agent</span>
          <span className="how-edge-value">{contract.edge.agent}</span>
        </li>
        <li className="how-edge-item" data-kind="gate">
          <span className="how-edge-label">
            <StrokeIcon size={14}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </StrokeIcon>
            Gate
          </span>
          <span className="how-edge-value">{contract.edge.gate}</span>
        </li>
        <li className="how-edge-item" data-kind="oneshot">
          <span className="how-edge-label">vs oneshot</span>
          <span className="how-edge-value">{contract.edge.vsOneshot}</span>
        </li>
      </ul>
    </>
  );
}
