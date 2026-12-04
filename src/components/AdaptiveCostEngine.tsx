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
import ModeSelectionCard from './cost-control/ModeSelectionCard';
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

export default function AdaptiveCostEngine() {
  const [tier, setTier] = useState<ComplexityTier>(COMPLEXITY_TIER_DEFAULT);
  const profile = useMemo(() => resolveTierProfile(tier), [tier]);
  const summary = formatCostSummary(profile);

  return (
    <section
      id="cost-control"
      className="section-cost-engine section-pad section-fade"
      aria-labelledby="cost-control-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">ADAPTIVE COST ENGINE</span>
          <h2 id="cost-control-heading" className="section-heading">
            One complexity slider sizes the process, the models, and the spend.
          </h2>
          <p className="section-lead">
            Intake scores each ticket 1–10. That single score picks the spec mode, routes each role
            to the right model, and keeps your KV-cache hot—so small fixes stay cheap and big
            changes stay governed.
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
            <ModeSelectionCard />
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
