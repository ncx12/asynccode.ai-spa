import { COMPLEXITY_TIERS, type ComplexityTier } from '../../constants/costControl';

export interface KvCacheMeterProps {
  readonly tier: ComplexityTier;
  readonly kvCachePct: number;
  readonly inputSavingsPct: number;
}

export default function KvCacheMeter({
  tier,
  kvCachePct,
  inputSavingsPct,
}: KvCacheMeterProps) {
  return (
    <div className="cost-card cost-kv">
      <div className="cost-panel-head">
        <span className="cost-eyebrow">03 · Spend</span>
        <h3 className="cost-heading">Spend &amp; KV-cache savings</h3>
      </div>

      <div className="cost-kv-metrics">
        <div className="cost-kv-metric">
          <p className="cost-kv-value">≈{inputSavingsPct}%</p>
          <p className="cost-kv-impact">Input-token savings</p>
        </div>
        <div className="cost-kv-metric">
          <p className="cost-kv-hit">{kvCachePct}%</p>
          <p className="cost-kv-impact">KV-cache hit rate</p>
        </div>
      </div>

      <div className="cost-kv-meter" aria-hidden="true">
        {COMPLEXITY_TIERS.map((step) => (
          <span
            key={step}
            className="cost-kv-seg"
            data-active={step <= tier ? 'true' : 'false'}
          />
        ))}
      </div>

      <dl className="cost-kv-facts">
        <div className="cost-kv-fact">
          <dt>Cached reads</dt>
          <dd>10% of uncached input cost</dd>
        </div>
        <div className="cost-kv-fact">
          <dt>Fix-loop cap</dt>
          <dd>
            2 → <code>awaiting_user_input</code>
          </dd>
        </div>
        <div className="cost-kv-fact">
          <dt>Guardrails</dt>
          <dd>
            <code>minModel</code> – <code>maxModel</code>
          </dd>
        </div>
      </dl>
    </div>
  );
}
