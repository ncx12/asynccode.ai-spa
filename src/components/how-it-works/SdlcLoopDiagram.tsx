import '../../styles/media-visuals.css';
import StrokeIcon from '../icons/StrokeIcon';

const SDLC_SOURCES = [
  { id: 'github', label: 'GitHub' },
  { id: 'gitlab', label: 'GitLab' },
  { id: 'local-git', label: 'Local Git' },
] as const;

const SDLC_WORKTREES = [
  { id: 'wt-a', label: 'wt/feature-a', tag: 'isolated', tone: 'info' as const },
  { id: 'wt-b', label: 'wt/feature-b', tag: 'isolated', tone: 'info' as const },
  { id: 'queue', label: 'depends_on → queued', tag: 'ordered', tone: 'neutral' as const },
] as const;

const SDLC_LOOP_PILLS = [
  { id: 'intake', num: '01', label: 'Intake' },
  { id: 'spec', num: '02', label: 'Spec/UI' },
  { id: 'implement', num: '03', label: 'Implement' },
  { id: 'quality-gate', num: '04', label: 'Quality Gate', tone: 'success' as const },
  { id: 'preview', num: '05', label: 'Preview' },
  { id: 'merge', num: '06', label: 'Merge' },
  { id: 'maintenance', num: '07', label: 'Maintenance', loopsBack: true },
] as const;

export default function SdlcLoopDiagram() {
  return (
    <figure
      className="media-diagram sdlc-loop-diagram"
      aria-label="Multi-project closed-loop SDLC architecture"
    >
      <div className="media-diagram-head">
        <span className="media-diagram-eyebrow">MULTI-PROJECT CLOSED-LOOP SDLC</span>
        <span className="media-diagram-badge">Isolated worktrees</span>
      </div>

      <div className="sdlc-diagram-grid">
        <div className="sdlc-zone sdlc-zone--sources">
          <div className="sdlc-zone-head">
            <span className="sdlc-zone-label">Repositories</span>
          </div>
          <div className="sdlc-zone-body">
            <ul className="sdlc-source-list" aria-label="Supported Git sources">
              {SDLC_SOURCES.map((source) => (
                <li key={source.id} className="sdlc-source-chip">
                  <StrokeIcon size={14}>
                    <circle cx="6" cy="6" r="2.5" />
                    <circle cx="18" cy="18" r="2.5" />
                    <path d="M6 8.5V15a3 3 0 0 0 3 3h6.5" />
                  </StrokeIcon>
                  <span>{source.label}</span>
                </li>
              ))}
            </ul>
            <svg
              className="sdlc-zone-connector"
              viewBox="0 0 32 80"
              width={28}
              height={76}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M2 14 C16 14 16 40 30 40" />
              <path d="M2 40 H30" />
              <path d="M2 66 C16 66 16 40 30 40" />
              <path d="M26 36 L30 40 L26 44" />
            </svg>
          </div>
        </div>

        <div className="sdlc-zone sdlc-zone--worktrees">
          <div className="sdlc-zone-head">
            <span className="sdlc-zone-label">Parallel Worktrees</span>
          </div>
          <div className="sdlc-zone-body">
            <ul className="sdlc-worktree-list" aria-label="Parallel isolated git worktrees">
              {SDLC_WORKTREES.map((wt) => (
                <li
                  key={wt.id}
                  className="sdlc-worktree-item"
                  data-tone={wt.tone === 'info' ? 'info' : undefined}
                >
                  <code className="sdlc-worktree-code">{wt.label}</code>
                  <span className="sdlc-worktree-tag">{wt.tag}</span>
                </li>
              ))}
            </ul>
            <svg
              className="sdlc-zone-connector"
              viewBox="0 0 32 80"
              width={28}
              height={76}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M2 16 C16 16 16 40 30 40" />
              <path d="M2 40 H30" />
              <path d="M2 64 C16 64 16 40 30 40" />
              <path d="M26 36 L30 40 L26 44" />
            </svg>
          </div>
        </div>

        <div className="sdlc-zone sdlc-zone--loop">
          <div className="sdlc-zone-head">
            <span className="sdlc-zone-label">7-Stage Loop</span>
          </div>
          <ol className="sdlc-stage-pills" aria-label="7 SDLC stages">
            {SDLC_LOOP_PILLS.map((stage) => (
              <li
                key={stage.id}
                className="sdlc-stage-pill"
                data-stage={stage.id}
                data-tone={'tone' in stage ? stage.tone : undefined}
                data-loops-back={'loopsBack' in stage && stage.loopsBack ? 'true' : undefined}
              >
                <span className="sdlc-stage-pill-num" aria-hidden="true">
                  {stage.num}
                </span>
                <span>{stage.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="media-diagram-return media-diagram-return--brand">
        <span className="media-diagram-return-icon" aria-hidden="true">
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10" />
          </svg>
        </span>
        <span className="media-diagram-return-text">
          Maintenance → Intake (turn run evidence into the next FR)
        </span>
      </div>

      <figcaption className="media-diagram-caption">
        Multi-project intake from GitHub, GitLab, or local Git fans out into parallel isolated git
        worktrees and closes the 7-stage loop from Maintenance back to Intake.
      </figcaption>
    </figure>
  );
}
