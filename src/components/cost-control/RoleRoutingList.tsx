import type { ModelClass, RoleRoute } from '../../constants/costControl';

export interface RoleRoutingListProps {
  readonly routes: readonly RoleRoute[];
}

const MODEL_LEVEL_BARS: Readonly<Record<ModelClass, number>> = {
  Skipped: 0,
  Lightweight: 1,
  'Mid-tier': 2,
  Flagship: 3,
};

const LEVEL_SLOTS = [0, 1, 2] as const;

export default function RoleRoutingList({ routes }: RoleRoutingListProps) {
  return (
    <div className="cost-card cost-routing">
      <h3 className="cost-heading">Model routing per role</h3>
      <p className="cost-text">
        Claude, OpenAI and Gemini are routed by role and tier, so you pay for flagship reasoning
        only where it matters.
      </p>
      <ul className="cost-routes" aria-label="Model routing per role">
        {routes.map((route) => {
          const filledBars = MODEL_LEVEL_BARS[route.modelClass];

          return (
            <li
              key={route.role}
              className="cost-route"
              data-role={route.role}
              data-model-class={route.modelClass}
            >
              <span className="cost-route-role">{route.role}</span>
              <span className="cost-model" data-model-class={route.modelClass}>
                {filledBars > 0 ? (
                  <span className="cost-model-level" aria-hidden="true">
                    {LEVEL_SLOTS.map((slot) => (
                      <span
                        key={slot}
                        className="cost-model-bar"
                        data-filled={slot < filledBars ? 'true' : 'false'}
                      />
                    ))}
                  </span>
                ) : null}
                <span>
                  {route.modelClass}
                  {route.note ? <span className="cost-model-note"> · {route.note}</span> : null}
                </span>
              </span>
              {route.role === 'Reviewer' ? (
                <ul className="cost-route-notes">
                  <li>Different LLM family than Developer</li>
                  <li>
                    First-pass fixes on Lightweight, cap 2 loops →{' '}
                    <code>awaiting_user_input</code>
                  </li>
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
