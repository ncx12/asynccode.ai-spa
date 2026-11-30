import type { ReactNode } from 'react';

export interface CostControlMechanism {
  readonly label: string;
  readonly title: string;
  readonly description: ReactNode;
}

const MECHANISMS: readonly CostControlMechanism[] = [
  {
    label: 'NO VENDOR LOCK-IN',
    title: 'Best-of-Breed Multi-LLM Routing',
    description: (
      <>
        Combine Anthropic Claude, OpenAI GPT / o-series, and Google Gemini in one workflow. Pair one
        family for implementation with a different family for independent Code Review, and configure{' '}
        <code>minModel</code>–<code>maxModel</code> guardrails per project or ticket.
      </>
    ),
  },
  {
    label: '10-LEVEL COMPLEXITY SCALE',
    title: 'Pay for Intelligence Only When Needed',
    description:
      'Every ticket and subtask is scored on a 1–10 complexity scale. Lightweight models handle Q&A, triage, sanity checks, and straightforward edits; flagship models activate only when architectural difficulty justifies the cost.',
  },
  {
    label: 'TIERED ESCALATION & LOOP CAPS',
    title: 'Zero Runaway Token Burn',
    description: (
      <>
        First-pass review fixes run on a fast, low-cost model; only unresolved issues escalate to a
        top-tier model. After two failed fix loops, the task pauses cleanly for human guidance (
        <code>awaiting_user_input</code>) instead of burning tokens endlessly.
      </>
    ),
  },
  {
    label: 'KV-CACHE + CLI-FIRST HYBRID',
    title: 'Maximum Input Efficiency',
    description: (
      <>
        Cacheable static repository prefixes maximize prompt KV-cache reuse across multi-step runs,
        while optional per-project local CLI providers (<code>cli:openai</code>,{' '}
        <code>cli:anthropic</code>) run first before seamlessly falling back to HTTP APIs—with exact
        gross &amp; net cost visibility on every PR.
      </>
    ),
  },
];

export default function MultiLlmCostControl() {
  return (
    <section
      id="multi-llm"
      className="section-multi-llm section-pad section-fade"
      aria-labelledby="multi-llm-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">MULTI-LLM &amp; COST CONTROL</span>
          <h2 id="multi-llm-heading" className="section-heading">
            Right model for every role. Built to cut AI spend—not burn it.
          </h2>
          <p className="section-lead">
            Running a single frontier model on every prompt drains your token budget and creates
            blind spots. <strong>asyncode.ai</strong> orchestrates multiple LLM families across
            every stage of delivery.
          </p>
        </header>

        <ul className="multi-llm-grid">
          {MECHANISMS.map((mechanism) => (
            <li className="multi-llm-card" key={mechanism.label}>
              <span className="multi-llm-label">{mechanism.label}</span>
              <h3 className="multi-llm-title">{mechanism.title}</h3>
              <p className="multi-llm-description">{mechanism.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
