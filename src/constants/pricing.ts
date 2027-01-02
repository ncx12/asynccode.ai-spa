import { PANEL_REGISTER_FREE_URL, PANEL_REGISTER_URL } from './navigation';
import type { ContactTopic } from '../lib/contactForm';

export type PricingPlanId = 'free' | 'starter' | 'team' | 'agency' | 'enterprise';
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
      '0% markup - you pay your AI provider directly',
      'Keep your own Compliance / ZDR agreements and Tier 4/5 limits',
    ],
  },
  {
    id: 'managed-ai',
    label: 'Managed AI',
    barLines: [
      'Platform keys for Claude + OpenAI + Gemini - ready in 60 s, zero key setup',
      'One invoice for plan and AI usage',
      'Prepaid Credits via Stripe · Optional Auto-Topup',
      'Top-up packs: $50 / $100 / $250 · Funds never expire',
      'Hard pause at $0 balance - no surprise bills',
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

const FLAT_FEE_NOTE = 'Flat fee per organization · never per-seat';

const DEMO_CTA: PricingCta = {
  label: 'Book a live demo',
  href: '#contact',
  variant: 'secondary',
};

function getStartedCta(plan: 'starter' | 'team' | 'agency'): PricingCta {
  return { label: 'Get started', href: `${PANEL_REGISTER_URL}?plan=${plan}`, variant: 'primary' };
}

export const PRICING_SELF_SERVE_PLANS: readonly PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description:
      'Ship your first feature requests on your own repository - no credit card required.',
    points: [
      '1 project · 1 user · 1 agent · Up to 10 Feature Requests / month',
      'One-time $5 Starter Credits after GitHub verification ($3 per-FR cap), then BYOK (0% markup) or Managed AI',
      '4-role SpecKit in isolated git worktrees + Deterministic Test Gate + Cross-Model Review',
      'VS Code Extension & MCP Server',
      'Per-FR cost breakdown',
    ],
    price: '$0',
    pricePeriod: '/ month',
    priceNote: 'No credit card required',
    compareName: 'Free',
    comparePrice: '($0)',
    ctas: [{ label: 'Start free', href: PANEL_REGISTER_FREE_URL, variant: 'primary' }],
  },
  {
    id: 'starter',
    name: 'Starter',
    description:
      'For solo builders and a first production project: the full async pipeline with tiered routing.',
    points: [
      'Everything in Free, plus:',
      'Up to 3 projects · Up to 3 users · Up to 2 parallel agents',
      'Unlimited Feature Requests / month',
      'Tiered SpecKit (Fast-Track / Lite / Full) & 10-level Multi-LLM router',
      'Battle-tested Factory Constitutions (SOLID, DRY, zero placeholders)',
      'Per-branch live preview URLs (*.asyncode.dev)',
      'Live Agent Stream & per-step token, USD & KV-Cache telemetry',
    ],
    price: '$29',
    pricePeriod: '/ month',
    priceNote: FLAT_FEE_NOTE,
    compareName: 'Starter',
    comparePrice: '($29)',
    ctas: [getStartedCta('starter'), DEMO_CTA],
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
      'Editable role constitutions (complexity bands 1–10, per-role & per-ticket overrides)',
      'Visual UI Audit & ephemeral multi-DB previews (PostgreSQL, MySQL, SQLite, MongoDB)',
      'Code Graph + Blast-Radius + Code Wiki / Codebase Q&A (Web + VS Code)',
      'Full Telemetry + Time Points + AI Telemetry Analyst',
      'Team RBAC & live engineering chat support',
    ],
    price: '$149',
    pricePeriod: '/ month',
    priceNote: FLAT_FEE_NOTE,
    compareName: 'Team',
    comparePrice: '($149)',
    ctas: [getStartedCta('team'), DEMO_CTA],
  },
  {
    id: 'agency',
    name: 'Agency / Scale',
    description:
      'For software houses and agencies delivering across multiple client codebases in parallel.',
    points: [
      'Everything in Team, plus:',
      'Unlimited projects · Unlimited users · Up to 12 parallel agents',
      'Multi-client isolation & client PO / spectator roles',
      'Per-client agent pools & constitutions across heterogeneous stacks',
      'Automatic Epic splitting for complex multi-module requests',
      'Cross-project & per-client cost telemetry for margin control',
      'Priority onboarding & dedicated support',
    ],
    price: '$399',
    pricePeriod: '/ month',
    priceNote: FLAT_FEE_NOTE,
    compareName: 'Agency / Scale',
    comparePrice: '($399)',
    ctas: [getStartedCta('agency'), DEMO_CTA],
  },
];

