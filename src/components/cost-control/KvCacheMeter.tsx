export interface KvCacheMeterProps {
  readonly kvCachePct: number;
  readonly inputSavingsPct: number;
}

export default function KvCacheMeter({ kvCachePct, inputSavingsPct }: KvCacheMeterProps) {
  return (
    <div className="cost-card cost-kv">
      <h3 className="cost-heading">Input-token savings</h3>
      <div className="cost-kv-head">
        <p className="cost-kv-value">≈{inputSavingsPct}%</p>
        <p className="cost-kv-impact">Uncached-token equivalent</p>
      </div>
      <p className="cost-kv-label">KV cache hit rate: {kvCachePct}%</p>
    </div>
  );
}
