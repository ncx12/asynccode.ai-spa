export default function ProductVisuals() {
  return (
    <section
      id="visuals"
      className="section-visuals section-pad section-fade"
      aria-labelledby="visuals-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow">Identyfikacja wizualna</span>
          <h2 id="visuals-heading" className="section-heading">
            System wizualny i znak marki asyncode.ai
          </h2>
          <p className="section-lead">
            Minimalistyczna konstrukcja łącząca symbol asynchronicznego zadania w toku z kursorem kodu — czytelna zarówno w ciemnych, jak i jasnych interfejsach.
          </p>
        </header>

        <figure className="visuals-figure">
          <div className="visuals-frame">
            <img
              src="/assets/img/asyncode-logo-board.png"
              alt="asyncode.ai — plansza identyfikacji wizualnej: logo na jasnym i ciemnym tle, skalowanie ikony aplikacji, konstrukcja sygnetu oraz paleta kolorów"
              loading="lazy"
              decoding="async"
              width={1600}
              height={1530}
              className="visuals-img"
            />
          </div>
          <figcaption className="visuals-caption">
            asyncode.ai · Plansza identyfikacji wizualnej — warianty znaku, idea sygnetu i paleta marki
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
