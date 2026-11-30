import './ProductVisuals.css';

const ProductVisuals = () => (
  <section id="visuals" className="section-visuals">
    <div className="visuals-image-wrap">
      <img
        src="/assets/img/asyncode-logo-board.png"
        alt="Widok tablicy asyncode.ai (przykład)"
        loading="lazy"
        width={750}
        height={460}
        className="visuals-img"
        draggable="false"
      />
    </div>
    <small className="visuals-caption">Widok tablicy zadań asyncode.ai (przykład)</small>
  </section>
);

export default ProductVisuals;
