import { HOW_STAGES } from '../../constants/howItWorks';
import StrokeIcon from '../icons/StrokeIcon';
import ArtifactPanel from './ArtifactPanel';
import RoleChips from './RoleChips';
import StageContract from './StageContract';

export default function HowStageList() {
  return (
    <ol className="how-list">
      {HOW_STAGES.map((stage) => (
        <li key={stage.id} className="how-stage">
          <div className="how-stage-head">
            <span className="how-step-num" aria-hidden="true">
              {stage.number}
            </span>
            <span className="how-node" aria-hidden="true">
              <StrokeIcon size={20}>{stage.icon}</StrokeIcon>
            </span>
          </div>
          <h3 className="how-stage-title">{stage.title}</h3>
          <p className="how-stage-desc">{stage.description}</p>
          <RoleChips activeRoles={stage.roles} />
          <StageContract contract={stage.contract} />
          <div className="how-window-glow">
            <ArtifactPanel windowTitle={stage.windowTitle} screenshot={stage.screenshot} />
          </div>
        </li>
      ))}
    </ol>
  );
}
