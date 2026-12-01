import { HOW_STAGES } from '../../constants/howItWorks';
import StrokeIcon from '../icons/StrokeIcon';

export default function HowStageList() {
  return (
    <ol className="how-grid">
      {HOW_STAGES.map((stage) => (
        <li key={stage.id} className="how-card">
          <span className="how-step-num" aria-hidden="true">
            {stage.number}
          </span>
          <span className="how-card-icon" aria-hidden="true">
            <StrokeIcon size={24}>{stage.icon}</StrokeIcon>
          </span>
          <h3 className="how-card-title">{stage.title}</h3>
          <p className="how-card-desc">{stage.description}</p>
        </li>
      ))}
    </ol>
  );
}
