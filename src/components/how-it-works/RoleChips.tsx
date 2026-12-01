import { HOW_ROLES, type HowRole } from '../../constants/howItWorks';

export interface RoleChipsProps {
  readonly activeRoles: readonly HowRole[];
}

export default function RoleChips({ activeRoles }: RoleChipsProps) {
  return (
    <div className="how-roles-wrap">
      <ul className="how-roles" aria-label="Roles">
        {HOW_ROLES.map((role) => {
          const isActive = activeRoles.includes(role);

          return (
            <li key={role} className="how-role" data-active={isActive ? 'true' : 'false'}>
              {role}
              {isActive ? <span className="visually-hidden"> (active)</span> : null}
            </li>
          );
        })}
      </ul>
      {activeRoles.length === 0 ? (
        <p className="visually-hidden">No role active yet</p>
      ) : null}
    </div>
  );
}
