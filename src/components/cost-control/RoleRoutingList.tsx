import type { RoleRoute } from '../../constants/costControl';

export interface RoleRoutingListProps {
  readonly routes: readonly RoleRoute[];
}

export default function RoleRoutingList({ routes }: RoleRoutingListProps) {
  return (
    <div className="cost-card cost-routing">
      <h3 className="cost-heading">Model routing per role</h3>
      <ul className="cost-routes" aria-label="Model routing per role">
        {routes.map(({ role, modelClass }) => (
          <li key={role} className="cost-route" data-role={role} data-model-class={modelClass}>
            <span className="cost-route-role">{role}</span>
            <span className="cost-model" data-model-class={modelClass}>{modelClass}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
