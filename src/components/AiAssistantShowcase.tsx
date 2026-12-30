import {
  useExpandableVideo,
  VideoExpandIcon,
  VideoPauseIcon,
  VideoPlayIcon,
} from './video/useExpandableVideo';

export const AI_ASSISTANT_VIDEO_SRC = '/assets/video/ai-assistant-demo.webm';
export const AI_ASSISTANT_POSTER_SRC = '/assets/video/ai-assistant-poster.png';

interface AssistantModeCard {
  readonly id: 'single-fr' | 'big-doc';
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly chips: readonly string[];
}

export const AI_ASSISTANT_MODES: readonly AssistantModeCard[] = [
  {
    id: 'single-fr',
    eyebrow: 'MODE 01 · SINGLE FR',
    title: 'One sentence or screenshot → scoped Feature Request',
    description:
      'Describe a bugfix, UI tweak, or feature in plain language. The Assistant analyzes your repository, resolves ambiguities before coding starts, and drafts an editable Feature Request that moves into the Spec/UI stage after one-click approval.',
    chips: ['Up to 32k chars', 'Codebase & screenshot aware', '1-click FR approval'],
  },
  {
    id: 'big-doc',
    eyebrow: 'MODE 02 · BIG DOC / FULL PRD',
    title: 'Full specification → self-unblocking sequential PR chain',
    description:
      'Paste a multi-page PRD or upload a .md spec (up to 100,000 characters). The Assistant checks what already exists in your repo, slices the rollout into merge-ordered PRs (DB → API → UI), and queues them with depends_on, so PR #2 starts automatically after PR #1 merges and lands in VS Code for review.',
    chips: ['Load .md (100k chars)', 'Editable <fr-plan>', 'Auto-unblocks on merge'],
  },
];

const AI_ASSISTANT_VIDEO_TITLE = 'ai-assistant · PRD → sequential PR chain';
const AI_ASSISTANT_VIDEO_ARIA_LABEL =
  'Stage 01 Intake recording: the repo-aware AI Assistant inspects existing code before coding, turns a full PRD into an editable fr-plan, and queues a merge-dependent PR chain with depends_on in one click';

export default function AiAssistantShowcase() {
  const {
    videoRef,
    expandTriggerRef,
    isPlaying,
    prefersReducedMotion,
    preload,
    handleTogglePlayback,
    handleOpenLightbox,
    handleMediaClick,
  } = useExpandableVideo({
    src: AI_ASSISTANT_VIDEO_SRC,
    poster: AI_ASSISTANT_POSTER_SRC,
    title: AI_ASSISTANT_VIDEO_TITLE,
    ariaLabel: AI_ASSISTANT_VIDEO_ARIA_LABEL,
    width: 1200,
    height: 750,
  });

  return (
    <section
      id="ai-assistant"
      className="section-assistant section-pad section-fade"
      aria-labelledby="ai-assistant-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">CLOSED-LOOP SDLC · STAGE 01: INTAKE</span>
          <h2 id="ai-assistant-heading" className="section-heading">
            Start from a single ticket-or drop in a full PRD.
          </h2>
          <p className="section-lead">
            Every closed-loop run starts here. The repo-aware AI Assistant analyzes your existing
            codebase before a single line is written, then hands a scoped request to the Spec/UI
            stage and to your engineer in VS Code. Launch a Single FR in seconds, or turn a
            100,000-character spec into a dependency-ordered chain of Pull Requests.
          </p>
        </header>

        <div className="assistant-showcase-grid">
          <div className="assistant-modes-col">
            {AI_ASSISTANT_MODES.map((mode) => (
              <article
                key={mode.id}
                className="assistant-mode-card"
                data-mode={mode.id}
              >
                <span className="assistant-mode-eyebrow">{mode.eyebrow}</span>
                <h3 className="assistant-mode-title">{mode.title}</h3>
                <p className="assistant-mode-desc">{mode.description}</p>
                <ul className="assistant-mode-chips" aria-label={`${mode.title} highlights`}>
                  {mode.chips.map((chip) => (
                    <li key={chip} className="assistant-mode-chip">
                      {chip}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <figure className="how-window assistant-video-window">
            <div className="how-window-bar">
              <span className="how-window-dots" aria-hidden="true">
                <span className="how-window-dot" />
                <span className="how-window-dot" />
                <span className="how-window-dot" />
              </span>
              <span className="how-window-title">{AI_ASSISTANT_VIDEO_TITLE}</span>
              <span className="how-window-note">Live panel UI</span>
            </div>

            <div
              className="how-window-body how-window-body--media assistant-video-media video-expandable-media"
              onClick={handleMediaClick}
            >
              <video
                ref={videoRef}
                className="assistant-video"
                autoPlay={!prefersReducedMotion}
                muted
                loop
                playsInline
                preload={preload}
                poster={AI_ASSISTANT_POSTER_SRC}
                width={1200}
                height={750}
                onClick={handleOpenLightbox}
                aria-label={AI_ASSISTANT_VIDEO_ARIA_LABEL}
              >
                <source src={AI_ASSISTANT_VIDEO_SRC} type="video/webm" />
              </video>
              <button
                ref={expandTriggerRef}
                type="button"
                className="video-expand-trigger"
                onClick={handleOpenLightbox}
                aria-label="Expand AI Assistant walkthrough video"
              >
                <VideoExpandIcon size={12} />
                <span>Expand</span>
              </button>
              <button
                type="button"
                className="hero-product-playback-btn"
                onClick={handleTogglePlayback}
                aria-label={
                  isPlaying
                    ? 'Pause AI Assistant walkthrough'
                    : 'Play AI Assistant walkthrough'
                }
                aria-pressed={!isPlaying}
              >
                {isPlaying ? <VideoPauseIcon size={12} /> : <VideoPlayIcon size={12} />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
            </div>

            <figcaption className="stream-caption">
              Inspect existing repo context before coding, edit the {'<fr-plan>'} inline, and
              launch a merge-ordered PR chain queued with depends_on (After merge: #1).
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
