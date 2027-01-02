import { useRef, useState, type KeyboardEvent } from 'react';
import { usePricingGlow } from '../hooks/usePricingGlow';
import { useContactModal } from './contact/ContactModalProvider';
import StrokeIcon from './icons/StrokeIcon';
import {
  COMPANY_AUTOMATION_PILLARS,
  DESIGN_PARTNER_PROGRAM,
  PRICING_ALL_PLANS_INCLUDE,
  PRICING_AI_MODES,
  PRICING_COMPARISON_GROUPS,
  PRICING_ENTERPRISE_PLAN,
  PRICING_INCLUDED,
  PRICING_NOT_INCLUDED,
  PRICING_PLANS,
  PRICING_SELF_SERVE_PLANS,
  PRICING_TOKEN_SPEND_ROI,
  PRICING_TYPICAL_TOKEN_SPEND,
  resolveNextAiMode,
  type PricingAiModeId,
  type PricingPlan,
} from '../constants/pricing';

export {
  COMPANY_AUTOMATION_PILLARS,
  DESIGN_PARTNER_PROGRAM,
  PRICING_ALL_PLANS_INCLUDE,
  PRICING_AI_MODES,
  PRICING_COMPARISON_GROUPS,
  PRICING_ENTERPRISE_PLAN,
  PRICING_INCLUDED,
  PRICING_NOT_INCLUDED,
  PRICING_PLANS,
  PRICING_SELF_SERVE_PLANS,
  PRICING_TOKEN_SPEND_ROI,
  PRICING_TYPICAL_TOKEN_SPEND,
  resolveNextAiMode,
};
export type {
  CompanyAutomationPillar,
  DesignPartnerColumn,
  DesignPartnerProgram,
  PricingAiMode,
  PricingAiModeId,
  PricingComparisonGroup,
  PricingComparisonRow,
  PricingCta,
  PricingCtaVariant,
  PricingPlan,
  PricingPlanId,
  PricingTokenSpendRange,
} from '../constants/pricing';

