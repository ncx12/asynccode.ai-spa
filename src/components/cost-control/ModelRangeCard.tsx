import type { ModelClass } from '../../constants/costControl';

type ActiveModelClass = Exclude<ModelClass, 'Skipped'>;

interface ModelScaleStep {
  readonly modelClass: ActiveModelClass;
  readonly bound?: 'min' | 'max';
  readonly boundToken?: 'minModel' | 'maxModel';
}

const MODEL_SCALE_STEPS: readonly ModelScaleStep[] = [
  { modelClass: 'Lightweight', bound: 'min', boundToken: 'minModel' },
  { modelClass: 'Mid-tier' },
  { modelClass: 'Flagship', bound: 'max', boundToken: 'maxModel' },
];

const MODEL_RANGE_FACTS: readonly string[] = [
  'Providers: Anthropic · OpenAI · Google',
  'CLI-first with HTTP API fallback',
  'Warm-batching for Fast-Track and Spec Lite',
  'Fallback on quotas, rate limits and retired model aliases',
];

export default function ModelRangeCard() {
  return (
    <div className="cost-card cost-range-guard">
      <h3 className="cost-heading">Model range guardrails</h3>

      <ol className="model-scale" aria-label="Model range scale">
        {MODEL_SCALE_STEPS.map((step) => (
          <li key={step.modelClass} className="model-scale-step" data-bound={step.bound}>
            <span className="model-scale-node" aria-hidden="true" />
            <span className="model-scale-label">{step.modelClass}</span>
            {step.boundToken ? (
              <span className="model-bound">
                <code>{step.boundToken}</code>
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      <p className="cost-text">
        Set per project or per ticket. Routing never goes below <code>minModel</code> or above{' '}
        <code>maxModel</code>.
      </p>

      <ul className="model-facts">
        {MODEL_RANGE_FACTS.map((fact) => (
          <li key={fact} className="model-fact">
            {fact}
          </li>
        ))}
      </ul>
    </div>
  );
}
