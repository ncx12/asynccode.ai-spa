import { useMemo, useState } from 'react';
import {
  COMPLEXITY_TIER_DEFAULT,
  COST_CONTROL_MECHANISMS,
  resolveTierProfile,
  type ComplexityTier,
  type CostControlMechanism,
  type TierProfile,
} from '../constants/costControl';
import AgentsReportPreview from './cost-control/AgentsReportPreview';
import IntakeAssistantCard from './cost-control/IntakeAssistantCard';
import KvCacheMeter from './cost-control/KvCacheMeter';
import ModelRangeCard from './cost-control/ModelRangeCard';
import RoleRoutingList from './cost-control/RoleRoutingList';
import TierControl from './cost-control/TierControl';

export type { CostControlMechanism };

function formatCostSummary(profile: TierProfile): string {
  const architectRoute = profile.routes.find((route) => route.role === 'Architect');
  const architectStatus =
    !architectRoute || architectRoute.modelClass === 'Skipped'
      ? 'skipped'
      : `on ${architectRoute.modelClass}`;

  return `Tier ${profile.tier}: ${profile.track.label} · KV cache ${profile.kvCachePct}% · Architect ${architectStatus}`;
}

export default function MultiLlmCostControl() {
  const [tier, setTier] = useState<ComplexityTier>(COMPLEXITY_TIER_DEFAULT);
  const profile = useMemo(() => resolveTierProfile(tier), [tier]);
  const summary = formatCostSummary(profile);

  return (
    <section
      id="multi-llm"
      className="section-multi-llm section-pad section-fade"
      aria-labelledby="multi-llm-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">MULTI-LLM &amp; COST CONTROL</span>
          <h2 id="multi-llm-heading" className="section-heading">
            Right model for every role. Built to cut AI spend—not burn it.
          </h2>
          <p className="section-lead">
            Running a single frontier model on every prompt drains your token budget and creates
            blind spots. <strong>asyncode.ai</strong> orchestrates multiple LLM families across
            every stage of delivery.
          </p>
        </header>

        <div className="cost-plane" data-tier={profile.tier} data-track={profile.track.id}>
          <div className="cost-plane-intake">
            <IntakeAssistantCard tier={profile.tier} />
            <TierControl
              tier={profile.tier}
              track={profile.track}
              onTierChange={setTier}
              summary={summary}
            />
          </div>

          <div className="cost-plane-metrics">
            <div className="cost-card cost-metrics">
              <RoleRoutingList routes={profile.routes} />
              <KvCacheMeter
                kvCachePct={profile.kvCachePct}
                inputSavingsPct={profile.inputSavingsPct}
              />
            </div>
            <AgentsReportPreview profile={profile} />
            <ModelRangeCard />
          </div>
        </div>

        <ul className="multi-llm-grid">
          {COST_CONTROL_MECHANISMS.map((mechanism) => (
            <li className="multi-llm-card" key={mechanism.label}>
              <span className="multi-llm-label">{mechanism.label}</span>
              <h3 className="multi-llm-title">{mechanism.title}</h3>
              <p className="multi-llm-description">{mechanism.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
