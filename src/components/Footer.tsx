import { NAV_LINKS } from '../constants/navigation';
import LinkedInIcon from './icons/LinkedIn';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#hero" className="footer-logo-link" aria-label="asyncode.ai — back to top">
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
            <p className="footer-tagline">Autonomous Spec-to-PR Software Factory.</p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="footer-nav-link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="footer-socials">
            <a
              href="https://www.linkedin.com/company/asyncode"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="asyncode.ai on LinkedIn"
              className="footer-social-link"
            >
              <LinkedInIcon />
            </a>
          </div>
        </div>

        <div className="footer-bottom">© 2026 asyncode.ai. All rights reserved.</div>
      </div>
    </footer>
  );
}
