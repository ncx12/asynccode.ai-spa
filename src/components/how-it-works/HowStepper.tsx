import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import { HOW_STAGES } from '../../constants/howItWorks';
import StrokeIcon from '../icons/StrokeIcon';
import ArtifactPanel from './ArtifactPanel';
import RoleChips from './RoleChips';
import StageContract from './StageContract';
import { useStageScroll } from './useStageScroll';

export function resolveNextStageIndex(
  key: string,
  currentIndex: number,
  count: number,
): number | null {
  if (count <= 0) {
    return null;
  }

  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return (currentIndex + 1) % count;
    case 'ArrowUp':
    case 'ArrowLeft':
      return (currentIndex - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

function isElementOutsideViewport(element: HTMLElement): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const viewportHeight = window.innerHeight;
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  return rect.top < 0 || rect.bottom > viewportHeight;
}

function focusTabWithoutJump(tabElement: HTMLButtonElement | null): void {
  if (!tabElement) {
    return;
  }

  tabElement.focus({ preventScroll: true });

  if (typeof tabElement.scrollIntoView === 'function' && isElementOutsideViewport(tabElement)) {
    tabElement.scrollIntoView({ block: 'center' });
  }
}

export default function HowStepper() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleStageChange = useCallback((nextIndex: number) => {
    if (nextIndex >= 0 && nextIndex < HOW_STAGES.length) {
      setActiveIndex(nextIndex);
    }
  }, []);

  useStageScroll(stepRefs, trackRef, handleStageChange);

  if (HOW_STAGES.length === 0) {
    return null;
  }

  const activeStage = HOW_STAGES[activeIndex] ?? HOW_STAGES[0]!;

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveIndex(index);
      return;
    }

    const nextIndex = resolveNextStageIndex(event.key, index, HOW_STAGES.length);
    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    focusTabWithoutJump(stepRefs.current[nextIndex] ?? null);
  };

  return (
    <div className="how-layout">
      <div className="how-stepper">
        <div ref={trackRef} className="how-track" aria-hidden="true">
          <span className="how-track-fill" />
        </div>
        <div
          className="how-tablist"
          role="tablist"
          aria-orientation="vertical"
          aria-labelledby="how-heading"
        >
          {HOW_STAGES.map((stage, index) => {
            const isSelected = index === activeIndex;
            const tabId = `how-tab-${stage.id}`;
            const panelId = `how-panel-${stage.id}`;
            const titleId = `how-tab-title-${stage.id}`;
            const descId = `how-tab-desc-${stage.id}`;

            return (
              <button
                key={stage.id}
                ref={(element) => {
                  stepRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={tabId}
                className="how-tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                aria-labelledby={titleId}
                aria-describedby={descId}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <span className="how-node" aria-hidden="true">
                  <StrokeIcon size={20}>{stage.icon}</StrokeIcon>
                </span>
                <span className="how-step-body">
                  <span className="how-step-num" aria-hidden="true">
                    {stage.number}
                  </span>
                  <span id={titleId} className="how-stage-title">
                    {stage.title}
                  </span>
                  <span id={descId} className="how-step-desc">
                    {stage.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="how-panel-column">
        <RoleChips activeRoles={activeStage.roles} />
        <div className="how-panel-stack">
          {HOW_STAGES.map((stage, index) => {
            const isActive = index === activeIndex;

            return (
              <div
                key={stage.id}
                id={`how-panel-${stage.id}`}
                role="tabpanel"
                aria-labelledby={`how-tab-title-${stage.id}`}
                tabIndex={isActive ? 0 : -1}
                data-active={isActive ? 'true' : 'false'}
                className="how-panel"
              >
                <StageContract contract={stage.contract} />
                <ArtifactPanel windowTitle={stage.windowTitle} screenshot={stage.screenshot} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