function renderCompareCell(value: string, plan: PricingPlan) {
  const featuredClass = plan.featured ? 'pricing-compare-featured' : undefined;

  if (value === PRICING_INCLUDED) {
    return (
      <td key={plan.id} data-value="yes" className={featuredClass}>
        <span className="pricing-compare-check" aria-hidden="true">
          <StrokeIcon size={16}>
            <path d="M20 6 9 17l-5-5" />
          </StrokeIcon>
        </span>
        {PRICING_INCLUDED}
      </td>
    );
  }

  if (value === PRICING_NOT_INCLUDED) {
    return (
      <td key={plan.id} data-value="none" className={featuredClass}>
        <span aria-hidden="true">{PRICING_NOT_INCLUDED}</span>
        <span className="visually-hidden">Not included</span>
      </td>
    );
  }

  return (
    <td key={plan.id} data-value="text" className={featuredClass}>
      {value}
    </td>
  );
}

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

  const { openContact } = useContactModal();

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
            <strong>
              Start free ($0) with $5 AI Starter Credits-no credit card required.
            </strong>{' '}
            Flat fee per organization, never per seat. Bring your own commercial API keys (0%
            markup) or use prepaid Managed AI Credits.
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
          {PRICING_SELF_SERVE_PLANS.map((plan) => {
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
                  <span className="pricing-price-note">{plan.priceNote}</span>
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

                <div className="pricing-actions">
                  {plan.ctas.map((cta) => (
                    cta.contactTopic ? (
                      <button
                        key={cta.label}
                        type="button"
                        className={
                          cta.variant === 'primary'
                            ? 'cta-btn pricing-cta'
                            : 'cta-btn-secondary pricing-cta'
                        }
                        aria-haspopup="dialog"
                        aria-describedby={headingId}
                        onClick={() => openContact(cta.contactTopic!)}
                      >
                        {cta.label}
                      </button>
                    ) : (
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
                    )
                  ))}
                </div>
              </li>
            );
          })}
        </ul>

        <article className="pricing-enterprise-bar" aria-labelledby="pricing-plan-enterprise">
          <div className="pricing-enterprise-main">
            <h3 id="pricing-plan-enterprise" className="pricing-plan-name">
              {PRICING_ENTERPRISE_PLAN.name}
            </h3>
            <p className="pricing-price">
              <span className="pricing-price-amount">{PRICING_ENTERPRISE_PLAN.price}</span>{' '}
              <span className="pricing-price-period">{PRICING_ENTERPRISE_PLAN.pricePeriod}</span>
            </p>
            <p className="pricing-plan-description">{PRICING_ENTERPRISE_PLAN.description}</p>
          </div>
          <ul className="pricing-enterprise-points">
            {PRICING_ENTERPRISE_PLAN.points.map((point) => (
              <li key={point} className="pricing-enterprise-point">
                <span className="pricing-point-icon" aria-hidden="true">
                  <StrokeIcon size={16}>
                    <path d="M20 6 9 17l-5-5" />
                  </StrokeIcon>
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="cta-btn pricing-cta"
            aria-haspopup="dialog"
            aria-describedby="pricing-plan-enterprise"
            onClick={() => openContact('enterprise')}
          >
            Contact sales
          </button>
        </article>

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

        <aside
          id="design-partners"
          className="design-partners-panel"
          aria-labelledby="design-partners-heading"
        >
          <div className="design-partners-header">
            <div className="design-partners-meta">
              <span className="section-eyebrow design-partners-eyebrow">
                {DESIGN_PARTNER_PROGRAM.eyebrow}
              </span>
              <span className="design-partners-badge">
                <span className="design-partners-badge-dot" aria-hidden="true" />
                {DESIGN_PARTNER_PROGRAM.badge}
              </span>
            </div>
            <h3 id="design-partners-heading" className="design-partners-heading">
              {DESIGN_PARTNER_PROGRAM.heading}
            </h3>
            <p className="design-partners-lead">{DESIGN_PARTNER_PROGRAM.lead}</p>
          </div>

          <div className="design-partners-grid">
            {DESIGN_PARTNER_PROGRAM.columns.map((column) => (
              <div
                key={column.id}
                className={`design-partners-card design-partners-card--${column.id}`}
              >
                <span className="design-partners-card-index">{column.index}</span>
                <p className="design-partners-card-title">{column.title}</p>
                <ul className="design-partners-list" role="list">
                  {column.items.map((item) => (
                    <li key={item} className="design-partners-item">
                      <span className="design-partners-item-icon" aria-hidden="true">
                        <StrokeIcon size={16}>
                          <path d="M20 6 9 17l-5-5" />
                        </StrokeIcon>
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="design-partners-actions">
            <button
              type="button"
              className="cta-btn"
              aria-haspopup="dialog"
              aria-describedby="design-partners-heading"
              onClick={() =>
                openContact('company-automation', DESIGN_PARTNER_PROGRAM.modalPreset)
              }
            >
              {DESIGN_PARTNER_PROGRAM.ctaLabel} <span aria-hidden="true">→</span>
            </button>
            <span className="design-partners-note">{DESIGN_PARTNER_PROGRAM.note}</span>
          </div>
        </aside>

        <div className="pricing-compare">
          <h3 id="pricing-compare-heading" className="pricing-compare-heading">
            Compare plans
          </h3>
          <div
            className="pricing-compare-wrap"
            role="region"
            aria-labelledby="pricing-compare-heading"
            tabIndex={0}
          >
            <table
              className="pricing-compare-table"
              aria-labelledby="pricing-compare-heading"
            >
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  {PRICING_PLANS.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={plan.featured ? 'pricing-compare-featured' : undefined}
                    >
                      <span className="pricing-compare-plan">{plan.compareName}</span>{' '}
                      <span className="pricing-compare-price">{plan.comparePrice}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {PRICING_COMPARISON_GROUPS.map((group) => (
                <tbody key={group.id} className="pricing-compare-group">
                  <tr className="pricing-compare-group-row">
                    <th scope="rowgroup" colSpan={PRICING_PLANS.length + 1}>
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.id}>
                      <th scope="row">{row.label}</th>
                      {PRICING_PLANS.map((plan) => renderCompareCell(row.values[plan.id], plan))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
          <div className="pricing-compare-footnote">
            <p className="pricing-compare-footnote-line">
              <strong>All plans include:</strong> {PRICING_ALL_PLANS_INCLUDE.join(' · ')}.
            </p>
            <p className="pricing-compare-footnote-line">
              <strong>Typical raw API token spend:</strong>{' '}
              {PRICING_TYPICAL_TOKEN_SPEND.map((item, index) => (
                <span key={item.label}>
                  {index > 0 ? ' · ' : null}
                  <span className="pricing-compare-spend-amount">{item.amount}</span> ({item.label})
                </span>
              ))}
              . <span className="pricing-compare-roi">{PRICING_TOKEN_SPEND_ROI}.</span>
            </p>
          </div>
        </div>

        <aside
          className="company-automations-panel"
          aria-labelledby="company-automations-heading"
        >
          <div className="company-automations-header">
            <span className="section-eyebrow company-automations-eyebrow">
              COMPANY-WIDE AUTOMATIONS
            </span>
            <h3 id="company-automations-heading" className="company-automations-heading">
              Full hands-on support for company-wide automations.
            </h3>
            <p className="company-automations-lead">
              Going beyond a single repository? Our engineering team works directly with yours to
              design, deploy, and scale autonomous delivery across your entire organization-so
              automation becomes a company-wide standard, not an isolated experiment.
            </p>
          </div>

          <ul className="company-automations-grid" role="list">
            {COMPANY_AUTOMATION_PILLARS.map((pillar) => (
              <li key={pillar.id} className="company-automations-card">
                <span className="company-automations-index" aria-hidden="true">
                  {pillar.index}
                </span>
                <p className="company-automations-card-title">{pillar.title}</p>
                <p className="company-automations-card-desc">{pillar.description}</p>
              </li>
            ))}
          </ul>

          <div className="company-automations-actions">
            <button
              type="button"
              className="cta-btn"
              aria-haspopup="dialog"
              onClick={() => openContact('company-automation')}
            >
              Talk to us about company-wide rollout <span aria-hidden="true">→</span>
            </button>
            <span className="company-automations-note">
              Direct engineering contact · hello@asyncode.ai
            </span>
          </div>
        </aside>
      </div>
    </section>
  );
}
