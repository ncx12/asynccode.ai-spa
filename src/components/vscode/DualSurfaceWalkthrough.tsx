import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import {
  VSCODE_SPLIT_NOTE,
  VSCODE_STEPS,
  type VscodeStep,
  type VscodeSurface,
  type VscodeSurfaceRow,
} from '../../constants/vscodeWorkflow';
import StrokeIcon from '../icons/StrokeIcon';
import { resolveNextStageIndex } from '../how-it-works/HowStepper';

type SurfaceKind = 'web' | 'vscode';

const tabId = (step: VscodeStep) => `vscode-tab-${step.number}`;
const panelId = (step: VscodeStep) => `vscode-panel-${step.number}`;

function SurfaceRow({ row }: { readonly row: VscodeSurfaceRow }) {
  switch (row.kind) {
    case 'text':
      return <li className="vscode-row vscode-row--text">{row.content}</li>;
    case 'file':
      return (
        <li className="vscode-row vscode-row--file">
          <span className="vscode-row-file-name">{row.name}</span>
          {row.badge ? <span className="vscode-row-badge">{row.badge}</span> : null}
        </li>
      );
    case 'status':
      return (
        <li className="vscode-row vscode-row--status">
          <span className="vscode-status-dot" data-tone={row.tone} aria-hidden="true" />
          <span>{row.label}</span>
        </li>
      );
    case 'action':
      return (
        <li className="vscode-row vscode-row--action">
          {row.labels.map((label) => (
            <span key={label} className="vscode-action-chip">
              {label}
            </span>
          ))}
        </li>
      );
  }
}

function SurfaceWindow({ kind, surface }: { readonly kind: SurfaceKind; readonly surface: VscodeSurface }) {
  return (
    <div className="how-window vscode-surface-window" data-surface={kind}>
      <div className="how-window-bar">
        <span className="how-window-dots" aria-hidden="true">
          <span className="how-window-dot" />
          <span className="how-window-dot" />
          <span className="how-window-dot" />
        </span>
        <h3 className="how-window-title">{surface.title}</h3>
      </div>
      <div className="vscode-window-main">
        {kind === 'vscode' ? (
          <div className="vscode-activity-bar" aria-hidden="true">
            <StrokeIcon size={16}>
              <path d="M6 3h8l4 4v14H6z" />
              <path d="M14 3v4h4" />
            </StrokeIcon>
            <StrokeIcon size={16}>
              <circle cx="11" cy="11" r="6" />
              <path d="m20 20-4.5-4.5" />
            </StrokeIcon>
            <StrokeIcon size={16}>
              <circle cx="6" cy="5" r="2" />
              <circle cx="6" cy="19" r="2" />
              <circle cx="18" cy="9" r="2" />
              <path d="M6 7v10M18 11c0 4-6 3-12 6" />
            </StrokeIcon>
          </div>
        ) : null}
        <ul className="how-window-body vscode-surface-lines">
          {surface.rows.map((row, index) => (
            <SurfaceRow key={`${row.kind}-${index}`} row={row} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function DualSurfaceWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }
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
  }, []);

  return (
    <div className="vscode-walkthrough">
      <div className="vscode-tablist" role="tablist" aria-label="Dual-surface workflow steps">
        {VSCODE_STEPS.map((step, index) => {
          const selected = index === activeIndex;
          return (
            <button
              key={step.number}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={tabId(step)}
              className="vscode-tab"
              aria-selected={selected}
              aria-controls={panelId(step)}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="vscode-tab-number">{step.number}</span>
              <span className="vscode-tab-label">{step.tabLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="vscode-panels">
        {VSCODE_STEPS.map((step, index) => {
          const active = index === activeIndex;
          return (
            <div
              key={step.number}
              className="vscode-panel"
              role="tabpanel"
              id={panelId(step)}
              aria-labelledby={tabId(step)}
              data-active={active}
              tabIndex={active ? 0 : -1}
            >
              <p className="vscode-step-summary">{step.summary}</p>
              <div className="vscode-split">
                <SurfaceWindow kind="web" surface={step.web} />
                <span className="vscode-handoff" aria-hidden="true">
                  <StrokeIcon size={16}>
                    <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
                  </StrokeIcon>
                </span>
                <SurfaceWindow kind="vscode" surface={step.vscode} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="vscode-split-note">{VSCODE_SPLIT_NOTE}</p>
    </div>
  );
}
