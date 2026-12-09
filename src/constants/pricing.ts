import type { ContactTopic } from '../lib/contactForm';
import { PANEL_REGISTER_FREE_URL, PANEL_REGISTER_URL } from './navigation';

export type PricingSelfServePlanId = 'free' | 'starter' | 'team' | 'agency';
export type PricingPlanId = PricingSelfServePlanId | 'enterprise';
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

const PRICING_FLAT_FEE_NOTE = 'Flat team fee · never per-seat';

const PRICING_PAID_CTAS = (plan: 'starter' | 'team' | 'agency'): readonly PricingCta[] => [
  { label: 'Get started', href: `${PANEL_REGISTER_URL}?plan=${plan}`, variant: 'primary' },
  { label: 'Book a live demo', href: '#contact', variant: 'secondary' },
];

export const PRICING_SELF_SERVE_PLANS: readonly PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description:
      'Ship your first feature request end to end on your own repository. No credit card, no trial clock.',
    points: [
      '1 project · 1 user · 1 agent · Up to 10 Feature Requests / month',
      'One-time $5 Starter Credits after GitHub verification ($3 per-FR cap), then BYOK (0% markup) or Managed AI',
      '4-role SpecKit pipeline in isolated git worktrees',
      'Deterministic Code Test Gate + Cross-Model Code Review',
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
      'For solo builders and a first production workload. Unlimited feature requests with tiered SpecKit and smart model routing.',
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
    priceNote: PRICING_FLAT_FEE_NOTE,
    compareName: 'Starter',
    comparePrice: '($29)',
    ctas: PRICING_PAID_CTAS('starter'),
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
    priceNote: PRICING_FLAT_FEE_NOTE,
    compareName: 'Team',
    comparePrice: '($149)',
    ctas: PRICING_PAID_CTAS('team'),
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
      'Per-client agent pools & constitutions across heterogeneous stacks (Laravel, Next.js, Python, Go)',
      'Automatic Epic splitting for complex multi-module requests',
      'Cross-project & per-client cost telemetry for margin control',
      'Priority onboarding & dedicated support',
    ],
    price: '$399',
    pricePeriod: '/ month',
    priceNote: PRICING_FLAT_FEE_NOTE,
    compareName: 'Agency / Scale',
    comparePrice: '($399)',
    ctas: PRICING_PAID_CTAS('agency'),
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
    'Bespoke compliance constitutions',
    'Dedicated SLA',
  ],
  price: 'From $999+',
  pricePeriod: '/ Custom',
  priceNote: 'Custom contract · flat team fee',
  compareName: 'Enterprise',
  comparePrice: '(Custom)',
  ctas: [{ label: 'Contact sales', contactTopic: 'enterprise', variant: 'primary' }],
};

