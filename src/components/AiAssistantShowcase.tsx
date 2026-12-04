import { useEffect, useRef, useState } from 'react';
import StrokeIcon from './icons/StrokeIcon';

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
      'Describe a bugfix, UI tweak, or feature in plain language. The repo-aware Assistant inspects your codebase, resolves ambiguities before coding starts, and generates an editable draft ready for 1-click approval.',
    chips: ['Up to 32k chars', 'Codebase & screenshot aware', '1-click FR approval'],
  },
  {
    id: 'big-doc',
    eyebrow: 'MODE 02 · BIG DOC / FULL PRD',
    title: 'Full specification → self-unblocking sequential PR chain',
    description:
      'Paste a multi-page PRD or upload a .md spec (up to 100,000 characters). The Assistant verifies what already exists in your repo, slices the rollout into merge-ordered PRs (DB → API → UI), and queues them with depends_on—so PR #2 wakes up automatically after PR #1 merges with zero schema conflicts.',
    chips: ['Load .md (100k chars)', 'Editable <fr-plan>', 'Auto-unblocks on merge'],
  },
];

function PlayIcon({ size }: { readonly size: number }) {
  return (
    <StrokeIcon size={size}>
      <polygon points="6 4 20 12 6 20 6 4" />
    </StrokeIcon>
  );
}

function PauseIcon({ size }: { readonly size: number }) {
  return (
    <StrokeIcon size={size}>
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </StrokeIcon>
  );
}

function prefersReducedMotionNow(): boolean {
  return Boolean(
    typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)')?.matches,
  );
}

export default function AiAssistantShowcase() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotionNow());

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !prefersReducedMotionNow()) return;

    video.pause?.();
    setIsPlaying(false);
  }, []);

  function handleTogglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause?.();
      setIsPlaying(false);
    } else {
      const playPromise = video.play?.();
      setIsPlaying(true);
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }

  return (
    <section
      id="ai-assistant"
      className="section-assistant section-pad section-fade"
      aria-labelledby="ai-assistant-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">REPO-AWARE AI ASSISTANT</span>
          <h2 id="ai-assistant-heading" className="section-heading">
            Start from a single ticket—or drop in a full PRD.
          </h2>
          <p className="section-lead">
            Consult an AI Assistant that reads your repository before writing a line of code. Launch
            a quick Single FR in seconds, or turn a 100,000-character spec into a dependency-ordered
            chain of Pull Requests.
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
              <span className="how-window-title">ai-assistant · PRD → sequential PR chain</span>
              <span className="how-window-note">Live panel UI</span>
            </div>

            <div className="how-window-body how-window-body--media assistant-video-media">
              <video
                ref={videoRef}
                className="assistant-video"
                autoPlay={!prefersReducedMotionNow()}
                muted
                loop
                playsInline
                preload="metadata"
                poster={AI_ASSISTANT_POSTER_SRC}
                width={1200}
                height={750}
                aria-label="Live asyncode.ai panel recording of the AI Assistant turning a full Managed AI PRD into an editable 3-PR sequential chain and queueing merge-dependent Feature Requests in one click"
              >
                <source src={AI_ASSISTANT_VIDEO_SRC} type="video/webm" />
              </video>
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
                {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
            </div>

            <figcaption className="stream-caption">
              Edit steps inline, launch a merge-ordered PR chain in one click, and watch dependent
              tasks queue with “Waiting for merge #X”
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
