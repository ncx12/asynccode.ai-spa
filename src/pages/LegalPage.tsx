import { useEffect } from 'react';
import Footer from '../components/Footer';
import ThemeToggle from '../components/ThemeToggle';
import { LEGAL_CONTACT_EMAIL, type LegalDocument } from '../constants/legal';

export interface LegalPageProps {
  readonly document: LegalDocument;
}

import { useContactModal } from '../components/contact/ContactModalProvider';

function renderWithContactLink(text: string, onContact: () => void) {
  const parts = text.split(LEGAL_CONTACT_EMAIL);
  if (parts.length === 1) {
    return text;
  }

  return parts.map((part, index) => (
    <span key={index}>
      {part}
      {index < parts.length - 1 && (
        <button
          type="button"
          className="legal-mail-link"
          aria-haspopup="dialog"
          onClick={onContact}
        >
          {LEGAL_CONTACT_EMAIL}
        </button>
      )}
    </span>
  ));
}

export default function LegalPage({ document: legalDocument }: LegalPageProps) {
  const { openContact } = useContactModal();
  useEffect(() => {
    document.title = legalDocument.documentTitle;
    window.scrollTo(0, 0);
  }, [legalDocument]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="topbar legal-topbar">
        <div className="container topbar-inner">
          <a href="/" className="topbar-brand" aria-label="asyncode.ai home">
            <img
              src="/assets/brand/asyncode-logo-color.svg"
              alt="asyncode.ai"
              width={155}
              height={28}
              className="topbar-logo-desktop"
              decoding="async"
            />
            <img
              src="/assets/brand/asyncode-mark-color.svg"
              alt="asyncode.ai"
              width={23}
              height={28}
              className="topbar-logo-mobile"
              decoding="async"
            />
          </a>

          <div className="topbar-actions">
            <ThemeToggle />
            <a href="/" className="cta-btn-secondary legal-back-link">
              Back to home
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="legal-page">
        <article className="container legal-article" aria-labelledby="legal-title">
          <h1 id="legal-title" className="legal-title">
            {legalDocument.title}
          </h1>
          <p className="legal-updated">Last updated: {legalDocument.lastUpdated}</p>
          <p className="legal-intro">{legalDocument.intro}</p>

          <nav className="legal-toc" aria-label="On this page">
            <h2 className="legal-toc-title">On this page</h2>
            <ol className="legal-toc-list">
              {legalDocument.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.heading}</a>
                </li>
              ))}
            </ol>
          </nav>

          {legalDocument.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="legal-section"
              aria-labelledby={`${section.id}-heading`}
            >
              <h2 id={`${section.id}-heading`}>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{renderWithContactLink(paragraph, () => openContact('legal'))}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{renderWithContactLink(bullet, () => openContact('legal'))}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </main>

      <Footer sectionHrefPrefix="/" />
    </>
  );
}
