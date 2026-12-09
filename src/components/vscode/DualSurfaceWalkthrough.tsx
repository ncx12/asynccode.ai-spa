import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import {
  VSCODE_STEPS,
  type VscodePanel,
  type VscodeStep,
} from '../../constants/vscodeWorkflow';
import { resolveNextStageIndex } from '../how-it-works/HowStepper';

type SurfaceKind = 'web' | 'vscode';

const SURFACE_TITLES: Record<SurfaceKind, string> = {
  web: 'Web panel',
  vscode: 'VS Code',
};

interface SurfacePanelProps {
  readonly kind: SurfaceKind;
  readonly panel: VscodePanel;
}

function SurfacePanel({ kind, panel }: SurfacePanelProps) {
  return (
    <section
      className={`vscode-panel vscode-panel--${kind}`}
      data-surface={kind}
      aria-label={SURFACE_TITLES[kind]}
    >
      <p className="vscode-panel-role">{panel.role}</p>
      <h3 className="vscode-panel-headline">{panel.headline}</h3>
      <p className="vscode-panel-summary">{panel.summary}</p>
      <ul className="vscode-panel-bullets">
        {panel.bullets.map((bullet) => (
          <li key={bullet.id}>{bullet.content}</li>
        ))}
      </ul>
    </section>
  );
}

const tabId = (step: VscodeStep) => `vscode-tab-${step.id}`;
const panelId = (step: VscodeStep) => `vscode-panel-${step.id}`;

export default function DualSurfaceWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeStep = VSCODE_STEPS[activeIndex];

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setActiveIndex(index);
        return;
      }

      const nextIndex = resolveNextStageIndex(event.key, index, VSCODE_STEPS.length);
      if (nextIndex === null) {
        return;
      }

      event.preventDefault();
      setActiveIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus({ preventScroll: true });
    },
    [],
  );

  return (
    <div className="vscode-walkthrough">
      <div className="vscode-steps" role="tablist" aria-label="Dual-surface workflow steps">
        {VSCODE_STEPS.map((step, index) => {
          const selected = index === activeIndex;
          return (
            <button
              key={step.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={tabId(step)}
              className="vscode-step-tab"
              aria-selected={selected}
              aria-controls={panelId(step)}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="vscode-step-number">{step.number}</span>
              <span className="vscode-step-label">{step.tabLabel}</span>
            </button>
          );
        })}
      </div>

      <div
        className="vscode-split"
        role="tabpanel"
        id={panelId(activeStep)}
        aria-labelledby={tabId(activeStep)}
      >
        <SurfacePanel kind="web" panel={activeStep.po} />
        <SurfacePanel kind="vscode" panel={activeStep.engineer} />
      </div>
    </div>
  );
}
