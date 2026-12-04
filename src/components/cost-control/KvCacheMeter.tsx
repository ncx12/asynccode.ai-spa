export interface KvCacheMeterProps {
  readonly inputSavingsPct: number;
}

export default function KvCacheMeter({ inputSavingsPct }: KvCacheMeterProps) {
  return (
    <div className="cost-card cost-kv">
      <h3 className="cost-heading">Input-token savings</h3>
      <div className="cost-kv-head">
        <p className="cost-kv-value">≈{inputSavingsPct}%</p>
        <p className="cost-kv-impact">Uncached-token equivalent</p>
      </div>
    </div>
  );
}
