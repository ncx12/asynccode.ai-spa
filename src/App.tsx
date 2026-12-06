import './lib/themeBoot';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import AdaptiveCostEngine from './components/AdaptiveCostEngine';
import AiAssistantShowcase from './components/AiAssistantShowcase';
import Comparison from './components/Comparison';
import CookieConsentBanner from './components/CookieConsentBanner';
import FinalCta from './components/FinalCta';
import Footer from './components/Footer';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import Pricing from './components/Pricing';
import ProductVisuals from './components/ProductVisuals';
import QualityGate from './components/QualityGate';
import RealProof from './components/RealProof';
import ThemeToggle from './components/ThemeToggle';
import TheShift from './components/TheShift';
import { PRIVACY_POLICY, TERMS_OF_SERVICE } from './constants/legal';
import { NAV_LINKS, PANEL_LOGIN_URL, PANEL_REGISTER_URL } from './constants/navigation';
import { useActiveSection } from './hooks/useActiveSection';
import { useCookieConsent } from './hooks/useCookieConsent';
import { activateChatwoot } from './lib/chatwoot';
import { resolveRoute } from './lib/route';
import LegalPage from './pages/LegalPage';

const NAV_SECTION_IDS = NAV_LINKS.flatMap((link) => link.sectionIds);

function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const activeSectionId = useActiveSection(NAV_SECTION_IDS);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileNavOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileNavOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileNavOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMobileNavOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const fadeElements = Array.from(document.querySelectorAll<HTMLElement>('.section-fade'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 },
    );

    for (const el of fadeElements) {
      const rect = el.getBoundingClientRect();
      const alreadyInView = rect.top < window.innerHeight * 0.9;
      el.classList.add('will-animate');
      if (alreadyInView) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a href="#hero" className="skip-link">
        Skip to content
      </a>

      <header
        className={`topbar${isScrolled ? ' is-scrolled' : ''}${isMobileNavOpen ? ' is-menu-open' : ''}`}
      >
        <div className="container topbar-inner">
          <a
            href="#hero"
            className="topbar-brand"
            aria-label="asyncode.ai home"
            onClick={() => setIsMobileNavOpen(false)}
          >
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

          <button
            ref={menuToggleRef}
            className="topbar-menu-toggle"
            type="button"
            aria-expanded={isMobileNavOpen}
            aria-controls="primary-navigation"
            aria-label={isMobileNavOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMobileNavOpen((isOpen) => !isOpen)}
          >
            <span aria-hidden="true">{isMobileNavOpen ? '×' : '☰'}</span>
          </button>

          <nav
            id="primary-navigation"
            className={`topbar-nav${isMobileNavOpen ? ' is-open' : ''}`}
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSectionId !== null && link.sectionIds.includes(activeSectionId);

              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={isActive ? 'topbar-link is-active' : 'topbar-link'}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setIsMobileNavOpen(false)}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="topbar-actions">
            <ThemeToggle />
            <a href={PANEL_LOGIN_URL} className="topbar-login">
              Log in
            </a>
            <a
              href={PANEL_REGISTER_URL}
              className="topbar-cta"
              onClick={() => setIsMobileNavOpen(false)}
            >
              Start building
            </a>
          </div>
        </div>
      </header>

      <main id="main-content">
        <Hero />
        <TheShift />
        <AiAssistantShowcase />
        <HowItWorks />
        <QualityGate />
        <AdaptiveCostEngine />
        <ProductVisuals />
        <RealProof />
        <Comparison />
        <Pricing />
        <FinalCta />
      </main>

      <Footer />
    </>
  );
}

export default function App() {
  const route = resolveRoute(window.location.pathname);
  const { consent, chooseConsent } = useCookieConsent();

  useLayoutEffect(() => {
    if (consent === 'accepted') return activateChatwoot();
  }, [consent]);

  const legalDocument = route === 'terms' ? TERMS_OF_SERVICE : PRIVACY_POLICY;

  return (
    <>
      {route === 'home' ? <LandingPage /> : <LegalPage document={legalDocument} />}
      <CookieConsentBanner consent={consent} onChoose={chooseConsent} />
    </>
  );
}
