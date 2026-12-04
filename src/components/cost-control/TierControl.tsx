import { useId } from 'react';
import {
  clampTier,
  COMPLEXITY_TIER_MAX,
  COMPLEXITY_TIER_MIN,
  SPEC_TRACKS,
  type ComplexityTier,
  type SpecTrack,
} from '../../constants/costControl';

export interface TierControlProps {
  readonly tier: ComplexityTier;
  readonly track: SpecTrack;
  readonly onTierChange: (tier: ComplexityTier) => void;
  readonly summary?: string;
}

export default function TierControl({
  tier,
  track,
  onTierChange,
  summary,
}: TierControlProps) {
  const rangeId = useId();
  const valueText = `Tier ${tier} of ${COMPLEXITY_TIER_MAX}, ${track.label}`;

  return (
    <div className="cost-card cost-control">
      <div className="cost-range-head">
        <div className="cost-range-title-group">
          <label htmlFor={rangeId}>Complexity Tier</label>
          <span className="cost-range-example">{track.scopeExamples}</span>
        </div>
        <div className="cost-range-meta" aria-hidden="true">
          <span className="cost-active-track-pill" data-track={track.id}>
            {track.label} · {track.fileScope}
          </span>
          <span className="cost-range-readout">
            <strong>{tier}</strong> / {COMPLEXITY_TIER_MAX}
          </span>
        </div>
      </div>

      <input
        id={rangeId}
        className="cost-range"
        type="range"
        min={COMPLEXITY_TIER_MIN}
        max={COMPLEXITY_TIER_MAX}
        step={1}
        value={tier}
        aria-valuetext={valueText}
        onChange={(event) => onTierChange(clampTier(event.currentTarget.valueAsNumber))}
      />

      <div className="cost-tier-scale" aria-hidden="true">
        {SPEC_TRACKS.map((band) => {
          const isActive = band.id === track.id;
          return (
            <div
              key={band.id}
              className="cost-tier-zone"
              data-track={band.id}
              data-active={isActive ? 'true' : 'false'}
            >
              <span className="cost-tier-zone-label">{band.label}</span>
              <span className="cost-tier-zone-range">
                Tiers {band.tierRange[0]}–{band.tierRange[1]}
              </span>
            </div>
          );
        })}
      </div>

      <output className="cost-summary visually-hidden" htmlFor={rangeId} aria-live="polite">
        {summary ?? valueText}
      </output>
    </div>
  );
}
