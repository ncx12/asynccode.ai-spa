import { useCallback, useState } from 'react';
import {
  prefersReducedMotionNow,
  useExpandableVideo,
  VideoExpandIcon,
  VideoPauseIcon,
  VideoPlayIcon,
} from '../video/useExpandableVideo';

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
    title: '5-Second Intake Dispatch',
    caption: 'Ctrl+Alt+A → Scoped FR',
    startSec: 0,
  },
  {
    number: '02',
    title: 'Multi-Project Cockpit',
    caption: 'GitHub, GitLab & local repos',
    startSec: 5,
  },
  {
    number: '03',
    title: 'Code Health & Code Wiki',
    caption: 'Code Graph · asyncode-wiki:// → FR',
    startSec: 10,
  },
  {
    number: '04',
    title: 'Virtual Diff & Merge',
    caption: 'Zero git stash · 1-click PR',
    startSec: 15,
  },
];

const VSCODE_CINEMA_TITLE =
  'VS Code Extension · Dispatch · Multi-Project · Code Wiki · Virtual Diff';
const VSCODE_CINEMA_ARIA_LABEL =
  'VS Code Extension walkthrough across the multi-project cockpit: 5-second intake dispatch, remote repositories without local clones, Code Graph blast radius and Code Wiki (asyncode-wiki:// to FR), and Virtual Diff merge with zero git stash';

function chapterIndexForTime(seconds: number): number {
  for (let i = VSCODE_VIDEO_CHAPTERS.length - 1; i >= 0; i -= 1) {
    if (seconds >= VSCODE_VIDEO_CHAPTERS[i]!.startSec) {
      return i;
    }
  }
  return 0;
}

export default function VsCodeCinemaShowcase() {
  const [activeChapter, setActiveChapter] = useState<number>(0);

  const handleSyncTime = useCallback((currentTime: number) => {
    const next = chapterIndexForTime(currentTime);
    setActiveChapter((prev) => (prev === next ? prev : next));
  }, []);

  const {
    videoRef,
    expandTriggerRef,
    isPlaying,
    setIsPlaying,
    prefersReducedMotion,
    preload,
    handleTogglePlayback,
    handleOpenLightbox,
    handleMediaClick,
  } = useExpandableVideo({
    src: VSCODE_EXTENSION_VIDEO_SRC,
    poster: VSCODE_EXTENSION_POSTER_SRC,
    title: VSCODE_CINEMA_TITLE,
    ariaLabel: VSCODE_CINEMA_ARIA_LABEL,
    width: 1200,
    height: 750,
    onSyncTime: handleSyncTime,
  });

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
          <span className="how-window-title">{VSCODE_CINEMA_TITLE}</span>
          <span className="vscode-cinema-badge">
            <span className="vscode-cinema-badge-dot" aria-hidden="true" />
            VS Code · Live
          </span>
        </div>

        <div className="vscode-cinema-media video-expandable-media" onClick={handleMediaClick}>
          <video
            ref={videoRef}
            className="vscode-cinema-video"
            autoPlay={!prefersReducedMotion}
            muted
            loop
            playsInline
            preload={preload}
            poster={VSCODE_EXTENSION_POSTER_SRC}
            width={1200}
            height={750}
            onTimeUpdate={handleTimeUpdate}
            onClick={handleOpenLightbox}
            aria-label={VSCODE_CINEMA_ARIA_LABEL}
          >
            <source src={VSCODE_EXTENSION_VIDEO_SRC} type="video/webm" />
          </video>

          <button
            ref={expandTriggerRef}
            type="button"
            className="video-expand-trigger"
            onClick={handleOpenLightbox}
            aria-label="Expand VS Code walkthrough video"
          >
            <VideoExpandIcon size={12} />
            <span>Expand</span>
          </button>

          <button
            type="button"
            className="hero-product-playback-btn"
            onClick={handleTogglePlayback}
            aria-label={isPlaying ? 'Pause VS Code walkthrough' : 'Play VS Code walkthrough'}
            aria-pressed={!isPlaying}
          >
            {isPlaying ? <VideoPauseIcon size={12} /> : <VideoPlayIcon size={12} />}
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
