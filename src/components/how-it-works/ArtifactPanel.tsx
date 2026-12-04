import type { HowStageScreenshot } from '../../constants/howItWorks';

export interface ArtifactPanelProps {
  readonly windowTitle: string;
  readonly screenshot: HowStageScreenshot;
}

export default function ArtifactPanel({ windowTitle, screenshot }: ArtifactPanelProps) {
  return (
    <div className="how-window">
      <div className="how-window-bar">
        <span className="how-window-dots" aria-hidden="true">
          <span className="how-window-dot" />
          <span className="how-window-dot" />
          <span className="how-window-dot" />
        </span>
        <span className="how-window-title">{windowTitle}</span>
        <span className="how-window-note">Live panel UI</span>
      </div>
      <div className="how-window-body how-window-body--media">
        <figure className="how-screenshot-figure">
          <img
            src={screenshot.src}
            alt={screenshot.alt}
            width={screenshot.width}
            height={screenshot.height}
            loading="lazy"
            decoding="async"
            className="how-screenshot-img"
          />
          <figcaption className="how-screenshot-caption">{screenshot.caption}</figcaption>
        </figure>
      </div>
    </div>
  );
}