export const PRICING_PLANS: readonly PricingPlan[] = [
  ...PRICING_SELF_SERVE_PLANS,
  PRICING_ENTERPRISE_PLAN,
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

const YES = PRICING_INCLUDED;
const NO = PRICING_NOT_INCLUDED;

function row(
  id: string,
  label: string,
  free: string,
  starter: string,
  team: string,
  agency: string,
  enterprise: string,
): PricingComparisonRow {
  return { id, label, values: { free, starter, team, agency, enterprise } };
}

const allPlans = (id: string, label: string) => row(id, label, YES, YES, YES, YES, YES);

export const PRICING_COMPARISON_GROUPS: readonly PricingComparisonGroup[] = [
  {
    id: 'scale-limits',
    title: 'Scale & Limits',
    rows: [
      allPlans('flat-fee', 'Flat team fee (never per-seat)'),
      row('monthly-feature-requests', 'Monthly Feature Requests', 'Up to 10 / mo', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'),
      row('projects', 'Projects (repositories)', '1', 'Up to 3', 'Up to 10', 'Unlimited', 'Unlimited'),
      row('users', 'Team members / users', '1', 'Up to 3', 'Up to 10', 'Unlimited', 'Unlimited'),
      row('parallel-agents', 'Parallel agents (git worktree)', '1', 'Up to 2', 'Up to 5', 'Up to 12', 'Unlimited'),
    ],
  },
  {
    id: 'pipeline',
    title: 'Autonomous Spec-to-PR Pipeline',
    rows: [
      allPlans('four-role-pipeline', '4-role pipeline (Architect → Designer → Dev → Reviewer)'),
      allPlans('spec-artifacts', 'Spec artifacts (spec.md, ui-spec.md, plan.md, tasks.md)'),
      allPlans('isolated-worktrees', 'Isolated git worktree + lossless Git conflict resolution'),
      allPlans('ai-intake', 'AI Intake Sidebar, screenshots & awaiting_user_input Q&A'),
      row('live-agent-stream', 'Live Agent Stream & in-flight task chat steering', NO, YES, YES, YES, YES),
      row('epic-splitting', 'Automatic Epic splitting (multi-module decomposition)', NO, NO, NO, YES, YES),
    ],
  },
  {
    id: 'agents-constitutions',
    title: 'Well-Tailored Agents & Factory Constitutions',
    rows: [
      row('factory-constitutions', 'Battle-tested Factory Constitutions (4 roles + .specify/memory/constitution.md)', 'Built-in', 'Built-in', 'Customizable', 'Per-client', 'Org-wide'),
      row('well-tailored-agents', 'Well-tailored Agents (editable constitutions, complexity bands 1–10, overrides)', NO, NO, YES, YES, YES),
      row('client-agent-pools', 'Per-client agent pools & stack-specific standards', NO, NO, NO, YES, YES),
      row('org-constitutions', 'Bespoke org-wide compliance/security constitutions & tailoring', NO, NO, NO, NO, YES),
    ],
  },
  {
    id: 'verification',
    title: 'Verification & Preview Environments',
    rows: [
      allPlans('cross-model-review', 'Independent Cross-Model Code Review + self-healing fix loops'),
      allPlans('test-gate', 'Deterministic Code Test Gate (typecheck & tests before LLM review, short-circuit on FAIL)'),
      row('branch-previews', 'Per-branch password-gated previews (*.asyncode.dev)', NO, 'Basic', 'Multi-DB', 'Multi-DB', 'Own VPC / On-prem'),
      row('visual-ui-audit', 'Automated Visual UI Audit (live rendered app + fix loops)', NO, NO, YES, YES, YES),
    ],
  },
  {
    id: 'routing-cost',
    title: 'Multi-LLM Routing & Cost Optimization',
    rows: [
      row('starter-credits', 'One-time $5 Starter Credits (GitHub verified)', YES, YES, YES, YES, NO),
      allPlans('ai-billing', 'BYOK commercial API keys (0% markup) / Managed Credits'),
      allPlans('kv-cache', 'KV-Cache static prefix optimization & 2-iteration loop cap'),
      allPlans('cost-cap', 'Configurable per-FR cost cap & zero charge for infra errors'),
      row('tiered-speckit', 'Tiered SpecKit (Fast-Track / Spec Lite / Full) + warm-batching', NO, YES, YES, YES, YES),
      row('complexity-router', '10-level Multi-LLM complexity router (minModel–maxModel)', NO, YES, YES, YES, YES),
      row('code-graph', 'Code Graph & blast-radius awareness', NO, NO, YES, YES, YES),
      row('cli-first', 'Per-project CLI-first execution + API fallback (own licenses)', NO, NO, NO, NO, 'Self-Hosted'),
    ],
  },
  {
    id: 'telemetry',
    title: 'Telemetry & Full Optimization (AI FinOps)',
    rows: [
      allPlans('step-ledger', 'Per-step token, USD cost & KV-Cache hit-rate ledger'),
      row('agent-telemetry', 'Full Agent Telemetry (role, stage, model, P95, review loops)', NO, NO, YES, YES, YES),
      row('time-points', 'Config Checkpoints (Time Points) — Before vs. After diff', NO, NO, YES, YES, YES),
      row('ai-telemetry-analyst', 'AI Telemetry Analyst (natural-language EN/PL, read-only tools, Post-Checkpoint Insights)', NO, NO, YES, YES, YES),
      row('client-cost-reporting', 'Cross-project & per-client margin / cost reporting', NO, NO, NO, YES, YES),
      row('gross-net-cost', 'Gross vs. net cost tracking (CLI + API) & on-prem logs', NO, NO, NO, NO, YES),
    ],
  },
  {
    id: 'ide-ecosystem',
    title: 'IDE Integration & Developer Ecosystem',
    rows: [
      allPlans('vscode-extension', 'VS Code Extension'),
      row('code-wiki', 'Code Wiki & Codebase Q&A (Web + VS Code)', NO, NO, YES, YES, YES),
      allPlans('mcp-server', 'MCP Server (@sfaas/mcp-server)'),
    ],
  },
  {
    id: 'governance',
    title: 'Governance, Security & Support',
    rows: [
      allPlans('encrypted-secrets', 'Encrypted secrets at rest (API keys & Git tokens)'),
      allPlans('bilingual-ui', 'Bilingual UI (EN / PL)'),
      row('rbac', 'RBAC', 'Basic', 'Basic', 'Team RBAC', 'Multi-client + Spectator / PO', 'Full RBAC + SSO / SAML'),
      row('client-isolation', 'Strict multi-client / organization isolation', NO, NO, NO, YES, YES),
      row('self-hosting', 'Self-hosted / On-premise / VPC deployment', NO, NO, NO, NO, YES),
      row('dedicated-sla', 'Dedicated SLA', NO, NO, NO, NO, YES),
      row('company-wide-automations', 'Full support for company-wide automations (multi-repo rollout, custom workflows & onboarding)', NO, NO, NO, NO, YES),
      row('support', 'Support & Onboarding', 'Live engineering chat', 'Onboarding + live engineering chat', 'Onboarding + live engineering chat + proactive health alerts', 'Priority onboarding + dedicated support', 'Priority onboarding + Dedicated Factory Engineer & rollout partner'),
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
