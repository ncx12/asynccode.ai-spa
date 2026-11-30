export default function Hero() {
  return (
    <section id="hero" className="section-hero section-fade" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <img
            src="/assets/brand/asyncode-logo-white.svg"
            alt="asyncode.ai"
            width={200}
            height={36}
            className="hero-brand-logo"
            decoding="async"
          />
          <h1 id="hero-heading" className="hero-title">
            asyncode.ai – Twój asystent AI do generowania backlogów i wdrożeń.
          </h1>
          <p className="hero-lead">
            Minimum formalności, pełna kontrola procesu. Od opisu potrzeb po gotowe zadania i kod pod nadzorem zespołu.
          </p>
          <div className="hero-actions">
            <a href="#usp" className="cta-btn">
              Poznaj asyncode.ai ↓
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-board-frame">
            <img
              src="/assets/img/asyncode-logo-board.png"
              alt="asyncode.ai — plansza identyfikacji wizualnej prezentująca warianty logo, ideę sygnetu i paletę barw"
              width={1600}
              height={1530}
              className="hero-board-img"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
