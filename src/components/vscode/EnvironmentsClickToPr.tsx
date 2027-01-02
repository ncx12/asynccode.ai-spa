import {
  VSCODE_ENV_EYEBROW,
  VSCODE_ENV_HEADING,
  VSCODE_ENV_LEAD,
  VSCODE_ENV_POINTS,
} from '../../constants/vscodeWorkflow';
import '../../styles/vscode-environments.css';
import StrokeIcon from '../icons/StrokeIcon';
import {
  useExpandableVideo,
  VideoExpandIcon,
  VideoPauseIcon,
  VideoPlayIcon,
} from '../video/useExpandableVideo';

export const VSCODE_ENV_VIDEO_SRC = '/assets/video/vscode-envs-demo.mp4';
export const VSCODE_ENV_POSTER_SRC = '/assets/video/vscode-envs-poster.png';

const VSCODE_ENV_WINDOW_TITLE = 'Live Sandbox (*.asyncode.dev) · Click-to-PR Overlay';
const VSCODE_ENV_VIDEO_ARIA_LABEL =
  'Live sandbox and Click-to-PR walkthrough showing isolated branch environments, SDLC stage progress, Simple Browser and web preview overlay, and creating a Feature Request directly from a clicked UI element';
const VSCODE_ENV_CAPTION =
  'Open any branch sandbox in the browser or VS Code Simple Browser, click a UI element in the overlay, and attach its DOM selector, route, and viewport directly to a new Feature Request.';

export default function EnvironmentsClickToPr() {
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
    src: VSCODE_ENV_VIDEO_SRC,
    type: 'video/mp4',
    poster: VSCODE_ENV_POSTER_SRC,
    title: VSCODE_ENV_WINDOW_TITLE,
    ariaLabel: VSCODE_ENV_VIDEO_ARIA_LABEL,
    width: 1920,
    height: 1080,
  });

  return (
    <div className="vscode-env-block" aria-labelledby="vscode-env-heading">
      <header className="vscode-env-header">
        <p className="vscode-env-eyebrow">{VSCODE_ENV_EYEBROW}</p>
        <h3 id="vscode-env-heading" className="vscode-env-heading">
          {VSCODE_ENV_HEADING}
        </h3>
        <p className="vscode-env-lead">{VSCODE_ENV_LEAD}</p>
      </header>

      <div className="vscode-env-grid">
        <figure
          className="vscode-env-figure"
          aria-label="Live Environments and Click-to-PR walkthrough in VS Code"
        >
          <div className="how-window vscode-env-window">
            <div className="how-window-bar vscode-env-bar">
              <span className="how-window-dots" aria-hidden="true">
                <span className="how-window-dot" />
                <span className="how-window-dot" />
                <span className="how-window-dot" />
              </span>
              <span className="how-window-title">{VSCODE_ENV_WINDOW_TITLE}</span>
              <span className="vscode-env-badge">
                <span className="vscode-env-badge-dot" aria-hidden="true" />
                Live · Click-to-PR
              </span>
            </div>

            <div className="vscode-env-media video-expandable-media" onClick={handleMediaClick}>
              <video
                ref={videoRef}
                className="vscode-env-video"
                autoPlay={!prefersReducedMotion}
                muted
                loop
                playsInline
                preload={preload}
                poster={VSCODE_ENV_POSTER_SRC}
                width={1920}
                height={1080}
                onClick={handleOpenLightbox}
                aria-label={VSCODE_ENV_VIDEO_ARIA_LABEL}
              >
                <source src={VSCODE_ENV_VIDEO_SRC} type="video/mp4" />
              </video>

              <button
                ref={expandTriggerRef}
                type="button"
                className="video-expand-trigger"
                onClick={handleOpenLightbox}
                aria-label="Expand Live Environments and Click-to-PR walkthrough video"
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
                    ? 'Pause Live Environments walkthrough'
                    : 'Play Live Environments walkthrough'
                }
                aria-pressed={!isPlaying}
              >
                {isPlaying ? <VideoPauseIcon size={12} /> : <VideoPlayIcon size={12} />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
            </div>

            <figcaption className="vscode-env-caption">{VSCODE_ENV_CAPTION}</figcaption>
          </div>
        </figure>

        <ol
          className="vscode-env-points"
          aria-label="Live Environments and Click-to-PR capabilities"
        >
          {VSCODE_ENV_POINTS.map((point) => (
            <li key={point.id} className="vscode-env-point" data-env-point={point.id}>
              <span className="vscode-env-point-icon">
                <StrokeIcon size={20}>{point.icon}</StrokeIcon>
              </span>
              <div className="vscode-env-point-body">
                <div className="vscode-env-point-head">
                  <span className="vscode-env-point-num">{point.number}</span>
                  <strong className="vscode-env-point-title">{point.title}</strong>
                </div>
                <p className="vscode-env-point-desc">{point.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
