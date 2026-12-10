import { NAV_LINKS, SOCIAL_LINKS, VSCODE_MARKETPLACE_URL, type SocialLinkItem, type SocialPlatform } from '../constants/navigation';
import LinkedInIcon from './icons/LinkedIn';
import StrokeIcon from './icons/StrokeIcon';

export interface FooterProps {
  readonly socialLinks?: readonly SocialLinkItem[];
  /** Prepended to in-page section anchors, e.g. `/` so links work from `/terms`. */
  readonly sectionHrefPrefix?: string;
}

function renderSocialIcon(platform: SocialPlatform) {
  if (platform === 'linkedin') {
    return <LinkedInIcon />;
  }

  if (platform === 'github') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={20}
        height={20}
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.02c-3.2.7-3.87-1.39-3.87-1.39-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.07 11.07 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function isVerifiedHttpsUrl(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export default function Footer({
  socialLinks = SOCIAL_LINKS,
  sectionHrefPrefix = '',
}: FooterProps = {}) {
  const verifiedSocialLinks = socialLinks.filter(
    (item) => isVerifiedHttpsUrl(item.href) && item.ariaLabel.trim().length > 0,
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a
              href={`${sectionHrefPrefix}#hero`}
              className="footer-logo-link" aria-label="asyncode.ai — back to top">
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
              <a
                key={link.href}
                href={`${sectionHrefPrefix}${link.href}`}
                className="footer-nav-link"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a
            className="footer-marketplace-link"
            href={VSCODE_MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            VS Code Extension
            <StrokeIcon size={16}>
              <path d="M13 5h6v6m0-6-8 8m7 0v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </StrokeIcon>
          </a>

          {verifiedSocialLinks.length > 0 && (
            <div className="footer-socials" aria-label="Social links">
              {verifiedSocialLinks.map((item) => (
                <a
                  key={`${item.platform}-${item.href}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.ariaLabel}
                  className="footer-social-link"
                >
                  {renderSocialIcon(item.platform)}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="footer-bottom">
          <nav className="footer-legal" aria-label="Legal">
            <a href="/terms">Terms of Service</a>
            <a href="/privacy">Privacy Policy</a>
          </nav>
          <span className="footer-copyright">© 2026 asyncode.ai. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
