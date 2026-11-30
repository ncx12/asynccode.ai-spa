export default function ProductVisuals() {
  return (
    <section
      id="visuals"
      className="section-visuals section-pad section-fade"
      aria-labelledby="visuals-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">Produkt</span>
          <h2 id="visuals-heading" className="section-heading">
            Zobacz asyncode.ai w akcji
          </h2>
          <p className="section-lead">
            Przejrzysty widok zadań, statusów i historii zmian w jednym spójnym interfejsie.
          </p>
        </header>

        <figure className="visuals-figure">
          <div className="visuals-frame">
            <img
              src="/assets/img/asyncode-logo-board.png"
              alt="asyncode.ai — panel zarządzania projektem z wygenerowanym backlogiem AI"
              loading="lazy"
              decoding="async"
              width={1600}
              height={1530}
              className="visuals-img"
            />
          </div>
          <figcaption className="visuals-caption">
            asyncode.ai · Dashboard z wygenerowanymi zadaniami AI i pełną historią procesu
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
