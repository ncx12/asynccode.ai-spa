import type { HowArtifact } from '../../constants/howItWorks';
import ArtifactMock from './ArtifactMock';

export interface ArtifactPanelProps {
  readonly windowTitle: string;
  readonly artifact: HowArtifact;
}

export default function ArtifactPanel({ windowTitle, artifact }: ArtifactPanelProps) {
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
      <div className="how-window-body">
        <ArtifactMock artifact={artifact} />
      </div>
    </div>
  );
}
