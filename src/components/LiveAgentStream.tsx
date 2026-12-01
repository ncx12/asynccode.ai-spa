import type { ReactNode } from 'react';

interface StreamFeaturePoint {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

type StreamRole = 'architect' | 'developer' | 'you' | 'reviewer';

interface StreamLogEntry {
  readonly id: string;
  readonly role: StreamRole;
  readonly roleLabel: string;
  readonly text: string;
}

const STREAM_FEATURE_POINTS: readonly StreamFeaturePoint[] = [
  {
    id: 'realtime',
    title: 'Real-time stream',
    description: 'Reasoning, tool calls, and test runs streamed live as each agent works.',
  },
  {
    id: 'contact',
    title: 'Contact a running agent',
    description: 'Send guidance mid-flight without restarting the ticket.',
  },
  {
    id: 'checkpoints',
    title: 'Q&A checkpoints',
    description: (
      <>
        Agents pause on <code>awaiting_user_input</code> instead of guessing.
      </>
    ),
  },
];

const STREAM_LOG_ENTRIES: readonly StreamLogEntry[] = [
  {
    id: 'architect-graph',
    role: 'architect',
    roleLabel: 'Architect',
    text: 'Reading Code Graph and mapping touched modules before implementation.',
  },
  {
    id: 'developer-start',
    role: 'developer',
    roleLabel: 'Developer',
    text: 'Implementing validation update in isolated git worktree.',
  },
  {
    id: 'user-guidance',
    role: 'you',
    roleLabel: 'You',
    text: '→ Developer: reuse the existing validator',
  },
  {
    id: 'developer-apply',
    role: 'developer',
    roleLabel: 'Developer',
    text: 'Guidance applied. Reusing canonical validator and running unit tests.',
  },
  {
    id: 'reviewer-audit',
    role: 'reviewer',
    roleLabel: 'Reviewer',
    text: 'Cross-model diff audit started from an independent LLM family.',
  },
  {
    id: 'reviewer-pass',
    role: 'reviewer',
    roleLabel: 'Reviewer',
    text: 'No blocking defects found. Ready for visual audit and pull request.',
  },
];

export default function LiveAgentStream() {
  return (
    <section
      id="live-stream"
      className="section-live-stream section-pad section-fade"
      aria-labelledby="live-stream-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow stream-eyebrow">LIVE AGENT STREAM</span>
          <h2 id="live-stream-heading" className="section-heading">
            Watch agents work—and step in mid-flight.
          </h2>
          <p className="section-lead">
            Follow every tool call and test run as it happens, steer a running agent with direct
            guidance, and resolve blockers at explicit checkpoints.
          </p>
        </header>

        <div className="stream-layout">
          <ul className="stream-points">
            {STREAM_FEATURE_POINTS.map((point) => (
              <li key={point.id} className="stream-point">
                <h3 className="stream-point-title">{point.title}</h3>
                <p className="stream-point-desc">{point.description}</p>
              </li>
            ))}
          </ul>

          <figure className="how-window stream-window">
            <div className="how-window-bar">
              <span className="how-window-dots" aria-hidden="true">
                <span className="how-window-dot" />
                <span className="how-window-dot" />
                <span className="how-window-dot" />
              </span>
              <span className="how-window-title">live-agent-stream</span>
              <span className="how-window-note">Live channel</span>
            </div>

            <div className="how-window-body">
              <ol className="stream-log">
                {STREAM_LOG_ENTRIES.map((entry) => (
                  <li key={entry.id} className="stream-log-line" data-role={entry.role}>
                    <span className="stream-role" data-role={entry.role}>
                      {entry.roleLabel}
                    </span>{' '}
                    <span className="stream-message">{entry.text}</span>
                  </li>
                ))}
              </ol>
            </div>

            <figcaption className="stream-caption">Illustrative stream</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
