import { useId } from 'react';
import {
  clampTier,
  COMPLEXITY_TIER_MAX,
  COMPLEXITY_TIER_MIN,
  COMPLEXITY_TIERS,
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
  const descriptionId = useId();

  return (
    <div className="cost-card cost-control">
      <h3 className="cost-heading">Match the process to the ticket</h3>
      <div className="cost-range-head">
        <label htmlFor={rangeId}>Complexity Tier</label>
        <span className="cost-range-readout" aria-hidden="true">
          <span>Tier</span> <strong>{tier}</strong>
        </span>
      </div>
      <p id={descriptionId} className="cost-text">
        Intake scores every ticket from 1 (a trivial edit) to 10 (multi-module architecture). Move
        the slider to see how the pipeline adapts.
      </p>
      <input
        id={rangeId}
        className="cost-range"
        type="range"
        min={COMPLEXITY_TIER_MIN}
        max={COMPLEXITY_TIER_MAX}
        step={1}
        value={tier}
        aria-valuetext={`Tier ${tier} of ${COMPLEXITY_TIER_MAX} — ${track.label} (${track.fileScope})`}
        aria-describedby={descriptionId}
        onChange={(event) => onTierChange(clampTier(event.currentTarget.valueAsNumber))}
      />
      <div className="cost-ticks" aria-hidden="true">
        {COMPLEXITY_TIERS.map((value) => (
          <span key={value} data-active={value === tier ? 'true' : 'false'}>
            {value}
          </span>
        ))}
      </div>
      <div className="cost-bands" aria-hidden="true">
        {SPEC_TRACKS.map((specTrack) => (
          <span
            key={specTrack.id}
            className="cost-band"
            data-active={specTrack.id === track.id ? 'true' : 'false'}
          >
            {specTrack.label} · {specTrack.fileScope}
          </span>
        ))}
      </div>
      <p className="cost-annotation">
        Illustrative demo. In production, a fast classifier picks the mode from the scope of
        changes; the Architect can escalate and you can force a mode manually.
      </p>
      {summary ? (
        <output className="cost-summary" htmlFor={rangeId} aria-live="polite">
          {summary}
        </output>
      ) : null}
      <ul className="cost-tracks" aria-label="Spec tracks">
        {SPEC_TRACKS.map((specTrack) => {
          const isActive = specTrack.id === track.id;

          return (
            <li
              key={specTrack.id}
              className="cost-track"
              data-active={isActive ? 'true' : 'false'}
            >
              <span className="cost-track-marker" aria-hidden="true" />
              <span className="cost-track-name">
                {specTrack.label}
                {isActive ? <span className="visually-hidden"> (active)</span> : null}
              </span>
              <span className="cost-track-range">
                Tiers {specTrack.tierRange[0]}–{specTrack.tierRange[1]} · {specTrack.fileScope}
              </span>
              <span className="cost-track-examples">{specTrack.scopeExamples}</span>
              <div className="cost-track-artifacts">
                {specTrack.artifacts.map((artifact) => (
                  <code key={artifact}>{artifact}</code>
                ))}
                {specTrack.summary ? (
                  <span className="cost-track-summary">{specTrack.summary}</span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
