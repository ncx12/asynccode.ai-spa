import type { ReactNode } from 'react';
import {
  CODE_HEALTH_HEADING,
  CODE_HEALTH_ITEMS,
  CODE_HEALTH_LEAD,
  type CodeHealthItemId,
} from '../../constants/codeHealth';
import StrokeIcon from '../icons/StrokeIcon';
import CodeHealthDiagram from './CodeHealthDiagram';

const CODE_HEALTH_ITEM_ICONS: Record<CodeHealthItemId, ReactNode> = {
  'code-graph': (
    <>
      <circle cx="5" cy="12" r="2" />
      <circle cx="19" cy="5" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M7 11l10-5M7 13l10 5" />
    </>
  ),
  'code-wiki': (
    <>
      <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
      <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
    </>
  ),
  constitutions: (
    <>
      <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" />
      <polyline points="9 12 11 14 15 10" />
    </>
  ),
  'run-evidence': (
    <>
      <line x1="6" y1="20" x2="6" y2="12" />
      <line x1="12" y1="20" x2="12" y2="6" />
      <line x1="18" y1="20" x2="18" y2="14" />
    </>
  ),
};

export default function CodeHealthPanel() {
  return (
    <article className="code-health" aria-labelledby="code-health-heading">
      <header className="code-health-header">
        <span className="code-health-icon" aria-hidden="true">
          <StrokeIcon size={20}>
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </StrokeIcon>
        </span>
        <h3 id="code-health-heading" className="code-health-title">
          {CODE_HEALTH_HEADING}
        </h3>
        <p className="code-health-lead">{CODE_HEALTH_LEAD}</p>
      </header>
      {CODE_HEALTH_ITEMS.length > 0 && (
        <ul className="code-health-list">
          {CODE_HEALTH_ITEMS.map((item) => (
            <li key={item.id} className="code-health-item" data-item={item.id}>
              <span className="code-health-item-icon" aria-hidden="true">
                <StrokeIcon size={16}>{CODE_HEALTH_ITEM_ICONS[item.id]}</StrokeIcon>
              </span>
              <span className="code-health-item-body">
                <strong className="code-health-item-title">{item.title}</strong>
                <span className="code-health-item-desc">{item.description}</span>
                {item.link && (
                  <a className="code-health-link" href={item.link.href}>
                    {item.link.label}
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      <CodeHealthDiagram />
    </article>
  );
}
