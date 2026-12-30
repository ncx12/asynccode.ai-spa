import { PANEL_REGISTER_FREE_URL } from '../constants/navigation';
import { useContactModal } from './contact/ContactModalProvider';

const START_STEPS = [
  'Connect GitHub, GitLab or local repo',
  'Pick BYOK (0% markup) or Managed AI (ready in 60s)',
  'Describe your first ticket, steer the flow & merge a previewed PR',
] as const;

export default function FinalCta() {
  const { openContact } = useContactModal();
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
            <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
              <span>
                Start free <span className="final-cta-offer">($0 · $5 AI credits)</span>
              </span>{' '}
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <p className="start-steps-support">
            Autonomous by default, never a black box-automated health alerts catch stalled runs, and
            a real engineer is one chat away whenever you need help tuning a repo (always opt-in,
            zero uninvited code access).
          </p>
        </div>

        <div className="final-cta-panel">
          <span className="section-eyebrow final-cta-eyebrow">GET STARTED</span>
          <h2 id="final-cta-heading" className="section-heading final-cta-heading">
            Ready to close the loop on your next ticket?
          </h2>
          <p className="section-lead final-cta-body">
            Connect a repository, delegate a ticket and follow it through spec, tests, cross-model
            review and a live preview, then decide what to merge. Every step is logged
            with its cost.
          </p>
          <div className="final-cta-actions">
            <a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
              <span>
                Start free <span className="final-cta-offer">($0 · $5 AI credits)</span>
              </span>
            </a>
            <button
              type="button"
              className="cta-btn-secondary"
              aria-haspopup="dialog"
              onClick={() => openContact('live-demo')}
            >
              Book a live demo
            </button>
            <button
              type="button"
              className="cta-btn-secondary"
              aria-haspopup="dialog"
              onClick={() => openContact('general')}
            >
              Contact us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
