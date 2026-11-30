import React from 'react';

function LiveChatFab() {
  return (
    <button
      type="button"
      aria-label="LiveChat – ju7C wkr73tce!"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 50,
        background: 'var(--color-fg)',
        color: 'var(--color-inverse)',
        borderRadius: '50%',
        padding: 0,
        width: 56,
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 16px 0 rgba(0,0,0,0.14)',
        border: 'none',
        pointerEvents: 'auto',
        transition: 'background var(--transition-main)',
      }}
      tabIndex={0}
      className="livechat-fab"
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}

const SECTIONS = [
  { id: 'hero', label: 'Start' },
  { id: 'usp', label: 'Mocne strony' },
  { id: 'how', label: 'Jak to działa' },
  { id: 'visuals', label: 'Wizualizacje' },
  { id: 'contact', label: 'Kontakt' },
];

export default function App() {
  return (
    <>
      <a id="hero" className="section-anchor" tabIndex={-1}></a>
      <main>
        {/* Sekcje: implementacja struktury. Treści i grafiki będą w kolejnych krokach */}
        <section className="section" id="hero-section">
          <div className="section-inner">
            {/* Logo i powitalne zdanie */}
            <div className="section-title">asyncode.ai</div>
            <div className="section-description">
              Twój AI asystent do prowadzenia rozwoju produktu.
            </div>
          </div>
        </section>

        <a id="usp" className="section-anchor" tabIndex={-1}></a>
        <section className="section" id="usp-section">
          <div className="section-inner">
            <div className="section-title">Mocne strony asyncode.ai</div>
            {/* USP list placeholder */}
            <ul className="card-list">
              <li>Automatyzacja pracy devów i PO przez AI (backlogi, zadania, postęp)</li>
              <li>Generowanie zadań po polsku i angielsku bez wchodzenia w kod</li>
              <li>Dashboard: pełna widoczność procesu i historii zadań</li>
              <li>Izolacja projektów i RBAC – bezpieczeństwo, przejrzystość</li>
              <li>Działa w chmurze lub lokalnie – start od razu bez integracji ML</li>
            </ul>
          </div>
        </section>

        <a id="how" className="section-anchor" tabIndex={-1}></a>
        <section className="section" id="how-section">
          <div className="section-inner">
            <div className="section-title">Jak asyncode.ai działa?</div>
            <ol style={{ margin: 0, paddingLeft: '2rem', fontSize: 'var(--font-size-md)', opacity: 0.84 }}>
              <li>Zakładasz projekt</li>
              <li>Zlecasz zadania AI</li>
              <li>AI generuje kod lub backlog</li>
              <li>Review i integracja gotowych rozwiązań</li>
            </ol>
          </div>
        </section>

        <a id="visuals" className="section-anchor" tabIndex={-1}></a>
        <section className="section" id="visuals-section">
          <div className="section-inner">
            <div className="section-title">Wizualizacje asyncode.ai</div>
            {/* Tu pojawi się grafika produktu (np. board.png w kolejnych taskach) */}
          </div>
        </section>

        <a id="contact" className="section-anchor" tabIndex={-1}></a>
        <footer className="section" id="footer-section">
          <div className="section-inner">
            <div style={{ fontSize: 'var(--font-size-sm)', opacity: 0.65 }}>
              asyncode.ai &copy; {new Date().getFullYear()} &mdash; znajdź nas na <a href="https://www.linkedin.com/company/asyncodeai" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </div>
          </div>
        </footer>
      </main>
      <LiveChatFab />
    </>
  );
}
