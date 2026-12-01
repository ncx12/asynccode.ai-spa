import type { HowArtifact } from '../../constants/howItWorks';
import ArtifactMock from './ArtifactMock';

export interface ArtifactPanelProps {
  readonly windowTitle: string;
  readonly artifact: HowArtifact;
  /** Sticky tabs layout: the body scrolls internally, so it must be reachable by keyboard. */
  readonly scrollable?: boolean;
}

export default function ArtifactPanel({
  windowTitle,
  artifact,
  scrollable = false,
}: ArtifactPanelProps) {
  return (
    <div className="how-window">
      <div className="how-window-bar">
        <span className="how-window-dots" aria-hidden="true">
          <span className="how-window-dot" />
          <span className="how-window-dot" />
          <span className="how-window-dot" />
        </span>
        <span className="how-window-title">{windowTitle}</span>
        <span className="how-window-note">Illustrative example</span>
      </div>
      <div
        className="how-window-body"
        role={scrollable ? 'region' : undefined}
        aria-label={scrollable ? `${windowTitle} contents` : undefined}
        tabIndex={scrollable ? 0 : undefined}
      >
        <ArtifactMock artifact={artifact} />
      </div>
    </div>
  );
}
