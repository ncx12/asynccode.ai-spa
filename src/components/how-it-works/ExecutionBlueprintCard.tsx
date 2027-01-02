import StrokeIcon from '../icons/StrokeIcon';

interface BlueprintControl {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

interface BlueprintSampleTask {
  readonly code: string;
  readonly title: string;
  readonly role: string;
  readonly model: string;
  readonly effort: string;
  readonly scope: string;
}

export const EXECUTION_BLUEPRINT_HEADING =
  'Inspect the Execution Blueprint before a single line of code is written';

export const EXECUTION_BLUEPRINT_LEAD =
  'Before Developer agents touch your repository, Asyncode builds an editable Execution Blueprint at Plan Gate - showing every subtask, File Scope Guardrails, per-role multi-agent routing, and calibrated USD cost.';

export const EXECUTION_BLUEPRINT_CONTROLS: readonly BlueprintControl[] = [
  {
    id: 'subtasks',
    title: 'Editable subtasks & wave graph',
    description:
      'Review, edit, or toggle individual subtasks and parallel waves before approving execution.',
  },
  {
    id: 'file-scope',
    title: 'File Scope Guardrails',
    description:
      'Lock the exact allowlist of files and directories an agent may modify for the ticket.',
  },
  {
    id: 'multi-agent',
    title: 'Per-role model & effort routing',
    description:
      'Override the model family or reasoning effort (Low / Medium / High) for Architect, Designer, Developer, and Reviewer.',
  },
  {
    id: 'cost-estimate',
    title: 'Calibrated USD cost & budget cap',
    description:
      'See the historical cost range upfront for BYOK or Managed AI with a hard per-ticket spend cap.',
  },
];

const BLUEPRINT_SAMPLE_TASKS: readonly BlueprintSampleTask[] = [
  {
    code: 'T001',
    title: 'Add CSV export serializer & endpoint',
    role: 'Developer',
    model: 'Claude Sonnet',
    effort: 'High',
    scope: 'src/api/invoices/export.ts',
  },
  {
    code: 'T002',
    title: 'Wire export button & loading state',
    role: 'Developer',
    model: 'Gemini Flash',
    effort: 'Medium',
    scope: 'src/components/InvoicesToolbar.tsx',
  },
  {
    code: 'T003',
    title: 'Cross-model review + SAST & Health Delta',
    role: 'Reviewer',
    model: 'OpenAI GPT',
    effort: 'Medium',
    scope: 'tests/invoices-export.test.ts',
  },
];

export default function ExecutionBlueprintCard() {
  return (
    <article
      id="execution-blueprint"
      className="execution-blueprint"
      aria-labelledby="execution-blueprint-heading"
    >
      <header className="execution-blueprint-header">
        <span className="execution-blueprint-eyebrow">PRE-FLIGHT EXECUTION BLUEPRINT · PLAN GATE</span>
        <h3 id="execution-blueprint-heading" className="execution-blueprint-title">
          {EXECUTION_BLUEPRINT_HEADING}
        </h3>
        <p className="execution-blueprint-lead">{EXECUTION_BLUEPRINT_LEAD}</p>
      </header>

      <div className="execution-blueprint-body">
        <ul className="execution-blueprint-controls" aria-label="Execution Blueprint controls">
          {EXECUTION_BLUEPRINT_CONTROLS.map((control) => (
            <li key={control.id} className="execution-blueprint-control" data-control={control.id}>
              <span className="execution-blueprint-control-icon" aria-hidden="true">
                <StrokeIcon size={16}>
                  <polyline points="20 6 9 17 4 12" />
                </StrokeIcon>
              </span>
              <div className="execution-blueprint-control-copy">
                <strong className="execution-blueprint-control-title">{control.title}</strong>
                <p className="execution-blueprint-control-desc">{control.description}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="execution-blueprint-preview" aria-label="Illustrative Execution Blueprint snapshot">
          <div className="execution-blueprint-preview-bar">
            <span className="execution-blueprint-preview-title">execution-blueprint · FR #418</span>
            <span className="plan-tag">Plan Gate · Ready</span>
          </div>

          <ul className="execution-blueprint-tasks">
            {BLUEPRINT_SAMPLE_TASKS.map((task) => (
              <li key={task.code} className="execution-blueprint-task">
                <div className="execution-blueprint-task-top">
                  <code className="execution-blueprint-task-code">{task.code}</code>
                  <span className="execution-blueprint-task-title">{task.title}</span>
                </div>
                <div className="execution-blueprint-task-meta">
                  <span className="execution-blueprint-chip">{task.role} · {task.model}</span>
                  <span className="execution-blueprint-chip">Effort: {task.effort}</span>
                  <code className="execution-blueprint-scope">{task.scope}</code>
                </div>
              </li>
            ))}
          </ul>

          <div className="execution-blueprint-footer">
            <span>File Scope: 3 allowed paths</span>
            <span>Calibrated est.: $1.40–$1.95</span>
          </div>
        </div>
      </div>
    </article>
  );
}