export const PRICING_ENTERPRISE_PLAN: PricingPlan = {
  id: 'enterprise',
  name: 'Enterprise / Self-Hosted',
  description:
    'For organizations requiring on-premise infrastructure, strict compliance, and custom governance.',
  points: [
    'Unlimited parallel agents',
    'Self-hosted / On-premise / VPC deployment',
    'CLI-first execution + API fallback',
    'Gross vs. net cost telemetry',
    'SSO / SAML',
    'Compliance constitutions',
    'Dedicated SLA',
  ],
  price: 'From $999+',
  pricePeriod: '/ Custom',
  priceNote: 'Custom contract · flat fee per organization',
  compareName: 'Enterprise',
  comparePrice: '(Custom)',
  ctas: [{ label: 'Contact sales', contactTopic: 'enterprise', variant: 'primary' }],
};

export const PRICING_PLANS: readonly PricingPlan[] = [
  ...PRICING_SELF_SERVE_PLANS,
  PRICING_ENTERPRISE_PLAN,
];

export const PRICING_INCLUDED = 'Yes';
export const PRICING_NOT_INCLUDED = '-';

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

type PlanValues = readonly [string, string, string, string, string];

const YES = PRICING_INCLUDED;
const NO = PRICING_NOT_INCLUDED;
const ALL_YES: PlanValues = [YES, YES, YES, YES, YES];

/** Values order: Free, Starter, Team, Agency, Enterprise. */
function row(id: string, label: string, values: PlanValues): PricingComparisonRow {
  const [free, starter, team, agency, enterprise] = values;
  return { id, label, values: { free, starter, team, agency, enterprise } };
}

