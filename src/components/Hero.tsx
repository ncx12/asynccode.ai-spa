export const HERO_ARCHITECTURE_ITEMS: readonly string[] = [
  'Architect → Designer → Developer → Reviewer',
  'Multi-LLM: Claude · OpenAI · Gemini',
  'Complexity-based cost optimization',
  'Isolated git worktrees',
  'Per-branch *.asyncode.dev previews',
];

export default function Hero() {
  return (
    <section id="hero" className="section-hero section-fade" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-eyebrow">AUTONOMOUS SPEC-TO-PR ORCHESTRATION</span>
          <h1 id="hero-heading" className="hero-title">
            Stop babysitting AI in your IDE.{' '}
            <span className="hero-title-line">Delegate tickets. Ship reviewed PRs.</span>
          </h1>
          <p className="hero-lead">
            <strong>asyncode.ai</strong> is an asynchronous software factory for product and
            engineering teams. Describe a feature in plain language—our multi-LLM pipeline routes
            every step across <strong>Claude, OpenAI, and Gemini</strong> to balance quality and
            cost, writes code in an isolated <code>git worktree</code>,
            runs visual &amp; cross-model code review, and delivers a merge-ready Pull Request with
            a live preview.
          </p>
          <div className="hero-actions">
            <a href="#contact" className="cta-btn">
              See it on your backlog
            </a>
            <a href="#how" className="cta-btn-secondary">
              Explore the pipeline
            </a>
          </div>
          <ul className="hero-arch-strip" aria-label="Platform architecture highlights">
            {HERO_ARCHITECTURE_ITEMS.map((item) => (
              <li key={item} className="hero-arch-item">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <figure className="hero-visual">
          <div className="hero-board-frame">
            <img
              src="/assets/img/board.png"
              alt="Illustrative monochrome asyncode.ai dashboard mockup with the pipeline stages, specification artifacts, subtask list, review guardrails, and a per-role cost ledger; no run statuses or results are shown"
              width={1600}
              height={1040}
              className="hero-board-img"
              loading="eager"
              decoding="async"
            />
          </div>
          <figcaption className="hero-board-caption">
            Illustrative dashboard mockup, not a live run: pipeline stages, spec artifacts, review
            guardrails, and per-role cost telemetry
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
