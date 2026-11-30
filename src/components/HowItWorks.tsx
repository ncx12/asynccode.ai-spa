import './HowItWorks.css';

const steps = [
  'Zakładasz projekt',
  'Zlecasz zadania AI',
  'AI generuje kod lub backlog',
  'Review i integracja'
];

const HowItWorks = () => (
  <section id="how" className="section-how">
    <h2>Jak to działa</h2>
    <ol className="how-list">
      {steps.map((label, idx) => (
        <li key={idx} className="how-card">
          <div className="how-card-num">{idx + 1}</div>
          <div className="how-card-label">{label}</div>
        </li>
      ))}
    </ol>
  </section>
);

export default HowItWorks;
