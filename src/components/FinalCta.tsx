import { PANEL_REGISTER_URL } from '../constants/navigation';

export default function FinalCta() {
  return (
    <section
      id="contact"
      className="section-final-cta section-pad section-fade"
      aria-labelledby="final-cta-heading"
    >
      <div className="container">
        <div className="final-cta-panel">
          <span className="section-eyebrow final-cta-eyebrow">GET STARTED</span>
          <h2 id="final-cta-heading" className="section-heading final-cta-heading">
            Ready to put your backlog on async autopilot?
          </h2>
          <p className="section-lead final-cta-body">
            Run three real tickets from your repository through <strong>asyncode.ai</strong> and
            inspect the specs, tests, cross-model reviews, and exact token costs firsthand.
          </p>
          <div className="final-cta-actions">
            <a href={PANEL_REGISTER_URL} className="cta-btn">
              Start building now
            </a>
            <a
              href="mailto:hello@asyncode.ai?subject=asyncode.ai%20Live%20Demo%20Request"
              className="cta-btn-secondary"
            >
              Book a live demo
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
