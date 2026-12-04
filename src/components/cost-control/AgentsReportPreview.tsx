import { Fragment } from 'react';
import { COMPLEXITY_TIER_MAX, type TierProfile } from '../../constants/costControl';

export interface AgentsReportPreviewProps {
  readonly profile: TierProfile;
}

export default function AgentsReportPreview({ profile }: AgentsReportPreviewProps) {
  const activeSummary = profile.routes
    .filter((route) => route.modelClass !== 'Skipped')
    .map((route) => `${route.role} ${route.modelClass}`)
    .join(' · ');
  const skippedRoles = profile.routes
    .filter((route) => route.modelClass === 'Skipped')
    .map((route) => route.role);

  return (
    <div className="cost-card cost-report-block">
      <h3 className="cost-heading">Full Agents Report</h3>
      <div className="how-window">
        <div className="how-window-bar">
          <span className="how-window-dots" aria-hidden="true">
            <span className="how-window-dot" />
            <span className="how-window-dot" />
            <span className="how-window-dot" />
          </span>
          <span className="how-window-title">full-agents-report.md</span>
          <span className="how-window-note">Illustrative example</span>
        </div>
        <div className="how-window-body">
          <dl className="cost-report">
            <div className="cost-report-row">
              <dt>Complexity tier</dt>
              <dd className="cost-report-num">
                {profile.tier}/{COMPLEXITY_TIER_MAX} · scored by Intake
              </dd>
            </div>
            <div className="cost-report-row">
              <dt>Spec track</dt>
              <dd className="cost-report-track">
                <span>{profile.track.label}</span>
                {profile.track.artifacts.map((artifact) => (
                  <Fragment key={artifact}>
                    {' '}
                    <code>{artifact}</code>
                  </Fragment>
                ))}
              </dd>
            </div>
            <div className="cost-report-row">
              <dt>Model routing</dt>
              <dd>
                {activeSummary}
                {skippedRoles.length > 0 ? (
                  <span className="cost-report-skipped">
                    {' · '}Skipped: {skippedRoles.join(', ')}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="cost-report-row">
              <dt>KV cache hit rate</dt>
              <dd className="cost-report-num">{profile.kvCachePct}%</dd>
            </div>
            <div className="cost-report-row">
              <dt>Fix-loop cap</dt>
              <dd className="cost-report-num">
                2 → <code>awaiting_user_input</code>
              </dd>
            </div>
            <div className="cost-report-row">
              <dt>Cost ledger</dt>
              <dd>Input / cached / output tokens and USD per role and step</dd>
            </div>
            <div className="cost-report-row">
              <dt>Decision cue</dt>
              <dd className="how-mock-block cost-report-cue">
                {profile.decisionCues.map((cue) => (
                  <p key={cue}>{cue}</p>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <p className="cost-text">
        Every run ends with a Full Agents Report, so product and cost decisions rest on data, not
        guesswork.
      </p>
    </div>
  );
}
