import { useRef, useState, type KeyboardEvent } from 'react';
import {
  VSCODE_STEPS_ARIA_LABEL,
  VSCODE_SURFACE_ROLES,
  VSCODE_WORKFLOW_STEPS,
  type VsCodeSurfacePane,
} from '../../constants/vscodeWorkflow';
import { resolveNextStageIndex } from '../how-it-works/HowStepper';

interface SurfaceWindowProps {
  readonly surface: keyof typeof VSCODE_SURFACE_ROLES;
  readonly pane: VsCodeSurfacePane;
}

function SurfaceWindow({ surface, pane }: SurfaceWindowProps) {
  const { role, note } = VSCODE_SURFACE_ROLES[surface];
  return (
    <article className="how-window vscode-surface-pane" data-surface={surface}>
      <div className="how-window-bar">
        <span className="how-window-dots" aria-hidden="true">
          <span className="how-window-dot" />
          <span className="how-window-dot" />
          <span className="how-window-dot" />
        </span>
        <span className="how-window-title">{pane.windowTitle}</span>
        <span className="how-window-note">{note}</span>
      </div>
      <div className="how-window-body">
        <div>
          <p className="vscode-role">{role}</p>
          <h3 className="vscode-pane-title">{pane.title}</h3>
        </div>
        <p className="vscode-pane-summary">{pane.summary}</p>
        <ul className="vscode-surface-list">
          {pane.rows.map((row) => (
            <li key={row.label} className="vscode-surface-row" data-tone={row.tone ?? 'default'}>
              <span className="vscode-surface-label">{row.label}</span>
              <span className="vscode-surface-detail">{row.detail}</span>
            </li>
          ))}
        </ul>
        <ul className="vscode-chips">
          {pane.chips.map((chip) => (
            <li key={chip} className="vscode-chip">
              {chip}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function DualSurfaceWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = VSCODE_WORKFLOW_STEPS;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveIndex(index);
      return;
    }

    const nextIndex = resolveNextStageIndex(event.key, index, steps.length);
    if (nextIndex === null) return;

    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus({ preventScroll: true });
  };

  return (
    <div className="vscode-walkthrough">
      <div
        className="vscode-tablist"
        role="tablist"
        aria-orientation="horizontal"
        aria-label={VSCODE_STEPS_ARIA_LABEL}
      >
        {steps.map((step, index) => {
          const isSelected = index === activeIndex;
          return (
            <button
              key={step.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`vscode-tab-${step.number}`}
              className="vscode-tab"
              aria-selected={isSelected}
              aria-controls={`vscode-panel-${step.number}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="vscode-tab-num" aria-hidden="true">
                {step.number}
              </span>
              <span className="vscode-tab-label">{step.label}</span>
              <span className="vscode-tab-desc">{step.description}</span>
            </button>
          );
        })}
      </div>

      <div className="vscode-panel-stack">
        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={step.id}
              id={`vscode-panel-${step.number}`}
              role="tabpanel"
              aria-labelledby={`vscode-tab-${step.number}`}
              className="vscode-split-panel"
              tabIndex={isActive ? 0 : -1}
              data-active={isActive ? 'true' : 'false'}
            >
              <p className="vscode-sync">
                <span className="vscode-chip">{step.syncDirection}</span>
                <span>{step.syncText}</span>
              </p>
              <div className="vscode-split-grid">
                <SurfaceWindow surface="web" pane={step.web} />
                <SurfaceWindow surface="vscode" pane={step.vscode} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
