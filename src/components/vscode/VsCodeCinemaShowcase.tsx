import { useEffect, useRef, useState } from 'react';
import StrokeIcon from '../icons/StrokeIcon';

export const VSCODE_EXTENSION_VIDEO_SRC = '/assets/video/vscode-extension-demo.webm';
export const VSCODE_EXTENSION_POSTER_SRC = '/assets/video/vscode-extension-poster.png';

export interface VsCodeVideoChapter {
  readonly number: '01' | '02' | '03' | '04';
  readonly title: string;
  readonly caption: string;
  readonly startSec: number;
}

export const VSCODE_VIDEO_CHAPTERS: readonly VsCodeVideoChapter[] = [
  {
    number: '01',
    title: '5-Second Code Dispatch',
    caption: 'Ctrl+Alt+A → Intake Chat',
    startSec: 0,
  },
  {
    number: '02',
    title: 'Multi-Project Cockpit',
    caption: 'Cloud repos, no local clone',
    startSec: 5,
  },
  {
    number: '03',
    title: 'Code Wiki & Blast-Radius',
    caption: 'asyncode-wiki:// → FR',
    startSec: 10,
  },
  {
    number: '04',
    title: 'Virtual Diff & Merge',
    caption: 'Zero git stash · 1-click PR',
    startSec: 15,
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

function chapterIndexForTime(seconds: number): number {
  for (let i = VSCODE_VIDEO_CHAPTERS.length - 1; i >= 0; i -= 1) {
    if (seconds >= VSCODE_VIDEO_CHAPTERS[i]!.startSec) {
      return i;
    }
  }
  return 0;
}

export default function VsCodeCinemaShowcase() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotionNow());
  const [activeChapter, setActiveChapter] = useState<number>(0);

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

  function handleSelectChapter(index: number) {
    const chapter = VSCODE_VIDEO_CHAPTERS[index];
    if (!chapter) return;
    setActiveChapter(index);
    const video = videoRef.current;
    if (!video) return;
    try {
      video.currentTime = chapter.startSec;
    } catch {
      // Ignore seek errors in environments without media playback (e.g. jsdom).
    }
    if (!isPlaying && !prefersReducedMotionNow()) {
      const playPromise = video.play?.();
      setIsPlaying(true);
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }

  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video) return;
    const next = chapterIndexForTime(video.currentTime);
    setActiveChapter((prev) => (prev === next ? prev : next));
  }

  return (
    <figure className="vscode-cinema" aria-label="VS Code Extension interactive product walkthrough">
      <div className="how-window vscode-cinema-window">
        <div className="how-window-bar vscode-cinema-bar">
          <span className="how-window-dots" aria-hidden="true">
            <span className="how-window-dot" />
            <span className="how-window-dot" />
            <span className="how-window-dot" />
          </span>
          <span className="how-window-title">
            VS Code Extension · Dispatch · Multi-Project · Code Wiki · Virtual Diff
          </span>
          <span className="vscode-cinema-badge">
            <span className="vscode-cinema-badge-dot" aria-hidden="true" />
            VS Code · Live
          </span>
        </div>

        <div className="vscode-cinema-media">
          <video
            ref={videoRef}
            className="vscode-cinema-video"
            autoPlay={!prefersReducedMotionNow()}
            muted
            loop
            playsInline
            preload="metadata"
            poster={VSCODE_EXTENSION_POSTER_SRC}
            width={1200}
            height={750}
            onTimeUpdate={handleTimeUpdate}
            aria-label="VS Code Extension walkthrough covering 5-second Code Dispatch, Multi-Project Cockpit without local clones, Code Wiki with Blast-Radius Graph, and Zero-Disruption Virtual Diff merge"
          >
            <source src={VSCODE_EXTENSION_VIDEO_SRC} type="video/webm" />
          </video>

          <button
            type="button"
            className="hero-product-playback-btn"
            onClick={handleTogglePlayback}
            aria-label={isPlaying ? 'Pause VS Code walkthrough' : 'Play VS Code walkthrough'}
            aria-pressed={!isPlaying}
          >
            {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>

        <div className="vscode-cinema-chapters" role="group" aria-label="Jump to VS Code walkthrough chapter">
          {VSCODE_VIDEO_CHAPTERS.map((chapter, index) => {
            const active = index === activeChapter;
            return (
              <button
                key={chapter.number}
                type="button"
                className="vscode-chapter-btn"
                data-active={active}
                aria-pressed={active}
                onClick={() => handleSelectChapter(index)}
              >
                <span className="vscode-chapter-head">
                  <span className="vscode-chapter-num">{chapter.number}</span>
                  <span className="vscode-chapter-title">{chapter.title}</span>
                </span>
                <span className="vscode-chapter-caption">{chapter.caption}</span>
              </button>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
