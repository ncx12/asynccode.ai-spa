import { KV_CACHE_MAX_PCT, KV_CACHE_MIN_PCT } from '../../constants/costControl';

export interface KvCacheMeterProps {
  readonly kvCachePct: number;
  readonly inputSavingsPct: number;
}

export default function KvCacheMeter({ kvCachePct, inputSavingsPct }: KvCacheMeterProps) {
  return (
    <div className="cost-card cost-kv">
      <h3 className="cost-heading">KV cache efficiency</h3>
      <div className="cost-kv-head">
        <div className="cost-kv-metric">
          <span className="cost-kv-label" aria-hidden="true">
            KV cache hit rate
          </span>
          <p className="cost-kv-value">
            <span className="visually-hidden">KV cache hit rate: </span>
            {kvCachePct}%
          </p>
        </div>
        <p className="cost-kv-impact">
          ≈ −<strong>{inputSavingsPct}%</strong> input token cost vs. uncached
        </p>
      </div>
      <div className="cost-kv-track" aria-hidden="true">
        <div className="cost-kv-fill" data-kv={kvCachePct} />
        <span className="cost-kv-band" />
      </div>
      <div className="cost-kv-scale">
        <span aria-hidden="true">0</span>
        <span>
          Typical range: {KV_CACHE_MIN_PCT}–{KV_CACHE_MAX_PCT}%
        </span>
      </div>
      <p className="cost-footnote">
        Illustrative: assumes cached input reads cost ≈10% of the base input price. Static
        repository prefixes stay cached across multi-step runs.
      </p>
    </div>
  );
}
