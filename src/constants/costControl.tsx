import type { ReactNode } from 'react';
import { HOW_ROLES, type HowRole } from './howItWorks';

export type ComplexityTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const COMPLEXITY_TIER_MIN: ComplexityTier = 1;
export const COMPLEXITY_TIER_MAX: ComplexityTier = 10;
export const COMPLEXITY_TIER_DEFAULT: ComplexityTier = 5;

export const COMPLEXITY_TIERS: readonly ComplexityTier[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export type SpecTrackId = 'fast-track' | 'lite' | 'full-spec';
export type SpecTrackLabel = 'Fast-Track' | 'Spec Lite' | 'Full Spec';
export type SpecTrackFileScope = '1–4 files' | '2–8 files' | '9+ files';

export interface SpecTrack {
  readonly id: SpecTrackId;
  readonly label: SpecTrackLabel;
  readonly tierRange: readonly [ComplexityTier, ComplexityTier];
  readonly fileScope: SpecTrackFileScope;
  readonly scopeExamples: string;
  readonly artifacts: readonly string[];
  readonly summary: string;
}

export const SPEC_TRACKS: readonly SpecTrack[] = [
  {
    id: 'fast-track',
    label: 'Fast-Track',
    tierRange: [1, 4],
    fileScope: '1–4 files',
    scopeExamples: 'Constants, copy and feature flags; simple bugfixes.',
    artifacts: ['spec.md', 'plan.md', 'tasks.md'],
    summary: 'concise spec & plan · single T001 · no ui-spec unless a Designer is pinned',
  },
  {
    id: 'lite',
    label: 'Spec Lite',
    tierRange: [5, 8],
    fileScope: '2–8 files',
    scopeExamples: 'Targeted logic bugfixes; smaller API or UI extensions.',
    artifacts: ['spec.md', 'tasks.md'],
    summary: 'delta-spec · 1–3 sequential subtasks in one worktree',
  },
  {
    id: 'full-spec',
    label: 'Full Spec',
    tierRange: [9, 10],
    fileScope: '9+ files',
    scopeExamples: 'New modules, DB migrations, RBAC, multi-module refactors and Epics.',
    artifacts: ['spec.md', 'plan.md', 'tasks.md', 'ui-spec.md'],
    summary: 'Plan Gate · Epic split for multi-module scope',
  },
];

export type CostRole = 'Intake' | HowRole;

export const COST_ROLES: readonly CostRole[] = ['Intake', ...HOW_ROLES];

export type ModelClass = 'Lightweight' | 'Mid-tier' | 'Flagship' | 'Skipped';

export interface RoleRoute {
  readonly role: CostRole;
  readonly modelClass: ModelClass;
  readonly note?: string;
}

export const KV_CACHE_MIN_PCT = 78;
export const KV_CACHE_MAX_PCT = 94;
export const CACHED_INPUT_PRICE_RATIO = 0.1;

export interface TierProfile {
  readonly tier: ComplexityTier;
  readonly track: SpecTrack;
  readonly routes: readonly RoleRoute[];
  readonly kvCachePct: number;
  readonly inputSavingsPct: number;
  readonly decisionCues: readonly string[];
}

type RoleRoutingRule = readonly [
  maxTierInclusive: ComplexityTier,
  modelClass: ModelClass,
  note?: string,
];

const ROLE_ROUTING_TABLE: Readonly<Record<CostRole, readonly RoleRoutingRule[]>> = {
  Intake: [[10, 'Lightweight']],
  Architect: [
    [3, 'Skipped'],
    [6, 'Mid-tier'],
    [10, 'Flagship'],
  ],
  Designer: [
    [3, 'Skipped'],
    [6, 'Mid-tier', 'UI scope only'],
    [8, 'Mid-tier'],
    [10, 'Flagship'],
  ],
  Developer: [
    [3, 'Lightweight'],
    [8, 'Mid-tier'],
    [10, 'Flagship'],
  ],
  Reviewer: [
    [3, 'Mid-tier'],
    [10, 'Flagship'],
  ],
};

const DECISION_CUES_BY_TRACK: Readonly<Record<SpecTrackId, string>> = {
  'fast-track': 'Ship fast: low risk, minimal spec overhead.',
  lite: 'Balanced: a compact spec prevents rework at moderate cost.',
  'full-spec': 'Invest in the spec: rework costs more than tokens.',
};

const EPIC_SPLIT_DECISION_CUE = 'Epic split evaluated for multi-module scope.';

export function clampTier(value: number): ComplexityTier {
  if (Number.isNaN(value)) {
    return COMPLEXITY_TIER_DEFAULT;
  }

  const rounded = Math.round(value);
  const clamped = Math.min(COMPLEXITY_TIER_MAX, Math.max(COMPLEXITY_TIER_MIN, rounded));
  return clamped as ComplexityTier;
}

export function resolveSpecTrack(tier: ComplexityTier): SpecTrack {
  const normalized = clampTier(tier);
  return (
    SPEC_TRACKS.find(
      (track) => normalized >= track.tierRange[0] && normalized <= track.tierRange[1],
    ) ?? SPEC_TRACKS[1]
  );
}

export function resolveRoleRoutes(tier: ComplexityTier): readonly RoleRoute[] {
  const normalized = clampTier(tier);

  return COST_ROLES.map((role) => {
    const rules = ROLE_ROUTING_TABLE[role];
    const matched = rules.find(([maxTier]) => normalized <= maxTier) ?? rules[rules.length - 1];
    const [, modelClass, note] = matched;
    return note ? { role, modelClass, note } : { role, modelClass };
  });
}

export function resolveKvCachePct(tier: ComplexityTier): number {
  const normalized = clampTier(tier);
  const ratio =
    (normalized - COMPLEXITY_TIER_MIN) / (COMPLEXITY_TIER_MAX - COMPLEXITY_TIER_MIN);
  return KV_CACHE_MIN_PCT + Math.round(ratio * (KV_CACHE_MAX_PCT - KV_CACHE_MIN_PCT));
}

export function resolveInputSavingsPct(kvPct: number): number {
  return Math.round(kvPct * (1 - CACHED_INPUT_PRICE_RATIO));
}

export function resolveTierProfile(tier: ComplexityTier): TierProfile {
  const normalized = clampTier(tier);
  const track = resolveSpecTrack(normalized);
  const routes = resolveRoleRoutes(normalized);
  const kvCachePct = resolveKvCachePct(normalized);
  const inputSavingsPct = resolveInputSavingsPct(kvCachePct);
  const decisionCues =
    normalized >= 9
      ? [DECISION_CUES_BY_TRACK[track.id], EPIC_SPLIT_DECISION_CUE]
      : [DECISION_CUES_BY_TRACK[track.id]];

  return {
    tier: normalized,
    track,
    routes,
    kvCachePct,
    inputSavingsPct,
    decisionCues,
  };
}

export interface IntakeStep {
  readonly title: string;
  readonly description: string;
}

export const INTAKE_STEPS: readonly IntakeStep[] = [
  {
    title: 'Clarify requirements',
    description: 'Turns a plain-language request into explicit scope and acceptance criteria.',
  },
  {
    title: 'Detect gaps',
    description: 'Flags missing details and contradictions in the ticket.',
  },
  {
    title: 'Ask key questions',
    description: 'Asks them before the pipeline starts, not mid-implementation.',
  },
];

export interface IntakeExchange {
  readonly assistantLabel: string;
  readonly assistantMessage: string;
  readonly userLabel: string;
  readonly userMessage: string;
}

export const INTAKE_EXCHANGE: IntakeExchange = {
  assistantLabel: 'Intake',
  assistantMessage:
    'Should the CSV export include only the filtered invoices, or the full list?',
  userLabel: 'You',
  userMessage: 'Only the filtered view, with the same column order as the table.',
};

export interface CostControlMechanism {
  readonly label: string;
  readonly title: string;
  readonly description: ReactNode;
}

export const COST_CONTROL_MECHANISMS: readonly CostControlMechanism[] = [
  {
    label: 'NO VENDOR LOCK-IN',
    title: 'Best-of-Breed Multi-LLM Routing',
    description: (
      <>
        Combine Anthropic Claude, OpenAI GPT / o-series, and Google Gemini in one workflow. Pair one
        family for implementation with a different family for independent Code Review, and configure{' '}
        <code>minModel</code>–<code>maxModel</code> guardrails per project or ticket.
      </>
    ),
  },
  {
    label: '10-LEVEL COMPLEXITY SCALE',
    title: 'Pay for Intelligence Only When Needed',
    description:
      'Every ticket and subtask is scored on a 1–10 complexity scale. Tiers 1–4 run Fast-Track, 5–8 Spec Lite, 9–10 Full Spec. Lightweight models handle Q&A, triage, sanity checks, and straightforward edits; flagship models activate only when architectural difficulty justifies the cost.',
  },
  {
    label: 'TIERED ESCALATION & LOOP CAPS',
    title: 'Zero Runaway Token Burn',
    description: (
      <>
        First-pass review fixes run on a fast, low-cost model; only unresolved issues escalate to a
        top-tier model. After two failed fix loops, the task pauses cleanly for human guidance (
        <code>awaiting_user_input</code>) instead of burning tokens endlessly.
      </>
    ),
  },
  {
    label: 'KV-CACHE + CLI-FIRST HYBRID',
    title: 'Maximum Input Efficiency',
    description: (
      <>
        Cacheable static repository prefixes maximize prompt KV-cache reuse across multi-step runs,
        while optional per-project local CLI providers (<code>cli:openai</code>,{' '}
        <code>cli:anthropic</code>) run first before seamlessly falling back to HTTP APIs—with exact
        gross &amp; net cost visibility on every PR.
      </>
    ),
  },
  {
    label: 'DETERMINISTIC TEST GATE',
    title: 'Zero Reviewer Tokens on Broken Builds',
    description: (
      <>
        Before any LLM review, <code>typecheck</code> and your stack&apos;s test suites run in an
        isolated worktree. A <code>FAIL</code> short-circuits straight back to the Developer, while a{' '}
        <code>PASS</code> hands its proof to the cross-model Reviewer.
      </>
    ),
  },
];

export interface ModeSelectionRule {
  readonly title: string;
  readonly description: string;
}

export const MODE_SELECTION_RULES: readonly ModeSelectionRule[] = [
  {
    title: 'Auto classifier',
    description: 'A fast LLM classifier picks the mode from the scope of changes.',
  },
  {
    title: 'Step 0 Escape Hatch',
    description: 'The Architect can escalate a ticket to a heavier mode before coding starts.',
  },
  {
    title: 'Manual override',
    description: 'Force a mode per ticket whenever you want direct control.',
  },
];

export const CODE_GRAPH_POINTS: readonly string[] = [
  'Architecture map read before coding so agents respect module boundaries up front.',
  'Reuse of canonical modules (DRY) instead of duplicating helpers or business logic.',
  'A wide blast radius routes the ticket to Full Spec and triggers a deeper audit.',
];