export const PRICING_COMPARISON_GROUPS: readonly PricingComparisonGroup[] = [
  {
    id: 'scale-limits',
    title: 'Scale & Limits',
    rows: [
      row('flat-fee', 'Flat fee per organization (never per-seat)', ALL_YES),
      row('monthly-fr', 'Monthly Feature Requests', ['Up to 10/mo', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited']),
      row('starter-credits', 'One-time $5 Starter Credits (GitHub verified)', [YES, NO, NO, NO, NO]),
      row('projects', 'Projects (repositories)', ['1', 'Up to 3', 'Up to 10', 'Unlimited', 'Unlimited']),
      row('users', 'Team members / users', ['1', 'Up to 3', 'Up to 10', 'Unlimited', 'Unlimited']),
      row('parallel-agents', 'Parallel agents (git worktree)', ['1', 'Up to 2', 'Up to 5', 'Up to 12', 'Unlimited']),
    ],
  },
  {
    id: 'pipeline',
    title: 'Autonomous Spec-to-PR Pipeline',
    rows: [
      row('four-role-pipeline', '4-role pipeline (Architect → Designer → Dev → Reviewer)', ALL_YES),
      row('spec-artifacts', 'Spec artifacts (spec.md, ui-spec.md, plan.md, tasks.md)', ALL_YES),
      row('isolated-worktrees', 'Isolated git worktree + lossless Git conflict resolution', ALL_YES),
      row('ai-intake', 'AI Intake Sidebar, screenshots & awaiting_user_input Q&A', ALL_YES),
      row('live-agent-stream', 'Live Agent Stream & in-flight task chat steering', [NO, YES, YES, YES, YES]),
      row('epic-splitting', 'Automatic Epic splitting (multi-module decomposition)', [NO, NO, NO, YES, YES]),
    ],
  },
  {
    id: 'agents-constitutions',
    title: 'Well-Tailored Agents & Factory Constitutions',
    rows: [
      row('factory-constitutions', 'Battle-tested Factory Constitutions (4 roles + .specify/memory/constitution.md)', [NO, 'Built-in', 'Customizable', 'Per-client', 'Org-wide']),
      row('well-tailored-agents', 'Well-tailored Agents (editable constitutions, complexity bands 1–10, overrides)', [NO, NO, YES, YES, YES]),
      row('client-agent-pools', 'Per-client agent pools & stack-specific standards', [NO, NO, NO, YES, YES]),
      row('org-constitutions', 'Bespoke org-wide compliance/security constitutions & tailoring', [NO, NO, NO, NO, YES]),
    ],
  },
  {
    id: 'verification',
    title: 'Verification & Preview Environments',
    rows: [
      row('cross-model-review', 'Independent Cross-Model Code Review + self-healing fix loops', ALL_YES),
      row('test-gate', 'Deterministic Code Test Gate (typecheck & tests before LLM review, short-circuit on FAIL)', ALL_YES),
      row('branch-previews', 'Per-branch password-gated previews (*.asyncode.dev)', [NO, 'Basic', 'Multi-DB', 'Multi-DB', 'Own VPC / On-prem']),
      row('visual-ui-audit', 'Automated Visual UI Audit (live rendered app + fix loops)', [NO, NO, YES, YES, YES]),
    ],
  },
  {
    id: 'routing-cost',
    title: 'Multi-LLM Routing & Cost Optimization',
    rows: [
      row('ai-billing', 'BYOK commercial API keys (0% markup) / Managed Credits', ALL_YES),
      row('kv-cache', 'KV-Cache static prefix optimization & 2-iteration loop cap', ALL_YES),
      row('cost-cap', 'Configurable per-FR cost cap & zero charge for infra errors', ALL_YES),
      row('tiered-speckit', 'Tiered SpecKit (Fast-Track / Spec Lite / Full) + warm-batching', [NO, YES, YES, YES, YES]),
      row('complexity-router', '10-level Multi-LLM complexity router (minModel–maxModel)', [NO, YES, YES, YES, YES]),
      row('code-graph', 'Code Graph & blast-radius awareness', [NO, NO, YES, YES, YES]),
      row('cli-first', 'Per-project CLI-first execution + API fallback (own licenses)', [NO, NO, NO, NO, 'Self-Hosted']),
    ],
  },
  {
    id: 'telemetry',
    title: 'Telemetry & Full Optimization (AI FinOps)',
    rows: [
      row('step-ledger', 'Per-step token, USD cost & KV-Cache hit-rate ledger', ALL_YES),
      row('agent-telemetry', 'Full Agent Telemetry (role, stage, model, P95, review loops)', [NO, NO, YES, YES, YES]),
      row('time-points', 'Config Checkpoints (Time Points) - Before vs. After diff', [NO, NO, YES, YES, YES]),
      row('ai-telemetry-analyst', 'AI Telemetry Analyst (natural-language EN/PL, read-only tools, Post-Checkpoint Insights)', [NO, NO, YES, YES, YES]),
      row('client-cost-reporting', 'Cross-project & per-client margin / cost reporting', [NO, NO, NO, YES, YES]),
      row('gross-net-cost', 'Gross vs. net cost tracking (CLI + API) & on-prem logs', [NO, NO, NO, NO, YES]),
    ],
  },
  {
    id: 'ide-ecosystem',
    title: 'IDE Integration & Developer Ecosystem',
    rows: [
      row('vscode-extension', 'VS Code Extension', ALL_YES),
      row('code-wiki', 'Code Wiki & Codebase Q&A (Web + VS Code)', [NO, NO, YES, YES, YES]),
      row('mcp-server', 'MCP Server (@sfaas/mcp-server)', ALL_YES),
    ],
  },
  {
    id: 'governance',
    title: 'Governance, Security & Support',
    rows: [
      row('encrypted-secrets', 'Encrypted secrets at rest (API keys & Git tokens)', ALL_YES),
      row('bilingual-ui', 'Bilingual UI (EN / PL)', ALL_YES),
      row('rbac', 'RBAC', [NO, 'Basic', 'Team RBAC', 'Multi-client + Spectator / PO', 'Full RBAC + SSO / SAML']),
      row('client-isolation', 'Strict multi-client / organization isolation', [NO, NO, NO, YES, YES]),
      row('self-hosting', 'Self-hosted / On-premise / VPC deployment', [NO, NO, NO, NO, YES]),
      row('dedicated-sla', 'Dedicated SLA', [NO, NO, NO, NO, YES]),
      row('company-wide-automations', 'Full support for company-wide automations (multi-repo rollout, custom workflows & onboarding)', [NO, NO, NO, NO, YES]),
      row('support', 'Support & Onboarding', [
        'Live engineering chat',
        'Onboarding + live engineering chat',
        'Onboarding + live engineering chat + proactive health alerts',
        'Priority onboarding + dedicated support',
        'Priority onboarding + Dedicated Factory Engineer & rollout partner',
      ]),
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
      'Hands-on onboarding for CTOs, tech leads, and Product Owners-plus ongoing support as you scale automations company-wide.',
  },
];

export interface DesignPartnerColumn {
  readonly id: 'benefits' | 'commitment';
  readonly index: string;
  readonly title: string;
  readonly items: readonly string[];
}

export interface DesignPartnerProgram {
  readonly eyebrow: string;
  readonly badge: string;
  readonly heading: string;
  readonly lead: string;
  readonly columns: readonly DesignPartnerColumn[];
  readonly ctaLabel: string;
  readonly note: string;
  readonly modalPreset: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly placeholder: string;
    readonly submitLabel: string;
    readonly pageContext: string;
    readonly messagePrefix: string;
  };
}

export const DESIGN_PARTNER_PROGRAM: DesignPartnerProgram = {
  eyebrow: 'EARLY DESIGN PARTNER PROGRAM',
  badge: '5 SPOTS OPEN · Q1 2027',
  heading: 'Ship with us hands-on. 3 months of Team ($0) + founder-led setup.',
  lead:
    'Building in Next.js, Node, Laravel, or Python on GitHub or GitLab? We are onboarding 5 engineering teams and agencies directly—we wire up your first repo, isolated *.asyncode.dev Docker previews, and Click-to-PR workflow together on a 15-minute call.',
  columns: [
    {
      id: 'benefits',
      index: '01 · WHAT YOU GET',
      title: 'Zero setup risk, full Team power',
      items: [
        '3 months of Team plan ($447 value) at $0 — unlimited seats',
        '$25 in Managed AI starter credits (or BYOK at 0% markup from day one)',
        '1-on-1 setup with the founder: first repo, live Docker sandbox & Click-to-PR',
        'Direct engineering channel & priority input on the product roadmap',
      ],
    },
    {
      id: 'commitment',
      index: '02 · WHAT WE ASK',
      title: 'Real usage & honest engineering feedback',
      items: [
        '1 active production or staging repository (GitHub, GitLab, or local)',
        'Run real backlog tickets through Asyncode during the 90-day pilot',
        '15-minute weekly check-in with our team to sharpen rough edges',
        'Permission for a short case study or logo once we save you real hours',
      ],
    },
  ],
  ctaLabel: 'Apply for a Design Partner spot',
  note: '5 teams max · 15-min setup call · Zero obligation after 90 days',
  modalPreset: {
    eyebrow: 'Design Partner Program',
    title: 'Apply for the Design Partner Program',
    description:
      '5 spots open for Q1 2027 · 3 months of Team ($0) + $25 AI credits + 1-on-1 founder setup. Tell us about your stack and we will reply within 24 hours.',
    placeholder:
      'Tech stack (e.g. Next.js, Laravel, Python), GitHub or GitLab, team size, and your company website or LinkedIn…',
    submitLabel: 'Submit application',
    pageContext: '/#design-partners',
    messagePrefix: '[Design Partner Program — Q1 2027]',
  },
};
