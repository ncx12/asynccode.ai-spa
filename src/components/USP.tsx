import type { ReactNode } from 'react';

interface UspItem {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
}

const USP_ITEMS: UspItem[] = [
  {
    id: 'automation',
    title: 'Automatyzacja pracy devów i PO',
    description:
      'AI sam generuje backlogi, prowadzi zadania i nadzoruje postęp — bez ręcznego mikrozarządzania.',
    icon: (
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    id: 'multilingual',
    title: 'Wielojęzyczne zlecenia bez kodu',
    description:
      'Generuj zadania po polsku lub angielsku — bez wchodzenia w kod, wprost w języku naturalnym.',
    icon: (
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx={12} cy={12} r={10} />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    id: 'visibility',
    title: 'Pełna widoczność procesu',
    description:
      'Statusy, historia zadań i postęp realizacji dostępne na jednym przejrzystym dashboardzie.',
    icon: (
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 3v18h18" />
        <path d="M7 16l4-4 4 4 5-6" />
      </svg>
    ),
  },
  {
    id: 'security',
    title: 'Ścisła izolacja projektów i RBAC',
    description:
      'Separacja danych oraz kontrola uprawnień na poziomie ról gwarantują bezpieczeństwo i przejrzystość.',
    icon: (
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x={3} y={11} width={18} height={11} rx={2} ry={2} />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    id: 'deployment',
    title: 'Chmura lub środowisko lokalne',
    description:
      'Działa w chmurze lub lokalnie — zacznij od razu bez czasochłonnej integracji własnych modeli.',
    icon: (
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      </svg>
    ),
  },
];

export default function USP() {
  return (
    <section id="usp" className="section-usp section-pad section-fade" aria-labelledby="usp-heading">
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">Dlaczego asyncode.ai</span>
          <h2 id="usp-heading" className="section-heading">
            Mocne strony asyncode.ai
          </h2>
          <p className="section-lead">
            Narzędzie zaprojektowane dla zespołów produktowych i inżynierskich, które cenią tempo wdrożeń i porządek w architekturze.
          </p>
        </header>

        <ul className="usp-grid">
          {USP_ITEMS.map((item) => (
            <li key={item.id} className="usp-card">
              <div className="usp-icon-box">{item.icon}</div>
              <h3 className="usp-card-title">{item.title}</h3>
              <p className="usp-card-desc">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
