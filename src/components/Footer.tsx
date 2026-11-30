import './Footer.css';
import LinkedInIcon from './icons/LinkedIn';

const currentYear = new Date().getFullYear();

const Footer = () => (
  <footer id="contact" className="section-footer">
    <div className="footer-inner">
      <div className="footer-brand">
        <img
          src="/assets/brand/asyncode-logo-mono-white.svg"
          alt="asyncode.ai logo"
          width={32}
          height={32}
          className="footer-logo"
          draggable="false"
        />
        <span className="footer-copyright">
          © asyncode.ai {currentYear}. Wszystkie prawa zastrzeżone.
        </span>
      </div>
      <div className="footer-social">
        <a
          href="https://linkedin.com/" // link docelowy do profilu
          target="_blank"
          rel="noopener"
          className="footer-social-link"
          aria-label="asyncode LinkedIn"
        >
          <LinkedInIcon />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
