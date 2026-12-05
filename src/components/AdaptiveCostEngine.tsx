import { useRef, useState } from 'react';
import {
  COMPLEXITY_TIER_DEFAULT,
  COST_CONTROL_MECHANISMS,
  resolveTierProfile,
  type ComplexityTier,
  type TierProfile,
} from '../constants/costControl';
import { useScrollParallax } from '../hooks/useScrollParallax';
import { COST_GLARE_SCROLL_PARALLAX_PX } from '../lib/parallax';
import IntakeAssistantCard from './cost-control/IntakeAssistantCard';
import KvCacheMeter from './cost-control/KvCacheMeter';
import ModeSelectionCard from './cost-control/ModeSelectionCard';
import ModelRangeCard from './cost-control/ModelRangeCard';
import RoleRoutingList from './cost-control/RoleRoutingList';
import TierControl from './cost-control/TierControl';
import '../styles/cost-engine.css';

function formatCostSummary(profile: TierProfile): string {
  const routing = profile.routes.map(({ role, modelClass }) => `${role}: ${modelClass}`).join(', ');
  return `Tier ${profile.tier}, ${profile.track.label} (${profile.track.fileScope}). Model routing: ${routing}. KV-cache hit rate ${profile.kvCachePct}%, approximate input-token savings ${profile.inputSavingsPct}%.`;
}

export default function AdaptiveCostEngine() {
  const [tier, setTier] = useState<ComplexityTier>(COMPLEXITY_TIER_DEFAULT);
  const profile = resolveTierProfile(tier);
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  useScrollParallax(sectionRef, backdropRef, COST_GLARE_SCROLL_PARALLAX_PX, { onlyWhileVisible: true });

  return (
    <section
      id="cost-control"
      ref={sectionRef}
      className="section-cost-engine section-pad section-fade"
      aria-labelledby="cost-control-heading"
    >
      <div className="cost-backdrop" aria-hidden="true">
        <div className="cost-backdrop-motion" ref={backdropRef} />
      </div>
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">ADAPTIVE COST ENGINE</span>
          <h2 id="cost-control-heading" className="section-heading">
            One complexity slider sizes the process, the models, and the spend.
          </h2>
          <p className="section-lead">
            Drag the slider from 1 to 10 to see the spec track, artifacts, per-role model routing,
            and KV-cache savings adapt live in one view.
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
              <div className="cost-panel-head">
                <span className="cost-eyebrow">01 · Process</span>
                <h3 className="cost-heading">Spec track &amp; scope</h3>
              </div>

              <div className="cost-track-headline">
                <p className="cost-track-name">{profile.track.label}</p>
                <span className="cost-track-scope">{profile.track.fileScope}</span>
              </div>

              <p className="cost-track-summary">{profile.track.summary}</p>

              <div className="cost-track-artifacts" aria-label="Generated spec artifacts">
                {profile.track.artifacts.map((artifact) => (
                  <code key={artifact}>{artifact}</code>
                ))}
              </div>

              <div className="cost-decision-cue">
                {profile.decisionCues.map((cue) => (
                  <p key={cue}>{cue}</p>
                ))}
              </div>
            </div>

            <RoleRoutingList routes={profile.routes} />

            <KvCacheMeter
              tier={profile.tier}
              kvCachePct={profile.kvCachePct}
              inputSavingsPct={profile.inputSavingsPct}
            />
          </div>
        </div>

        <div className="cost-support-grid">
          <IntakeAssistantCard tier={profile.tier} />
          <ModeSelectionCard />
          <ModelRangeCard />
        </div>

        <ul className="multi-llm-grid" aria-label="Adaptive cost control mechanisms">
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
