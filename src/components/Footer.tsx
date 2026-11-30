import LinkedInIcon from './icons/LinkedIn';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="contact" className="site-footer">
      <div className="container">
        <div className="footer-top">
          <a href="#hero" className="footer-logo-link" aria-label="asyncode.ai — powrót na początek strony">
            <img
              src="/assets/brand/asyncode-logo-mono-white.svg"
              alt="asyncode.ai"
              width={133}
              height={24}
              className="footer-logo"
              loading="lazy"
              decoding="async"
            />
          </a>

          <nav className="footer-nav" aria-label="Nawigacja w stopce">
            <a href="#usp" className="footer-nav-link">
              Mocne strony
            </a>
            <a href="#how" className="footer-nav-link">
              Jak to działa
            </a>
            <a href="#visuals" className="footer-nav-link">
              Wizualizacje
            </a>
            <a href="#contact" className="footer-nav-link">
              Kontakt
            </a>
          </nav>

          <div className="footer-socials">
            <a
              href="https://www.linkedin.com/company/asyncode"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="asyncode.ai na LinkedIn"
              className="footer-social-link"
            >
              <LinkedInIcon />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          © {currentYear} asyncode.ai · Wszelkie prawa zastrzeżone
        </div>
      </div>
    </footer>
  );
}
