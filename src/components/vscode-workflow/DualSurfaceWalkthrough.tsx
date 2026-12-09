import { useRef, useState, type KeyboardEvent } from 'react';
import { resolveNextStageIndex } from '../how-it-works/HowStepper';

interface WalkthroughSurface {
  readonly windowTitle: string;
  readonly lines: readonly string[];
}

interface WalkthroughStep {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly web: WalkthroughSurface;
  readonly vscode: WalkthroughSurface;
}

export const VSCODE_WALKTHROUGH_STEPS: readonly WalkthroughStep[] = [
  {
    id: 'submit',
    number: '01',
    title: 'PO submits in Web',
    description: 'Describe the change in AI Intake and attach screenshots or a PRD.',
    web: {
      windowTitle: 'panel · AI Intake',
      lines: [
        'Describe the change in plain language',
        'Attach screenshots or a full PRD',
        'Approve the scoped Feature Request',
      ],
    },
    vscode: {
      windowTitle: 'VS Code · asyncode sidebar',
      lines: [
        'New Feature Request appears in your queue',
        'No context switch, no IDE restart',
      ],
    },
  },
  {
    id: 'inspect',
    number: '02',
    title: 'Engineer checks the spec',
    description: 'Read spec.md and ui-spec.md read-only, then reply or swap the agent.',
    web: {
      windowTitle: 'panel · Feature Request',
      lines: ['Status: spec ready for review', 'Engineer questions arrive as replies'],
    },
    vscode: {
      windowTitle: 'VS Code · spec.md (read-only)',
      lines: [
        'Open spec.md and ui-spec.md read-only',
        'Reply to the team from the editor',
        'Swap Agent without leaving VS Code',
      ],
    },
  },
  {
    id: 'execute',
    number: '03',
    title: 'Cloud executes & verifies',
    description: 'An isolated git worktree runs the task with live SSE and File-Collision Radar.',
    web: {
      windowTitle: 'panel · live progress',
      lines: ['Live SSE stream of agent activity', 'Verification results as they land'],
    },
    vscode: {
      windowTitle: 'VS Code · File-Collision Radar',
      lines: [
        'Runs in an isolated git worktree',
        'Radar flags files your local edits share with the task',
        'Zero git stash required',
      ],
    },
  },
  {
    id: 'review',
    number: '04',
    title: 'Review, preview & merge',
    description:
      'Inspect the Virtual Diff and the *.asyncode.dev preview, then merge or take over locally.',
    web: {
      windowTitle: 'panel · *.asyncode.dev preview',
      lines: ['Open the live preview', 'Approve and merge the Pull Request'],
    },
    vscode: {
      windowTitle: 'VS Code · asyncode-worktree://',
      lines: [
        'Review the Virtual Diff (asyncode-worktree://)',
        'Merge PR from the editor',
        'Or Checkout in New Local Worktree',
      ],
    },
  },
];

interface SurfaceWindowProps {
  readonly side: 'web' | 'vscode';
  readonly role: string;
  readonly surface: WalkthroughSurface;
}

function SurfaceWindow({ side, role, surface }: SurfaceWindowProps) {
  return (
    <figure className="how-window vscode-surface" data-surface={side}>
      <div className="how-window-bar">
        <span className="how-window-dots" aria-hidden="true">
          <span className="how-window-dot" />
          <span className="how-window-dot" />
          <span className="how-window-dot" />
        </span>
        <span className="how-window-title">{surface.windowTitle}</span>
        <span className="how-window-note">{role}</span>
      </div>
      <div className="how-window-body">
        <ul className="vscode-surface-lines">
          {surface.lines.map((line) => (
            <li key={line} className="vscode-surface-line">
              {line}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

export default function DualSurfaceWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = VSCODE_WALKTHROUGH_STEPS;
  const activeStep = steps[activeIndex] ?? steps[0]!;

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
        aria-label="Dual-surface workflow steps"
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
              id={`vscode-tab-${step.id}`}
              className="vscode-tab"
              aria-selected={isSelected}
              aria-controls={`vscode-panel-${step.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="vscode-tab-num" aria-hidden="true">
                {step.number}
              </span>
              <span className="vscode-tab-title">{step.title}</span>
              <span className="vscode-tab-desc">{step.description}</span>
            </button>
          );
        })}
      </div>

      {steps.map((step) => {
        const isActive = step.id === activeStep.id;
        return (
          <div
            key={step.id}
            id={`vscode-panel-${step.id}`}
            role="tabpanel"
            aria-labelledby={`vscode-tab-${step.id}`}
            className="vscode-panel"
            tabIndex={isActive ? 0 : -1}
            hidden={!isActive}
            data-active={isActive ? 'true' : 'false'}
          >
            <SurfaceWindow side="web" role="Product Owner / Client (Web)" surface={step.web} />
            <SurfaceWindow side="vscode" role="Engineer / Tech Lead (VS Code)" surface={step.vscode} />
          </div>
        );
      })}
    </div>
  );
}
