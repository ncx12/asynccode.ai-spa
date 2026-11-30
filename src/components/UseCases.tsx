import type { ReactNode } from 'react';

export interface UseCaseCard {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly icon: ReactNode;
}

function UseCaseIcon({ children }: { readonly children: ReactNode }) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const USE_CASE_CARDS: readonly UseCaseCard[] = [
  {
    id: 'agencies',
    index: '01',
    title: 'Software Houses & Agencies',
    description:
      'Manage multiple client repositories under strict project isolation and RBAC. Deliver bugfixes, new screens, and tested PRs across Laravel, Next.js, React, Python, and Go without expanding headcount.',
    icon: (
      <UseCaseIcon>
        <rect x={3} y={3} width={7} height={7} rx={1.5} />
        <rect x={14} y={3} width={7} height={7} rx={1.5} />
        <rect x={3} y={14} width={7} height={7} rx={1.5} />
        <rect x={14} y={14} width={7} height={7} rx={1.5} />
      </UseCaseIcon>
    ),
  },
  {
    id: 'saas-teams',
    index: '02',
    title: 'SaaS Product Teams (5–50)',
    description:
      'Offload well-scoped backlog features, UI iterations, integrations, and regression test coverage to parallel async agents while senior engineers focus on core architecture.',
    icon: (
      <UseCaseIcon>
        <circle cx={6} cy={6} r={2.5} />
        <circle cx={18} cy={6} r={2.5} />
        <circle cx={18} cy={18} r={2.5} />
        <path d="M6 8.5v7a2.5 2.5 0 0 0 2.5 2.5H15.5" />
        <path d="M8.5 6h7" />
      </UseCaseIcon>
    ),
  },
  {
    id: 'founders-ctos',
    index: '03',
    title: 'Technical Founders & CTOs',
    description:
      'Turn product ideas and annotated screenshots directly into specs, live branch previews, and cross-model reviewed Pull Requests—with transparent token cost per ticket.',
    icon: (
      <UseCaseIcon>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="m9 15 2 2 4-4" />
      </UseCaseIcon>
    ),
  },
];

export default function UseCases() {
  return (
    <section
      id="use-cases"
      className="section-use-cases section-pad section-fade"
      aria-labelledby="use-cases-heading"
    >
      <div className="container">
        <header className="section-header use-cases-header">
          <span className="section-eyebrow use-cases-eyebrow">WHO IT&apos;S FOR</span>
          <h2 id="use-cases-heading" className="section-heading">
            Designed for teams shipping across real production backlogs.
          </h2>
        </header>

        <ul className="use-cases-grid">
          {USE_CASE_CARDS.map((card) => (
            <li key={card.id} className="use-case-card">
              <div className="use-case-card-top">
                <span className="use-case-icon">{card.icon}</span>
                <span className="use-case-index" aria-hidden="true">
                  {card.index}
                </span>
              </div>
              <h3 className="use-case-title">{card.title}</h3>
              <p className="use-case-description">{card.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
