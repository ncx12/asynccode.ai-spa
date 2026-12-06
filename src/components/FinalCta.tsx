import { CONTACT_MAILTO, PANEL_REGISTER_URL } from '../constants/navigation';

const START_STEPS = [
  'Connect GitHub, GitLab or local repo',
  'Pick BYOK (0% markup) or Managed AI (ready in 60s)',
  'Describe your first ticket & watch agents ship a previewed PR',
] as const;

export default function FinalCta() {
  return (
    <section
      id="contact"
      className="section-final-cta section-pad section-fade"
      aria-labelledby="final-cta-heading"
    >
      <div className="container">
        <div className="start-steps" role="group" aria-labelledby="start-steps-heading">
          <h3 id="start-steps-heading">Start in 2 minutes</h3>
          <div className="start-steps-body">
            <ol className="start-steps-list" role="list">
              {START_STEPS.map((step, index) => (
                <li key={step}>
                  <span className="start-steps-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')} ·
                  </span>{' '}
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <a href={PANEL_REGISTER_URL} className="cta-btn">
              Create your workspace <span aria-hidden="true">→</span>
            </a>
          </div>
          <p className="start-steps-support">
            Autonomous by default, never a black box—automated health alerts catch stalled runs, and
            a real engineer is one chat away whenever you need help tuning a repo (always opt-in,
            zero uninvited code access).
          </p>
        </div>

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
            <a href={CONTACT_MAILTO} className="cta-btn-secondary">
              Contact us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
