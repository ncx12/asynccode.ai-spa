import { useRef, type ReactNode } from 'react';
import TelemetryAnalyst from './telemetry/TelemetryAnalyst';
import TelemetryDotField from './telemetry/TelemetryDotField';
import {
  useExpandableVideo,
  VideoExpandIcon,
  VideoPauseIcon,
  VideoPlayIcon,
} from './video/useExpandableVideo';

export const TIME_POINTS_VIDEO_SRC = '/assets/video/time-points-demo.webm';
export const TIME_POINTS_POSTER_SRC = '/assets/video/time-points-poster.png';

const TIME_POINTS_VIDEO_TITLE = 'config-checkpoints';
const TIME_POINTS_VIDEO_ARIA_LABEL =
  'Maintenance stage recording of Config Checkpoints (Time Points) comparing Before vs. After cost, duration, review loops, and AI Telemetry Analyst insights feeding the next Feature Request';

export interface ShowcaseCallout {
  readonly id: string;
  readonly title: string;
  readonly description: ReactNode;
}

interface TelemetryMetric {
  readonly id: string;
  readonly label: ReactNode;
  readonly detail: string;
}

const TELEMETRY_METRICS: readonly TelemetryMetric[] = [
  {
    id: 'gross-net-cost',
    label: 'Gross & net cost',
    detail: 'Spend tracked before and after prompt-cache savings on every ticket.',
  },
  {
    id: 'tokens-kv-cache',
    label: 'Tokens & KV-Cache hit ratio',
    detail: 'Input, cached, and output token accounting - typically 78–94% KV-Cache hit ratio.',
  },
  {
    id: 'success-rate',
    label: 'Success rate',
    detail: 'First-pass and post-review completion outcomes across runs.',
  },
  {
    id: 'fix-review-rounds',
    label: (
      <>
        <code>fix_review_issues</code> rounds
      </>
    ),
    detail: 'Automated self-healing iterations executed before merge or escalation.',
  },
  {
    id: 'median-p95-duration',
    label: 'Median & P95 duration',
    detail: 'Typical and tail execution times across the full Spec-to-PR pipeline.',
  },
  {
    id: 'lifecycle-timeline',
    label: 'Lifecycle timeline',
    detail: 'Stage-by-stage trace of transitions, providers, and verification outcomes.',
  },
];

const TELEMETRY_SCREENSHOT_LABEL =
  'asyncode.ai Maintenance and telemetry dashboard showing per-stage AI decisions, model routing, KV-Cache efficiency, and token cost accounting across the closed SDLC loop';

const TELEMETRY_BREAKDOWNS: readonly string[] = [
  'per role',
  'per stage',
  'per model',
  'per agent',
];

const SHOWCASE_CALLOUTS: readonly ShowcaseCallout[] = [
  {
    id: 'lifecycle-timeline',
    title: 'Lifecycle Timeline',
    description: (
      <>
        Track every stage (<code>Specify → Design → Implement → Visual Audit → Review → Merge</code>
        ) with exact durations and providers.
      </>
    ),
  },
  {
    id: 'token-cost-ledger',
    title: 'Token & Cost Ledger',
    description:
      'Exact input, KV-cache, and output token breakdown per model, per role, and per step.',
  },
];

