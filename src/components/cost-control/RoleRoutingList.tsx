import type { RoleRoute } from '../../constants/costControl';

export interface RoleRoutingListProps {
  readonly routes: readonly RoleRoute[];
}

export default function RoleRoutingList({ routes }: RoleRoutingListProps) {
  return (
    <div className="cost-card cost-routing">
      <div className="cost-panel-head">
        <span className="cost-eyebrow">02 · Models</span>
        <h3 className="cost-heading">Model routing per role</h3>
      </div>
      <ul className="cost-routes" aria-label="Model routing per role">
        {routes.map(({ role, modelClass, note }) => (
          <li key={role} className="cost-route" data-role={role} data-model-class={modelClass}>
            <span className="cost-route-label">
              <span className="cost-route-role">{role}</span>
              {note ? <span className="cost-route-note">{note}</span> : null}
            </span>
            <span className="cost-model" data-model-class={modelClass}>
              {modelClass}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
