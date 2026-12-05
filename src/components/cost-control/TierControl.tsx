import { useEffect, useId, useRef } from 'react';
import {
  clampTier,
  COMPLEXITY_TIER_MAX,
  COMPLEXITY_TIER_MIN,
  SPEC_TRACKS,
  type ComplexityTier,
  type SpecTrack,
} from '../../constants/costControl';
import { normalizePointerAxis } from '../../lib/parallax';

const DOTS_POINTER_QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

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
  const controlRef = useRef<HTMLDivElement>(null);
  const valueText = `Tier ${tier} of ${COMPLEXITY_TIER_MAX}, ${track.label}`;

  useEffect(() => {
    const control = controlRef.current;
    if (!control || typeof window.matchMedia !== 'function') {
      return;
    }

    const media = window.matchMedia(DOTS_POINTER_QUERY);
    if (!media || typeof media.addEventListener !== 'function') {
      return;
    }

    let frame: number | null = null;
    let clientX = 0;
    let clientY = 0;

    const clearPointer = () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
      control.style.removeProperty('--cost-dots-pointer-x');
      control.style.removeProperty('--cost-dots-pointer-y');
      if (!control.style.cssText) {
        control.removeAttribute('style');
      }
    };

    const updatePointer = () => {
      frame = null;
      if (!media.matches) {
        return;
      }
      const { left, top, width, height } = control.getBoundingClientRect();
      const x = normalizePointerAxis(clientX, left, width);
      const y = normalizePointerAxis(clientY, top, height);
      control.style.setProperty('--cost-dots-pointer-x', `${(x + 1) * 50}%`);
      control.style.setProperty('--cost-dots-pointer-y', `${(y + 1) * 50}%`);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') {
        return;
      }
      clientX = event.clientX;
      clientY = event.clientY;
      frame ??= window.requestAnimationFrame(updatePointer);
    };

    const detach = () => {
      control.removeEventListener('pointermove', handlePointerMove);
      control.removeEventListener('pointerleave', clearPointer);
      clearPointer();
    };

    const sync = () => {
      if (!media.matches) {
        detach();
        return;
      }
      control.addEventListener('pointermove', handlePointerMove, { passive: true });
      control.addEventListener('pointerleave', clearPointer, { passive: true });
    };

    media.addEventListener('change', sync);
    sync();
    return () => {
      media.removeEventListener('change', sync);
      detach();
    };
  }, []);

  return (
    <div ref={controlRef} className="cost-card cost-control">
      <div className="cost-control-dots" aria-hidden="true" data-tier={tier} data-track={track.id}>
        <span className="cost-control-dots-base" />
        <span className="cost-control-dots-spot" />
        <span className="cost-control-dots-glow" />
      </div>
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