export default function ProductVisuals() {
  const {
    videoRef: checkpointVideoRef,
    expandTriggerRef,
    isPlaying,
    prefersReducedMotion,
    preload,
    handleTogglePlayback,
    handleOpenLightbox,
    handleMediaClick,
  } = useExpandableVideo({
    src: TIME_POINTS_VIDEO_SRC,
    poster: TIME_POINTS_POSTER_SRC,
    title: TIME_POINTS_VIDEO_TITLE,
    ariaLabel: TIME_POINTS_VIDEO_ARIA_LABEL,
    width: 1200,
    height: 750,
  });

  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <section
      id="telemetry"
      className="section-visuals section-pad section-fade"
      aria-labelledby="telemetry-heading"
      ref={sectionRef as any}
    >
      {/* Decorative dot background */}
      <TelemetryDotField areaRef={sectionRef} />
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow telemetry-eyebrow">CONTROLLED TELEMETRY</span>
          <h2 id="telemetry-heading" className="section-heading">
            Every decision, diff, and cent accounted for.
          </h2>
          <p className="section-lead">
            Inspect cost, cache efficiency, review iterations, and stage durations across every ticket
            from initial specification to merge, then feed what you learn into the next
            request.
          </p>
        </header>

        <figure
          className="visuals-figure"
          aria-label={TELEMETRY_SCREENSHOT_LABEL}
        >
          <div className="visuals-frame">
            <img
              src="/assets/img/telemetry-decisions.png"
              alt={TELEMETRY_SCREENSHOT_LABEL}
              width={2588}
              height={1774}
              className="visuals-img"
              loading="lazy"
              decoding="async"
            />
          </div>
        </figure>

        <ul className="telemetry-grid" aria-label="Tracked telemetry metrics">
          {TELEMETRY_METRICS.map((metric) => (
            <li key={metric.id} className="telemetry-metric">
              <h3 className="telemetry-metric-title">{metric.label}</h3>
              <p className="telemetry-metric-desc">{metric.detail}</p>
            </li>
          ))}
        </ul>

        <div className="telemetry-breakdowns">
          <span className="telemetry-breakdown-label">Breakdowns</span>
          <ul className="telemetry-breakdown-list" aria-label="Telemetry breakdown dimensions">
            {TELEMETRY_BREAKDOWNS.map((dimension) => (
              <li key={dimension} className="telemetry-breakdown-chip">
                {dimension}
              </li>
            ))}
          </ul>
        </div>

        <ul className="showcase-callouts" aria-label="Product telemetry capabilities">
          {SHOWCASE_CALLOUTS.map((callout) => (
            <li key={callout.id} className="showcase-callout-card">
              <h3 className="showcase-callout-title">{callout.title}</h3>
              <p className="showcase-callout-desc">{callout.description}</p>
            </li>
          ))}
        </ul>

        <div className="telemetry-insights">
          <article className="telemetry-checkpoints">
            <h3 className="telemetry-checkpoints-title">Config Checkpoints (Time Points)</h3>
            <p className="telemetry-checkpoints-desc">
              Before vs. After Config Checkpoints - measure exact Δ cost, P95 latency, success rate,
              and review loops after every settings change.
            </p>
            <figure className="how-window telemetry-checkpoints-window">
              <div className="how-window-bar">
                <span className="how-window-dots" aria-hidden="true">
                  <span className="how-window-dot" />
                  <span className="how-window-dot" />
                  <span className="how-window-dot" />
                </span>
                <span className="how-window-title">{TIME_POINTS_VIDEO_TITLE}</span>
                <span className="how-window-note">Live panel UI</span>
              </div>
              <div
                className="how-window-body how-window-body--media telemetry-checkpoints-media video-expandable-media"
                onClick={handleMediaClick}
              >
                <video
                  ref={checkpointVideoRef}
                  className="telemetry-checkpoints-video"
                  autoPlay={!prefersReducedMotion}
                  muted
                  loop
                  playsInline
                  preload={preload}
                  poster={TIME_POINTS_POSTER_SRC}
                  width={1200}
                  height={750}
                  onClick={handleOpenLightbox}
                  aria-label={TIME_POINTS_VIDEO_ARIA_LABEL}
                >
                  <source src={TIME_POINTS_VIDEO_SRC} type="video/webm" />
                </video>
                <button
                  ref={expandTriggerRef}
                  type="button"
                  className="video-expand-trigger"
                  onClick={handleOpenLightbox}
                  aria-label="Expand Config Checkpoints walkthrough video"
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
                      ? 'Pause Config Checkpoints walkthrough'
                      : 'Play Config Checkpoints walkthrough'
                  }
                  aria-pressed={!isPlaying}
                >
                  {isPlaying ? <VideoPauseIcon size={12} /> : <VideoPlayIcon size={12} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
              <figcaption className="stream-caption">
                Compare Before vs. After deltas, inspect config diffs, and turn a Maintenance
                insight into the next Feature Request.
              </figcaption>
            </figure>

            <ul className="telemetry-checkpoints-points" aria-label="Config Checkpoints highlights">
              <li>
                <strong>Auto &amp; manual markers</strong> - recorded automatically on every model
                pool, role, or rate change, or dropped manually before an experiment.
              </li>
              <li>
                <strong>Exact config diff &amp; windows</strong> - inspect every changed key side by
                side with Before vs. After deltas across Adjacent, ±24 h, ±3 d, and ±7 d windows.
              </li>
              <li>
                <strong>Post-checkpoint AI analysis</strong> - deterministic verdict citing sample
                size, median vs. mean shifts, and review-loop cost reduction.
              </li>
            </ul>
          </article>

          <TelemetryAnalyst />
        </div>
      </div>
    </section>
  );
}
