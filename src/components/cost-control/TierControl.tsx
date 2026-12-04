import { useId } from 'react';
import {
  clampTier,
  COMPLEXITY_TIER_MAX,
  COMPLEXITY_TIER_MIN,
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
        <label htmlFor={rangeId}>Complexity Tier</label>
        <span className="cost-range-readout" aria-hidden="true">
          <strong>{tier}</strong> / {COMPLEXITY_TIER_MAX}
        </span>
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
      <div className="cost-ticks" aria-hidden="true">
        <span>{COMPLEXITY_TIER_MIN}</span>
        <span>{COMPLEXITY_TIER_MAX}</span>
      </div>
      <output className="cost-summary visually-hidden" htmlFor={rangeId} aria-live="polite">
        {summary ?? valueText}
      </output>
    </div>
  );
}
