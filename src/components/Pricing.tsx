import { useRef, useState, type KeyboardEvent } from 'react';
import { usePricingGlow } from '../hooks/usePricingGlow';
import { PANEL_REGISTER_URL } from '../constants/navigation';
import { useContactModal } from './contact/ContactModalProvider';
import type { ContactTopic } from '../lib/contactForm';
import StrokeIcon from './icons/StrokeIcon';

export type PricingPlanId = 'starter' | 'team' | 'agency' | 'enterprise';
export type PricingCtaVariant = 'primary' | 'secondary';
export type PricingAiModeId = 'byok' | 'managed-ai';

export interface PricingAiMode {
  readonly id: PricingAiModeId;
  readonly label: string;
  readonly barLines: readonly string[];
}

export const PRICING_AI_MODES: readonly PricingAiMode[] = [
  {
    id: 'byok',
    label: 'BYOK',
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
  readonly href?: string;
  readonly contactTopic?: ContactTopic;
  readonly variant: PricingCtaVariant;
}

export interface PricingPlan {
  readonly id: PricingPlanId;
  readonly name: string;
  readonly description: string;
  readonly points: readonly string[];
  readonly price: string;
  readonly pricePeriod?: string;
  readonly priceNote: string;
  readonly compareName: string;
  readonly comparePrice: string;
  readonly badge?: string;
  readonly ctas: readonly PricingCta[];
  readonly featured?: boolean;
}

export const PRICING_PLANS: readonly PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description:
      'Try the async pipeline on your own repository. Built for solo builders and a first production project.',
    points: [
      '1 project · Up to 2 users · Up to 2 parallel agents',
      'Full 4-role SpecKit pipeline (spec.md, plan.md, tasks.md) in isolated git worktrees',
      'Battle-tested Factory Constitutions out of the box (SOLID, DRY, zero placeholders, .specify/memory/constitution.md)',
      'Deterministic Code Test Gate + Cross-Model Code Review with automated fix loops & 2-iteration cap',
      'Per-branch live preview URLs (*.asyncode.dev)',
      'Live Agent Stream, in-flight task chat & per-step token, USD & KV-Cache telemetry',
      'Hands-on onboarding & live engineering chat support (opt-in help whenever a pipeline or preview needs tuning)',
    ],
    price: '$49',
    pricePeriod: '/ month',
    priceNote: 'Flat team fee · never per-seat',
    compareName: 'Starter',
    comparePrice: '($49)',
    ctas: [
      {
        label: 'Get started',
        href: `${PANEL_REGISTER_URL}?plan=starter`,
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
      'For product teams clearing a real backlog in parallel. Adds visual verification, tailored agents & constitutions, and full optimization telemetry.',
    points: [
      'Everything in Starter, plus:',
      'Up to 10 projects · Up to 10 users · Up to 5 parallel agents',
      'Well-tailored agents & editable role constitutions (complexity bands 1–10, per-role & per-ticket overrides)',
      'Visual UI Audit & ephemeral multi-DB previews (PostgreSQL, MySQL, SQLite, MongoDB)',
      'Tiered SpecKit (Fast-Track / Lite / Full), 10-level Multi-LLM router & min–max model guardrails',
      'Code Graph & blast-radius awareness',
      'Full Agent Telemetry & Config Checkpoints (Time Points) — Before vs. After cost, latency & quality impact comparison',
      'AI Telemetry Analyst — plain-language (EN/PL) answers on exact telemetry, Post-Checkpoint Insights & 1-click Recommendation → Feature Request',
      'Team RBAC',
      'Hands-on onboarding, proactive pipeline health alerts & live engineering chat support (opt-in)',
    ],
    price: '$149',
    pricePeriod: '/ month',
    priceNote: 'Flat team fee · never per-seat',
    compareName: 'Team',
    comparePrice: '($149)',
    ctas: [
      {
        label: 'Get started',
        href: `${PANEL_REGISTER_URL}?plan=team`,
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
    id: 'agency',
    name: 'Agency / Scale',
    description:
      'For software houses and agencies delivering across multiple client codebases in parallel.',
    points: [
      'Everything in Team, plus:',
      'Unlimited projects · Unlimited users · Up to 12 parallel agents',
      'Multi-client / organization isolation & client spectator / PO roles',
      'Per-client agent pools & tailored constitutions across heterogeneous stacks (Laravel, Next.js, Python, Go)',
      'Automatic Epic splitting for complex multi-module requests',
      'Cross-project & per-client cost telemetry for margin control',
      'Dedicated Factory Engineer & rollout partner (priority onboarding & opt-in troubleshooting)',
      'Live engineering chat support',
    ],
    price: '$399',
    pricePeriod: '/ month',
    priceNote: 'Flat team fee · never per-seat',
    compareName: 'Agency / Scale',
    comparePrice: '($399)',
    ctas: [
      {
        label: 'Get started',
        href: `${PANEL_REGISTER_URL}?plan=agency`,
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
    id: 'enterprise',
    name: 'Enterprise / Self-Hosted',
    description:
      'For organizations requiring on-premise infrastructure, strict compliance, and custom governance.',
    points: [
      'Everything in Agency / Scale, plus:',
      'Unlimited parallel agents',
      'Self-hosted / On-premise / VPC deployment on your own servers',
      'Per-project CLI-first execution with your own CLI tools & VPC/internal LLM providers + API fallback',
      'Gross vs. net cost telemetry across CLI & API providers with full on-prem data ownership',
      'SSO / SAML, bespoke org-wide compliance/security constitutions & dedicated SLA',
      'Full hands-on support for company-wide automations — multi-repo rollout, custom workflows & team onboarding',
      'Live engineering chat support',
    ],
    price: 'from $999',
    pricePeriod: '/ month',
    priceNote: 'Custom contract · flat team fee',
    compareName: 'Enterprise',
    comparePrice: '(Custom)',
    ctas: [
      {
        label: 'Contact sales',
        contactTopic: 'enterprise',
        variant: 'primary',
      },
    ],
  },
];

export const PRICING_INCLUDED = 'Yes';
export const PRICING_NOT_INCLUDED = '—';

export interface PricingComparisonRow {
  readonly id: string;
  readonly label: string;
  readonly values: Record<PricingPlanId, string>;
}

export interface PricingComparisonGroup {
  readonly id: string;
  readonly title: string;
  readonly rows: readonly PricingComparisonRow[];
}

export const PRICING_COMPARISON_GROUPS: readonly PricingComparisonGroup[] = [
  {
    id: 'scale-limits',
    title: 'Scale & Limits',
    rows: [
      {
        id: 'flat-fee',
        label: 'Flat team fee (never per-seat)',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'projects',
        label: 'Projects (repositories)',
        values: {
          starter: '1',
          team: 'Up to 10',
          agency: 'Unlimited',
          enterprise: 'Unlimited',
        },
      },
      {
        id: 'users',
        label: 'Team members / users',
        values: {
          starter: 'Up to 2',
          team: 'Up to 10',
          agency: 'Unlimited',
          enterprise: 'Unlimited',
        },
      },
      {
        id: 'parallel-agents',
        label: 'Parallel agents (git worktree)',
        values: {
          starter: 'Up to 2',
          team: 'Up to 5',
          agency: 'Up to 12',
          enterprise: 'Unlimited',
        },
      },
    ],
  },
  {
    id: 'pipeline',
    title: 'Autonomous Spec-to-PR Pipeline',
    rows: [
      {
        id: 'four-role-pipeline',
        label: '4-role pipeline (Architect → Designer → Dev → Reviewer)',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'spec-artifacts',
        label: 'Spec artifacts (spec.md, ui-spec.md, plan.md, tasks.md)',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'isolated-worktrees',
        label: 'Isolated git worktree + lossless Git conflict resolution',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'ai-intake',
        label: 'AI Intake Sidebar, screenshots & awaiting_user_input Q&A',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'live-agent-stream',
        label: 'Live Agent Stream & in-flight task chat steering',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'epic-splitting',
        label: 'Automatic Epic splitting (multi-module decomposition)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
    ],
  },
  {
    id: 'agents-constitutions',
    title: 'Well-Tailored Agents & Factory Constitutions',
    rows: [
      {
        id: 'factory-constitutions',
        label: 'Battle-tested Factory Constitutions (4 roles + .specify/memory/constitution.md)',
        values: {
          starter: 'Built-in',
          team: 'Customizable',
          agency: 'Per-client',
          enterprise: 'Org-wide',
        },
      },
      {
        id: 'well-tailored-agents',
        label: 'Well-tailored Agents (editable constitutions, complexity bands 1–10, overrides)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'client-agent-pools',
        label: 'Per-client agent pools & stack-specific standards',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'org-constitutions',
        label: 'Bespoke org-wide compliance/security constitutions & tailoring',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_NOT_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
    ],
  },
  {
    id: 'verification',
    title: 'Verification & Preview Environments',
    rows: [
      {
        id: 'cross-model-review',
        label: 'Independent Cross-Model Code Review + self-healing fix loops',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'test-gate',
        label: 'Deterministic Code Test Gate (typecheck & tests before LLM review, short-circuit on FAIL)',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'branch-previews',
        label: 'Per-branch password-gated previews (*.asyncode.dev)',
        values: {
          starter: 'Basic',
          team: 'Multi-DB',
          agency: 'Multi-DB',
          enterprise: 'Own VPC / On-prem',
        },
      },
      {
        id: 'visual-ui-audit',
        label: 'Automated Visual UI Audit (live rendered app + fix loops)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
    ],
  },
  {
    id: 'routing-cost',
    title: 'Multi-LLM Routing & Cost Optimization',
    rows: [
      {
        id: 'ai-billing',
        label: 'BYOK commercial API keys (0% markup) / Managed Credits',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'kv-cache',
        label: 'KV-Cache static prefix optimization & 2-iteration loop cap',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'cost-cap',
        label: 'Configurable per-FR cost cap & zero charge for infra errors',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'tiered-speckit',
        label: 'Tiered SpecKit (Fast-Track / Spec Lite / Full) + warm-batching',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'complexity-router',
        label: '10-level Multi-LLM complexity router (minModel–maxModel)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'code-graph',
        label: 'Code Graph & blast-radius awareness',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'cli-first',
        label: 'Per-project CLI-first execution + API fallback (own licenses)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_NOT_INCLUDED,
          enterprise: 'Self-Hosted',
        },
      },
    ],
  },
  {
    id: 'telemetry',
    title: 'Telemetry & Full Optimization (AI FinOps)',
    rows: [
      {
        id: 'step-ledger',
        label: 'Per-step token, USD cost & KV-Cache hit-rate ledger',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'agent-telemetry',
        label: 'Full Agent Telemetry (role, stage, model, P95, review loops)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'time-points',
        label: 'Config Checkpoints (Time Points) — Before vs. After diff',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'ai-telemetry-analyst',
        label: 'AI Telemetry Analyst (natural-language EN/PL, read-only tools, Post-Checkpoint Insights)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'client-cost-reporting',
        label: 'Cross-project & per-client margin / cost reporting',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'gross-net-cost',
        label: 'Gross vs. net cost tracking (CLI + API) & on-prem logs',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_NOT_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
    ],
  },
  {
    id: 'governance',
    title: 'Governance, Security & Support',
    rows: [
      {
        id: 'encrypted-secrets',
        label: 'Encrypted secrets at rest (API keys & Git tokens)',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'bilingual-ui',
        label: 'Bilingual UI (EN / PL)',
        values: {
          starter: PRICING_INCLUDED,
          team: PRICING_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'rbac',
        label: 'RBAC',
        values: {
          starter: 'Basic',
          team: 'Team RBAC',
          agency: 'Multi-client + Spectator / PO',
          enterprise: 'Full RBAC + SSO / SAML',
        },
      },
      {
        id: 'client-isolation',
        label: 'Strict multi-client / organization isolation',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'self-hosting',
        label: 'Self-hosted / On-premise / VPC deployment',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_NOT_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'dedicated-sla',
        label: 'Dedicated SLA',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_NOT_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'company-wide-automations',
        label: 'Full support for company-wide automations (multi-repo rollout, custom workflows & onboarding)',
        values: {
          starter: PRICING_NOT_INCLUDED,
          team: PRICING_NOT_INCLUDED,
          agency: PRICING_NOT_INCLUDED,
          enterprise: PRICING_INCLUDED,
        },
      },
      {
        id: 'support',
        label: 'Support & Onboarding',
        values: {
          starter: 'Onboarding + live engineering chat',
          team: 'Onboarding + live engineering chat + proactive health alerts',
          agency: 'Priority onboarding + Dedicated Factory Engineer & rollout partner',
          enterprise: 'Priority onboarding + Dedicated Factory Engineer & rollout partner',
        },
      },
    ],
  },
];

export const PRICING_ALL_PLANS_INCLUDE: readonly string[] = [
  'Encrypted secrets at rest',
  'Configurable per-FR cost cap',
  'Zero charges for failed infrastructure runs',
  'Hands-on onboarding & live engineering chat support (opt-in, zero uninvited code access)',
];

export interface PricingTokenSpendRange {
  readonly amount: string;
  readonly label: string;
}

export const PRICING_TYPICAL_TOKEN_SPEND: readonly PricingTokenSpendRange[] = [
  {
    amount: '~$0.35–$2',
    label: 'Fast-Track / Lite fix',
  },
  {
    amount: '~$3.50–$5.50',
    label: 'Full feature with spec, tests & Cross-Model Review',
  },
];

export const PRICING_TOKEN_SPEND_ROI = '~20 shipped PRs/month ≈ $45–$75 in raw API tokens';

export interface CompanyAutomationPillar {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
}

export const COMPANY_AUTOMATION_PILLARS: readonly CompanyAutomationPillar[] = [
  {
    id: 'multi-repo-rollout',
    index: '01',
    title: 'Multi-Repo & Org-Wide Rollout',
    description:
      'From your first pilot repo to standardized autonomous delivery across every engineering squad, service, and legacy stack.',
  },
  {
    id: 'custom-workflows',
    index: '02',
    title: 'Custom Constitutions & Integrations',
    description:
      'Tailored Factory Constitutions, CI/CD & issue-tracker workflows, VPC/self-hosted deployment, and multi-LLM cost guardrails.',
  },
  {
    id: 'team-enablement',
    index: '03',
    title: 'Dedicated Engineering Partner',
    description:
      'Hands-on onboarding for CTOs, tech leads, and Product Owners—plus ongoing support as you scale automations company-wide.',
  },
];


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
              design, deploy, and scale autonomous delivery across your entire organization—so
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
