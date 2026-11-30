import { useEffect, useState } from 'react';
import Footer from './components/Footer';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import LiveChatFab from './components/LiveChatFab';
import ProductVisuals from './components/ProductVisuals';
import USP from './components/USP';

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
        Przejdź do treści
      </a>

      <header className={`topbar${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="container topbar-inner">
          <a href="#hero" className="topbar-brand" aria-label="asyncode.ai — strona główna">
            <img
              src="/assets/brand/asyncode-logo-white.svg"
              alt="asyncode.ai"
              width={155}
              height={28}
              className="topbar-logo-desktop"
              decoding="async"
            />
            <img
              src="/assets/brand/asyncode-mark-white.svg"
              alt="asyncode.ai"
              width={23}
              height={28}
              className="topbar-logo-mobile"
              decoding="async"
            />
          </a>

          <nav className="topbar-nav" aria-label="Główna nawigacja">
            <a href="#usp" className="topbar-link">
              Mocne strony
            </a>
            <a href="#how" className="topbar-link">
              Jak to działa
            </a>
            <a href="#visuals" className="topbar-link">
              Wizualizacje
            </a>
            <a href="#contact" className="topbar-link">
              Kontakt
            </a>
          </nav>

          <a href="#usp" className="topbar-cta">
            Dowiedz się więcej ↗
          </a>
        </div>
      </header>

      <main id="main-content">
        <Hero />
        <USP />
        <HowItWorks />
        <ProductVisuals />
      </main>

      <Footer />
      <LiveChatFab />
    </>
  );
}
