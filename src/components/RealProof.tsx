export default function RealProof() {
  return (
    <section id="proof" className="section-proof section-pad section-fade" aria-labelledby="proof-heading">
      <div className="container proof-layout">
        <header className="section-header">
          <span className="section-eyebrow">REAL PROOF</span>
          <h2 id="proof-heading" className="section-heading">Asyncode built asyncode.ai in 1 day.</h2>
          <p className="section-lead"><em>Asyncode builds Asyncode.</em></p>
        </header>
        <div className="proof-panel">
          <p className="proof-stat"><strong>8</strong> <span>PRs in 1 day</span></p>
          <ul className="proof-facts">
            <li>Every PR went through spec → deterministic tests → cross-model review → <code>*.asyncode.dev</code> preview.</li>
            <li>Hero, pricing, legal pages, and this page’s layout were all shipped as reviewed tickets.</li>
            <li>The same pipeline runs daily on production Next.js/TypeScript and Laravel/PHP repositories.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
