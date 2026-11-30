import './Hero.css';

const Hero = () => (
  <header id="hero" className="section-hero">
    <nav className="hero-topbar" aria-label="Główna nawigacja">
      <a href="#hero" className="hero-logo-link" aria-label="asyncode.ai home">
        <img src="/assets/brand/asyncode-logo-mono-white.svg" alt="asyncode.ai logo" width={38} height={38} />
      </a>
      <ul className="hero-nav-list">
        <li><a href="#usp">Mocne strony</a></li>
        <li><a href="#how">Jak to działa</a></li>
        <li><a href="#contact">Kontakt</a></li>
      </ul>
    </nav>
    <div className="hero-content">
      <div className="hero-col hero-left">
        <h1>asyncode.ai – Twój asystent AI do generowania backlogów i wdrożeń.</h1>
        <p className="hero-lead">Minimum formalności, pełna kontrola procesu.</p>
        <a href="#usp" className="cta-btn">Poznaj asyncode.ai</a>
      </div>
      <div className="hero-col hero-right">
        <img
          src="/assets/img/asyncode-logo-board.png"
          alt="Widok tablicy zadań asyncode.ai (przykład)"
          width={520}
          height={340}
          className="hero-board-img"
          loading="eager"
          draggable="false"
        />
      </div>
    </div>
  </header>
);

export default Hero;
