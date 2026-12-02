import { useRef, useState, type KeyboardEvent } from 'react';
import { usePricingGlow } from '../hooks/usePricingGlow';
import StrokeIcon from './icons/StrokeIcon';

export type PricingPlanId = 'starter' | 'team' | 'agency' | 'enterprise';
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
      'Your own Anthropic / OpenAI / Google Gemini / OpenRouter keys · 0% markup',
    ],
    barLines: [
      'Bring your own Anthropic / OpenAI / Google Gemini / OpenRouter keys',
      'Keys encrypted at rest, per organization',
      '0% markup — you pay your AI provider directly',
      'Keep your own Compliance / ZDR agreements and Tier 4/5 limits',
    ],
  },
  {
    id: 'managed-ai',
    label: 'Managed AI',
    cardLines: [
      'Platform keys: Claude + OpenAI + Gemini ready in 60 s',
      'One invoice · zero key setup · prepaid via Stripe',
    ],
    barLines: [
      'Platform keys for Claude + OpenAI + Gemini — ready in 60 s, zero key setup',
      'One invoice for plan and AI usage',
      'Prepaid Credits via Stripe · Optional Auto-Topup',
      'Top-up packs: $50 / $100 / $250 · Funds never expire',
      'Hard pause at $0 balance — no surprise bills',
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
      'For solo founders and pilots on 1–2 repos. The full SpecKit pipeline, ready to run.',
    points: [
      'Up to 2 parallel agents · 1–2 projects · 2 users',
      'Full SpecKit pipeline: Architect → Designer → Developer → Reviewer',
      'Cross-Model Review',
      'Isolated git worktree per feature',
      'Basic preview on *.asyncode.dev',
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
    id: 'team',
    name: 'Team',
    featured: true,
    badge: 'Most popular',
    description:
      'For SaaS teams of 5–50 people. Adds capacity, visual verification and access control.',
    points: [
      'Everything in Starter, plus:',
      'Up to 5 parallel agents · 10 projects · 10 users',
      'Visual UI Audit',
      'Multi-DB preview: MySQL, PostgreSQL, SQLite, MongoDB',
      '10-level Multi-LLM router',
      'Role-based access control (RBAC)',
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
    id: 'agency',
    name: 'Agency / Scale',
    description:
      'For software houses. Everything in Team, plus client isolation and no limits on projects or users.',
    points: [
      'Everything in Team, plus:',
      'Up to 12 parallel agents',
      'Unlimited projects and users',
      'Multi-client / multi-organization isolation',
      'Spectator and PO roles',
      'Priority support',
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
    name: 'Enterprise / Self-Hosted',
    description:
      'For organizations with strict infrastructure and compliance needs. Custom contract, self-hosted on your terms.',
    points: [
      'Everything in Agency, plus:',
      'Unlimited parallel agents',
      'On-prem / VPC deployment',
      'Custom CLI and your own keys',
      'SSO / SAML',
      'Custom constitutions and SLA',
    ],
    price: 'from $999',
    pricePeriod: '/ month',
    ctas: [
      {
        label: 'Book a live demo',
        href: '#contact',
        variant: 'primary',
      },
    ],
  },
];

export const PRICING_PRICE_NOTE = 'Flat fee per organization, not per seat';

export interface PricingComparisonRow {
  readonly id: string;
  readonly label: string;
  readonly values: Record<PricingPlanId, string>;
}

export const PRICING_COMPARISON_ROWS: readonly PricingComparisonRow[] = [
  {
    id: 'price',
    label: 'Price',
    values: {
      starter: '$49 / month',
      team: '$149 / month',
      agency: '$399 / month',
      enterprise: 'from $999 / month (custom)',
    },
  },
  {
    id: 'best-for',
    label: 'Best for',
    values: {
      starter: 'Solo founders and pilots on 1–2 repos',
      team: 'SaaS teams of 5–50 people',
      agency: 'Software houses',
      enterprise: 'Organizations needing on-prem / VPC',
    },
  },
  {
    id: 'parallel-agents',
    label: 'Parallel agents',
    values: {
      starter: 'Up to 2',
      team: 'Up to 5',
      agency: 'Up to 12',
      enterprise: 'Unlimited',
    },
  },
  {
    id: 'projects',
    label: 'Projects',
    values: {
      starter: '1–2',
      team: '10',
      agency: 'Unlimited',
      enterprise: 'Unlimited',
    },
  },
  {
    id: 'users',
    label: 'Users',
    values: {
      starter: 'Up to 2',
      team: 'Up to 10',
      agency: 'Unlimited',
      enterprise: 'Unlimited',
    },
  },
  {
    id: 'speckit',
    label: 'SpecKit + Cross-Model Review',
    values: {
      starter: 'Full pipeline + Cross-Model Review',
      team: 'Full pipeline + Cross-Model Review',
      agency: 'Full pipeline + Cross-Model Review',
      enterprise: 'Full pipeline + Cross-Model Review, custom constitutions',
    },
  },
  {
    id: 'preview-environments',
    label: 'Preview environments',
    values: {
      starter: 'Basic *.asyncode.dev preview',
      team: 'Visual UI Audit + multi-DB preview (MySQL, PostgreSQL, SQLite, MongoDB)',
      agency: 'Everything in Team',
      enterprise: 'On-prem / VPC',
    },
  },
  {
    id: 'ai-model-routing',
    label: 'AI model routing',
    values: {
      starter: 'Standard routing',
      team: '10-level Multi-LLM router',
      agency: '10-level Multi-LLM router',
      enterprise: '10-level Multi-LLM router, custom CLI and own keys',
    },
  },
  {
    id: 'access-control',
    label: 'Access control',
    values: {
      starter: 'Up to 2 users',
      team: 'RBAC',
      agency: 'RBAC, spectator / PO roles, multi-client isolation',
      enterprise: 'RBAC, SSO / SAML',
    },
  },
  {
    id: 'support',
    label: 'Support',
    values: {
      starter: 'Standard',
      team: 'Standard',
      agency: 'Priority',
      enterprise: 'SLA',
    },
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
            <strong>Flat fee per organization, not per seat.</strong> Pick the plan that fits your
            team, then choose how you pay for AI: bring your own keys or use prepaid Managed AI
            credits.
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
                  <span className="pricing-price-note">{PRICING_PRICE_NOTE}</span>
                </p>

                <p className="pricing-plan-description">{plan.description}</p>

                <ul className="pricing-points">
                  {plan.points.map((point) => {
                    const isIntro = point.endsWith(':');

                    return (
                      <li
                        key={point}
                        className={isIntro ? 'pricing-point pricing-point--intro' : 'pricing-point'}
                      >
                        {isIntro ? null : (
                          <span className="pricing-point-icon">
                            <StrokeIcon size={18}>
                              <path d="M20 6 9 17l-5-5" />
                            </StrokeIcon>
                          </span>
                        )}
                        <span className="pricing-point-text">{point}</span>
                      </li>
                    );
                  })}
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

        <div className="pricing-compare">
          <h3 id="pricing-compare-heading" className="pricing-compare-heading">
            Compare plans
          </h3>
          <div className="pricing-compare-wrap">
            <table
              className="pricing-compare-table"
              aria-labelledby="pricing-compare-heading"
            >
              <thead>
                <tr>
                  <th scope="col">
                    <span className="visually-hidden">Feature</span>
                  </th>
                  {PRICING_PLANS.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={plan.featured ? 'pricing-compare-featured' : undefined}
                    >
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PRICING_COMPARISON_ROWS.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">{row.label}</th>
                    {PRICING_PLANS.map((plan) => (
                      <td
                        key={plan.id}
                        data-label={plan.name}
                        className={plan.featured ? 'pricing-compare-featured' : undefined}
                      >
                        {row.values[plan.id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
