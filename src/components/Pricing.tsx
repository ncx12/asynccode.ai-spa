import StrokeIcon from './icons/StrokeIcon';

export type PricingPlanId = 'starter' | 'pro' | 'enterprise';
export type PricingCtaVariant = 'primary' | 'secondary';
export type PricingModelId = 'platform-fee' | 'byok' | 'managed-ai';

export interface PricingModelItem {
  readonly id: PricingModelId;
  readonly title: string;
  readonly description: string;
}

export const PRICING_MODEL: readonly PricingModelItem[] = [
  {
    id: 'platform-fee',
    title: 'Platform Fee',
    description: 'The orchestration platform: pipeline, reviews, previews, and telemetry.',
  },
  {
    id: 'byok',
    title: 'BYOK',
    description:
      'Bring your own provider keys or local CLI subscriptions; AI usage is billed by your provider.',
  },
  {
    id: 'managed-ai',
    title: 'Managed AI',
    description: 'AI usage provisioned and billed through asyncode.ai.',
  },
];

export interface PricingCta {
  readonly label: string;
  readonly href: string;
  readonly variant: PricingCtaVariant;
}

export interface PricingPlan {
  readonly id: PricingPlanId;
  readonly name: string;
  readonly description: string;
  readonly points: readonly string[];
  readonly price: string;
  readonly ctas: readonly PricingCta[];
  readonly featured?: boolean;
}

export const PRICING_PLANS: readonly PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description:
      'Try the async pipeline on your own repository. Built for a first project and well-scoped tickets.',
    points: [
      'Spec, plan and task artifacts before code',
      'Isolated git worktree per feature',
      'Pull Requests ready for your review',
      'Cost, token and KV-Cache telemetry per step',
    ],
    price: 'Price TBA',
    ctas: [
      {
        label: 'Get started',
        href: 'https://panel.asyncode.ai',
        variant: 'primary',
      },
      {
        label: 'Book a live demo',
        href: '#contact',
        variant: 'secondary',
      },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    featured: true,
    description:
      'For product teams clearing a real backlog in parallel. Adds deeper verification before merge.',
    points: [
      'Parallel tickets across isolated worktrees',
      'Cross-model Code Review with fix loops',
      'Visual UI audit and per-branch previews',
      'Tiered SpecKit with minModel–maxModel routing',
      'Code Graph and blast-radius awareness',
    ],
    price: 'Price TBA',
    ctas: [
      {
        label: 'Book a live demo',
        href: '#contact',
        variant: 'primary',
      },
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description:
      'For agencies and organizations running many codebases. Built around isolation and access control.',
    points: [
      'Strict organization and project isolation',
      'Role-based access control',
      'Encrypted secrets',
      'Epic splitting for multi-module requests',
      'Per-project CLI-first execution with API fallback',
    ],
    price: 'Custom',
    ctas: [
      {
        label: 'Book a live demo',
        href: '#contact',
        variant: 'primary',
      },
    ],
  },
];

export default function Pricing() {
  return (
    <section
      id="pricing"
      className="section-pricing section-pad section-fade"
      role="region"
      aria-labelledby="pricing-heading"
    >
      <div className="container">
        <header className="section-header pricing-header">
          <span className="section-eyebrow pricing-eyebrow">PRICING</span>
          <h2 id="pricing-heading" className="section-heading">
            Plans for every stage of your backlog.
          </h2>
          <p className="section-lead">
            Every plan combines a Platform Fee with your choice of AI billing. Final pricing will
            be announced.
          </p>
        </header>

        <ul className="pricing-model" aria-label="Pricing model">
          {PRICING_MODEL.map((item) => (
            <li key={item.id} className="pricing-model-card">
              <h3 className="pricing-model-title">{item.title}</h3>
              <p className="pricing-model-desc">{item.description}</p>
            </li>
          ))}
        </ul>

        <ul className="pricing-grid">
          {PRICING_PLANS.map((plan) => {
            const headingId = `pricing-plan-${plan.id}`;

            return (
              <li
                key={plan.id}
                className={`pricing-card${plan.featured ? ' pricing-card--featured' : ''}`}
              >
                <h3 id={headingId} className="pricing-plan-name">
                  {plan.name}
                </h3>
                <p className="pricing-plan-description">{plan.description}</p>

                <ul className="pricing-points">
                  {plan.points.map((point) => (
                    <li key={point} className="pricing-point">
                      <span className="pricing-point-icon">
                        <StrokeIcon size={18}>
                          <path d="M20 6 9 17l-5-5" />
                        </StrokeIcon>
                      </span>
                      <span className="pricing-point-text">{point}</span>
                    </li>
                  ))}
                </ul>

                <p className="pricing-price">{plan.price}</p>

                <div className="pricing-actions">
                  {plan.ctas.map((cta) => (
                    <a
                      key={cta.label}
                      href={cta.href}
                      className={
                        cta.variant === 'primary'
                          ? 'cta-btn pricing-cta'
                          : 'cta-btn-secondary pricing-cta'
                      }
                      aria-describedby={headingId}
                    >
                      {cta.label}
                    </a>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
