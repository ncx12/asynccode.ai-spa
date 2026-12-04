/**
 * Real production data behind the "asyncode.ai built itself in 1 day" proof
 * section (spec.md US4). Values are stored as literal strings so they render
 * 1:1 with the Feature Request — never recompute or round them.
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
  /** Only present when measured; absent values are not rendered. */
  readonly kvCachePct?: string;
}

export const PROOF_STATS: readonly ProofStat[] = [
  { id: 'merged-prs', value: '8', label: 'merged PRs in 1 day' },
  { id: 'subtasks', value: '68', label: 'subtasks' },
  { id: 'agent-runs', value: '177', label: 'agent runs' },
];

export const PROOF_TIMELINE: readonly ProofTimelineEntry[] = [
  {
    pr: '#242',
    title: 'First working SPA from scratch',
    subtasks: 4,
    durationMin: 56,
    costUsd: '$10.49',
    kvCachePct: '79.1%',
  },
  {
    pr: '#250',
    title: 'Animated Canvas dot grid with prefers-reduced-motion',
    subtasks: 6,
    durationMin: 24,
    costUsd: '$3.41',
  },
  {
    pr: '#251',
    title: 'Parallax & subtle 3D transforms',
    subtasks: 8,
    durationMin: 29,
    costUsd: '$3.85',
  },
  {
    pr: '#254',
    title: 'Full Light Mode with zero-FOUC toggle & WCAG AA',
    subtasks: 3,
    durationMin: 33,
    costUsd: '$6.51',
    kvCachePct: '87.5%',
  },
  {
    pr: '#255',
    title: 'Symmetric grid + group wave motion',
    subtasks: 9,
    durationMin: 58,
    costUsd: '$9.14',
    kvCachePct: '89.6%',
  },
];

export const PROOF_TYPICAL_ITERATION_COST = '$3.41–$6.89';
export const PROOF_TYPICAL_ITERATION_TIME = '24–33 minutes';
export const PROOF_TOTAL_COST = '$105';
export const PROOF_POLISH_ROUNDS = 7;
