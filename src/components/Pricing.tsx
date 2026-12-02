import { useRef, useState, type KeyboardEvent } from 'react';
import { usePricingGlow } from '../hooks/usePricingGlow';
import StrokeIcon from './icons/StrokeIcon';

export type PricingPlanId = 'starter' | 'pro' | 'team' | 'enterprise';
export type PricingCtaVariant = 'primary' | 'secondary';
export type PricingAiModeId = 'byok' | 'managed-ai';

export interface PricingAiMode {
  readonly id: PricingAiModeId;
  readonly label: string;
  readonly cardLines: readonly string[];
  readonly barLines: readonly string[];
}

export const PRICING_AI_MODES: readonly PricingAiMode[] = [
  {
    id: 'byok',
    label: 'BYOK',
    cardLines: [
      'Your own API keys · 0% markup · billed directly by Anthropic / OpenAI / Google',
    ],
    barLines: [
      'Your own API keys · 0% markup · billed directly by Anthropic / OpenAI / Google',
    ],
  },
  {
    id: 'managed-ai',
    label: 'Managed AI',
    cardLines: [
      'Prepaid AI Wallet (USD) · 1 consolidated invoice · No API keys needed',
      'Provider API rates + 25%',
    ],
    barLines: [
      'Provider API rates + 25%',
      'Typical PR cost: ~$2–$4 small fix · ~$6–$10 medium feature',
      'Top-up packs: $50 / $100 / $250 · Funds never expire · Optional Auto-Topup',
      '$20 in AI credits included with your first month',
    ],
  },
];

export function resolveNextAiMode(
  current: PricingAiModeId,
  key: string,
): PricingAiModeId | null {
  const count = PRICING_AI_MODES.length;
  const currentIndex = PRICING_AI_MODES.findIndex((mode) => mode.id === current);
  if (currentIndex === -1 || count === 0) {
    return null;
  }

  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      return PRICING_AI_MODES[(currentIndex - 1 + count) % count].id;
    case 'ArrowRight':
    case 'ArrowDown':
      return PRICING_AI_MODES[(currentIndex + 1) % count].id;
    case 'Home':
      return PRICING_AI_MODES[0].id;
    case 'End':
      return PRICING_AI_MODES[count - 1].id;
    default:
      return null;
  }
}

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
  readonly pricePeriod?: string;
  readonly badge?: string;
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
    price: '$49',
    pricePeriod: '/ month',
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
    badge: 'Most popular',
    description:
      'For product teams clearing a real backlog in parallel. Adds deeper verification before merge.',
    points: [
      'Parallel tickets across isolated worktrees',
      'Cross-model Code Review with fix loops',
      'Visual UI audit and per-branch previews',
      'Tiered SpecKit with minModel–maxModel routing',
      'Code Graph and blast-radius awareness',
    ],
    price: '$149',
    pricePeriod: '/ month',
    ctas: [
      {
        label: 'Book a live demo',
        href: '#contact',
        variant: 'primary',
      },
    ],
  },
  {
    id: 'team',
    name: 'Team',
    description:
      'For teams running several repositories in parallel. Adds shared governance and higher throughput.',
    points: [
      'Everything in Pro',
      'Higher parallel ticket capacity',
      'Multiple projects under one organization',
      'Role-based access control for your team',
      'Priority support during onboarding',
    ],
    price: '$399',
    pricePeriod: '/ month',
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
  const [aiMode, setAiMode] = useState<PricingAiModeId>('byok');
  const optionRefs = useRef<Partial<Record<PricingAiModeId, HTMLButtonElement | null>>>({});
  const gridRef = useRef<HTMLUListElement | null>(null);
  usePricingGlow(gridRef);
  const activeAiMode =
    PRICING_AI_MODES.find((mode) => mode.id === aiMode) ?? PRICING_AI_MODES[0];

  function handleOptionKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentMode: PricingAiModeId,
  ) {
    const nextMode = resolveNextAiMode(currentMode, event.key);
    if (!nextMode) {
      return;
    }

    event.preventDefault();
    setAiMode(nextMode);
    optionRefs.current[nextMode]?.focus();
  }

  return (
    <section
      id="pricing"
      className="section-pricing section-pad section-fade"
      role="region"
      aria-labelledby="pricing-heading"
      data-ai-mode={aiMode}
    >
      <div className="container">
        <header className="section-header pricing-header">
          <span className="section-eyebrow pricing-eyebrow">PRICING</span>
          <h2 id="pricing-heading" className="section-heading">
            Plans for every stage of your backlog.
          </h2>
          <p className="section-lead">
            Flat monthly Platform Fee. <strong>Zero hidden credits:</strong> pay your AI provider
            directly with BYOK, or top up a transparent Managed AI wallet.
          </p>
        </header>

        <div className="pricing-ai-controls">
          <div
            className="pricing-ai-toggle"
            role="radiogroup"
            aria-label="AI billing"
            aria-describedby="pricing-ai-hint"
          >
            {PRICING_AI_MODES.map((mode) => {
              const isSelected = aiMode === mode.id;

              return (
                <button
                  key={mode.id}
                  ref={(node) => {
                    optionRefs.current[mode.id] = node;
                  }}
                  type="button"
                  role="radio"
                  className="pricing-ai-option"
                  aria-checked={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => {
                    if (!isSelected) {
                      setAiMode(mode.id);
                    }
                  }}
                  onKeyDown={(event) => handleOptionKeyDown(event, mode.id)}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
          <p id="pricing-ai-hint" className="pricing-ai-hint">
            Plan prices stay the same. Only how you pay for AI changes.
          </p>
        </div>

        <ul ref={gridRef} className="pricing-grid">
          {PRICING_PLANS.map((plan) => {
            const headingId = `pricing-plan-${plan.id}`;

            return (
              <li
                key={plan.id}
                className={`pricing-card${plan.featured ? ' pricing-card--featured' : ''}`}
              >
                <div className="pricing-card-head">
                  <h3 id={headingId} className="pricing-plan-name">
                    {plan.name}
                  </h3>
                  {plan.badge ? <span className="pricing-badge">{plan.badge}</span> : null}
                </div>

                <p className="pricing-price">
                  <span className="pricing-price-amount">{plan.price}</span>
                  {plan.pricePeriod ? (
                    <>
                      {' '}
                      <span className="pricing-price-period">{plan.pricePeriod}</span>
                    </>
                  ) : null}
                </p>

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

                <div className="pricing-ai-usage">
                  <span className="pricing-ai-usage-label">AI Usage</span>
                  <div className="pricing-ai-swap">
                    {PRICING_AI_MODES.map((mode) => {
                      const isActive = aiMode === mode.id;

                      return (
                        <div
                          key={mode.id}
                          data-ai-variant={mode.id}
                          data-active={isActive ? 'true' : 'false'}
                          aria-hidden={isActive ? undefined : true}
                        >
                          {mode.cardLines.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>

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

        <div className="pricing-ai-bar" aria-live="polite">
          <div className="pricing-ai-bar-label">
            <span className="pricing-ai-usage-label">AI Usage</span>
            <span className="pricing-ai-bar-mode">{activeAiMode.label}</span>
          </div>
          <div className="pricing-ai-swap">
            {PRICING_AI_MODES.map((mode) => {
              const isActive = aiMode === mode.id;

              return (
                <div
                  key={mode.id}
                  data-ai-variant={mode.id}
                  data-active={isActive ? 'true' : 'false'}
                  aria-hidden={isActive ? undefined : true}
                >
                  <ul>
                    {mode.barLines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
