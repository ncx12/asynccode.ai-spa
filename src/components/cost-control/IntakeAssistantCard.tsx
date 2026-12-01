import {
  COMPLEXITY_TIER_MAX,
  INTAKE_EXCHANGE,
  INTAKE_STEPS,
  type ComplexityTier,
} from '../../constants/costControl';
import StrokeIcon from '../icons/StrokeIcon';

interface IntakeAssistantCardProps {
  readonly tier: ComplexityTier;
}

export default function IntakeAssistantCard({ tier }: IntakeAssistantCardProps) {
  return (
    <div className="cost-card cost-intake">
      <div className="cost-intake-header">
        <span className="cost-intake-icon">
          <StrokeIcon size={20}>
            <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z" />
            <path d="M9.6 9.4a2.4 2.4 0 1 1 3.4 2.2c-.6.3-1 .8-1 1.5v.4" />
            <path d="M12 16.4h.01" />
          </StrokeIcon>
        </span>
        <p className="cost-eyebrow">00 · Before the pipeline starts</p>
      </div>
      <h3>Intake AI Assistant</h3>
      <p className="cost-text">The first cost control happens before any agent writes code.</p>
      <ol className="cost-intake-steps" role="list">
        {INTAKE_STEPS.map(({ title, description }, index) => (
          <li key={title}>
            <span className="cost-intake-step-number" aria-hidden="true">{index + 1}</span>
            <p><strong>{title}</strong> {description}</p>
          </li>
        ))}
      </ol>
      <div className="cost-intake-mock">
        <dl>
          <dt>{INTAKE_EXCHANGE.assistantLabel}</dt>
          <dd>{INTAKE_EXCHANGE.assistantMessage}</dd>
          <dt>{INTAKE_EXCHANGE.userLabel}</dt>
          <dd>{INTAKE_EXCHANGE.userMessage}</dd>
        </dl>
        <p className="cost-intake-result">
          Complexity Tier assigned: <strong>{tier}/{COMPLEXITY_TIER_MAX}</strong>
        </p>
      </div>
      <p className="cost-intake-thesis">
        Rework is eliminated before the first implementation token is spent.
      </p>
    </div>
  );
}
