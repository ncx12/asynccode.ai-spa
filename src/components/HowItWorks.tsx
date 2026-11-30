interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Zakładasz projekt',
    description:
      'Skonfiguruj przestrzeń pracy, zaproś zespół i zdefiniuj cel produktu — w kilka minut, bez zbędnych formalności.',
  },
  {
    number: '02',
    title: 'Zlecasz zadania AI',
    description:
      'Opisz funkcję lub cel biznesowy po polsku albo angielsku. AI rozumie kontekst repozytorium i domeny.',
  },
  {
    number: '03',
    title: 'AI generuje kod lub backlog',
    description:
      'Automatycznie powstają specyfikacje, podzielone zadania oraz gotowe zmiany w izolowanym środowisku.',
  },
  {
    number: '04',
    title: 'Review i integracja',
    description:
      'Przejrzyj wyniki, zatwierdź Pull Request i wdróż rozwiązanie. Pełna kontrola zawsze pozostaje po Twojej stronie.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="section-how section-pad section-fade" aria-labelledby="how-heading">
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">Proces</span>
          <h2 id="how-heading" className="section-heading">
            Jak to działa?
          </h2>
          <p className="section-lead">
            Cztery przejrzyste kroki od pomysłu biznesowego do przetestowanego i zintegrowanego wdrożenia.
          </p>
        </header>

        <ol className="how-grid">
          {PROCESS_STEPS.map((step) => (
            <li key={step.number} className="how-card">
              <span className="how-step-num" aria-hidden="true">
                {step.number}
              </span>
              <h3 className="how-card-title">{step.title}</h3>
              <p className="how-card-desc">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
