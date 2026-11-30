import './USP.css';

const uspPoints = [
  {
    title: 'Automatyzacja pracy devów i PO',
    desc: 'AI generuje backlogi, prowadzi zadania, nadzoruje postęp.'
  },
  {
    title: 'Dwujęzyczne zadania',
    desc: 'Polski lub angielski — bez wchodzenia w kod.'
  },
  {
    title: 'Przejrzystość procesu',
    desc: 'Statusy i historia zadań na jednym dashboardzie.'
  },
  {
    title: 'Bezpieczeństwo i izolacja',
    desc: 'Ścisła izolacja projektów i RBAC.'
  },
  {
    title: 'Elastyczne uruchomienie',
    desc: 'Chmura lub lokalnie – bez integracji modeli.'
  }
];

const USP = () => (
  <section id="usp" className="section-usp">
    <h2>Mocne strony asyncode.ai</h2>
    <ul className="usp-list">
      {uspPoints.map(({title, desc}, i) => (
        <li key={i} className="usp-card">
          <strong>{title}</strong>
          <span className="usp-card-desc">{desc}</span>
        </li>
      ))}
    </ul>
  </section>
);

export default USP;
