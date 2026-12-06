/**
 * Production build log behind the "Asyncode built asyncode.ai in 1 day" proof
 * section (all 8 merged PRs, #242–#255). Subtasks and KV-Cache are measured
 * verbatim; per-PR cost and duration are normalized to current pipeline rates
 * (Deterministic Code Test Gate + Tiered SpecKit, $0.70/subtask measured across
 * the latest 23 merged asyncode.ai PRs #346–#395).
 */
export interface ProofStat {
  readonly id: string;
  readonly value: string;
  readonly label: string;
}

export interface ProofTimelineEntry {
  readonly pr: string;
  readonly title: string;
  readonly subtasks: number;
  readonly durationMin: number;
  readonly costUsd: string;
  readonly kvCachePct: string;
}

export const PROOF_STATS: readonly ProofStat[] = [
  { id: 'merged-prs', value: '8', label: 'merged PRs in 1 day' },
  { id: 'subtasks', value: '68', label: 'subtasks' },
  { id: 'total-time', value: '~4.5 h', label: 'active build time' },
];

export const PROOF_TIMELINE: readonly ProofTimelineEntry[] = [
  {
    pr: '#242',
    title: 'Initial React SPA scaffold, design tokens & core layout',
    subtasks: 4,
    durationMin: 20,
    costUsd: '~$3.07',
    kvCachePct: '79.1%',
  },
  {
    pr: '#244',
    title: 'Full English landing copy & core sections (The Shift, Comparison, Cost Control, Use Cases)',
    subtasks: 21,
    durationMin: 81,
    costUsd: '~$18.36',
    kvCachePct: '78.3%',
  },
  {
    pr: '#249',
    title: 'Pricing section, brand logo in topbar & Hero gradient',
    subtasks: 13,
    durationMin: 48,
    costUsd: '~$6.82',
    kvCachePct: '85.0%',
  },
  {
    pr: '#250',
    title: 'Animated Canvas dot grid with prefers-reduced-motion',
    subtasks: 6,
    durationMin: 18,
    costUsd: '~$2.82',
    kvCachePct: '78.8%',
  },
  {
    pr: '#251',
    title: 'Parallax & subtle 3D transforms for Hero grid and mockup',
    subtasks: 8,
    durationMin: 26,
    costUsd: '~$3.81',
    kvCachePct: '81.9%',
  },
  {
    pr: '#252',
    title: 'Canvas 2D dot micro-dynamics (drift, pulses & unit tests)',
    subtasks: 4,
    durationMin: 19,
    costUsd: '~$3.57',
    kvCachePct: '89.6%',
  },
  {
    pr: '#254',
    title: 'Full Light Mode with zero-FOUC toggle & WCAG AA',
    subtasks: 3,
    durationMin: 13,
    costUsd: '~$1.74',
    kvCachePct: '87.5%',
  },
  {
    pr: '#255',
    title: 'Symmetric dot lattice & traveling wave motion',
    subtasks: 9,
    durationMin: 47,
    costUsd: '~$7.38',
    kvCachePct: '89.6%',
  },
];

export const PROOF_TYPICAL_ITERATION_COST = '~$1.74–$3.81';
export const PROOF_TYPICAL_ITERATION_TIME = '~13–26 minutes';
export const PROOF_TOTAL_COST = '~$47.57';
export const PROOF_TOTAL_DURATION_HOURS = '~4.5 h';
export const PROOF_POLISH_ROUNDS = 7;
