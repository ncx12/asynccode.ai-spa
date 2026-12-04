import { useState } from 'react';
import {
  COMPLEXITY_TIER_DEFAULT,
  COST_CONTROL_MECHANISMS,
  resolveTierProfile,
  type ComplexityTier,
  type TierProfile,
} from '../constants/costControl';
import AgentsReportPreview from './cost-control/AgentsReportPreview';
import IntakeAssistantCard from './cost-control/IntakeAssistantCard';
import KvCacheMeter from './cost-control/KvCacheMeter';
import ModeSelectionCard from './cost-control/ModeSelectionCard';
import ModelRangeCard from './cost-control/ModelRangeCard';
import RoleRoutingList from './cost-control/RoleRoutingList';
import TierControl from './cost-control/TierControl';

function formatCostSummary(profile: TierProfile): string {
  const routing = profile.routes.map(({ role, modelClass }) => `${role}: ${modelClass}`).join(', ');
  return `Tier ${profile.tier}, ${profile.track.label}. Model routing: ${routing}. Approximate input-token savings from KV cache: ${profile.inputSavingsPct}%.`;
}

export default function AdaptiveCostEngine() {
  const [tier, setTier] = useState<ComplexityTier>(COMPLEXITY_TIER_DEFAULT);
  const profile = resolveTierProfile(tier);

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
            Move the slider to see how ticket complexity changes the workflow, model routing, and
            input-token savings.
          </p>
        </header>

        <div className="cost-plane" data-tier={profile.tier} data-track={profile.track.id}>
          <TierControl
            tier={profile.tier}
            track={profile.track}
            onTierChange={setTier}
            summary={formatCostSummary(profile)}
          />
          <div className="cost-results">
            <div className="cost-card cost-process-mode">
              <h3 className="cost-heading">Process mode</h3>
              <p>{profile.track.label}</p>
            </div>
            <RoleRoutingList routes={profile.routes} />
            <KvCacheMeter
              kvCachePct={profile.kvCachePct}
              inputSavingsPct={profile.inputSavingsPct}
            />
          </div>
        </div>

        <AgentsReportPreview profile={profile} />
        <IntakeAssistantCard tier={profile.tier} />
        <ModeSelectionCard />
        <ModelRangeCard />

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
