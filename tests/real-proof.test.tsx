import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import RealProof from '../src/components/RealProof';
import {
  PROOF_POLISH_ROUNDS,
  PROOF_STATS,
  PROOF_TIMELINE,
  PROOF_TOTAL_COST,
  PROOF_TOTAL_DURATION_HOURS,
  PROOF_TYPICAL_ITERATION_COST,
  PROOF_TYPICAL_ITERATION_TIME,
} from '../src/constants/realProof';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(node: React.ReactNode): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root?.render(node);
  });
  return container;
}

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

describe('realProof constants', () => {
  it('include all 8 merged PRs with internally consistent normalized totals', () => {
    expect(PROOF_STATS).toEqual([
      { id: 'merged-prs', value: '8', label: 'merged PRs in 1 day' },
      { id: 'subtasks', value: '68', label: 'subtasks' },
      { id: 'total-time', value: '~4.5 h', label: 'active build time' },
    ]);

    expect(PROOF_TIMELINE).toEqual([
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
        title:
          'Full English landing copy & core sections (The Shift, Comparison, Cost Control, Use Cases)',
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
    ]);

    const totalSubtasks = PROOF_TIMELINE.reduce((sum, entry) => sum + entry.subtasks, 0);
    const totalCostCents = PROOF_TIMELINE.reduce(
      (sum, entry) => sum + Math.round(Number(entry.costUsd.replace(/[^0-9.]/g, '')) * 100),
      0,
    );

    expect(PROOF_TIMELINE).toHaveLength(Number(PROOF_STATS[0].value));
    expect(totalSubtasks).toBe(Number(PROOF_STATS[1].value));
    expect(`~$${(totalCostCents / 100).toFixed(2)}`).toBe(PROOF_TOTAL_COST);

    expect(PROOF_TYPICAL_ITERATION_COST).toBe('~$1.74–$3.81');
    expect(PROOF_TYPICAL_ITERATION_TIME).toBe('~13–26 minutes');
    expect(PROOF_TOTAL_COST).toBe('~$47.57');
    expect(PROOF_TOTAL_DURATION_HOURS).toBe('~4.5 h');
    expect(PROOF_POLISH_ROUNDS).toBe(7);
  });
});

describe('#proof section', () => {
  it('renders the section shell, eyebrow, heading, credibility note, 8 PRs stat, and 3 facts', () => {
    const host = mount(<RealProof />);
    const section = host.querySelector('section#proof');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('proof-heading');
    for (const cls of ['section-proof', 'section-pad', 'section-fade']) {
      expect(section?.classList.contains(cls)).toBe(true);
    }
    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('REAL PROOF');
    expect(section?.querySelector('h2#proof-heading')?.textContent).toBe(
      'Asyncode built asyncode.ai in 1 day.',
    );
    expect(section?.querySelector('.proof-credibility')?.textContent).toContain(
      'Asyncode builds Asyncode.',
    );
    expect(section?.querySelector('.proof-stat-value')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '8 PRs in 1 day',
    );
    expect(section?.querySelectorAll('ul.proof-facts > li')).toHaveLength(3);
    const backdrop = section?.querySelector('.proof-backdrop');
    expect(backdrop).not.toBeNull();
    expect(backdrop?.getAttribute('aria-hidden')).toBe('true');
    expect(backdrop?.querySelector('.proof-backdrop-motion')).not.toBeNull();
    expect(section?.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    expect(section?.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('renders the structured production log for all 8 PRs and the build summary', () => {
    const host = mount(<RealProof />);
    const header = host.querySelector('#proof .proof-production-header');
    expect(header?.textContent).toContain('ALL 8 MERGED PRS');
    expect(header?.textContent).toContain('68 subtasks');
    expect(header?.textContent).toContain('~4.5 h active build time');
    expect(header?.textContent).toContain(PROOF_TOTAL_COST);

    const entries = Array.from(host.querySelectorAll('#proof .proof-timeline > li.proof-entry'));
    expect(entries).toHaveLength(PROOF_TIMELINE.length);
    PROOF_TIMELINE.forEach((entry, index) => {
      const row = entries[index];
      expect(row.querySelector('.proof-entry-pr code')?.textContent).toBe(entry.pr);
      expect(row.querySelector('.proof-entry-title')?.textContent).toBe(entry.title);
      const metrics = Array.from(row.querySelectorAll('.proof-entry-metric')).map((item) => [
        item.querySelector('dt')?.textContent,
        item.querySelector('dd')?.textContent,
      ]);
      expect(metrics).toEqual([
        ['Subtasks', String(entry.subtasks)],
        ['Time', `~${entry.durationMin} min`],
        ['API cost', entry.costUsd],
        ['KV-Cache', entry.kvCachePct],
      ]);
    });

    const summary = host.querySelector('#proof .proof-summary')?.textContent;
    expect(summary).toContain(PROOF_TYPICAL_ITERATION_COST);
    expect(summary).toContain(PROOF_TYPICAL_ITERATION_TIME);
    expect(summary).toContain(PROOF_TOTAL_COST);
    expect(summary).toContain(PROOF_TOTAL_DURATION_HOURS);
    expect(summary).toContain(`${PROOF_POLISH_ROUNDS} follow-up PRs`);

    const footnote = host.querySelector('#proof .proof-footnote')?.textContent;
    expect(footnote).toContain('23 merged asyncode.ai PRs');
    expect(footnote).toContain('$0.70/subtask');
  });

  it('renders the 3 proof facts with the *.asyncode.dev code token', () => {
    const host = mount(<RealProof />);
    const facts = Array.from(host.querySelectorAll('ul.proof-facts > li')).map((li) =>
      li.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(facts).toEqual([
      'Every PR went through spec → deterministic tests → cross-model review → *.asyncode.dev preview.',
      'This page\u2019s design system and layout, along with its hero, pricing, and legal pages, were all shipped as reviewed tickets.',
      'The same pipeline runs daily on production Next.js/TypeScript and Laravel/PHP repositories—not toy demos.',
    ]);
    expect(host.querySelector('ul.proof-facts code')?.textContent).toBe('*.asyncode.dev');
  });
});

describe('#proof placement in App', () => {
  it('renders #proof after #telemetry and before #comparison', () => {
    const host = mount(<App />);
    const ids = Array.from(host.querySelectorAll('main > section')).map((s) => s.id);
    const proofIndex = ids.indexOf('proof');
    expect(proofIndex).toBeGreaterThan(-1);
    expect(ids[proofIndex - 1]).toBe('telemetry');
    expect(ids[proofIndex + 1]).toBe('comparison');
    expect(host.querySelectorAll('[style]')).toHaveLength(0);
  });
});

describe('#proof and analyst evidence styles', () => {
  const css = readFileSync(resolve(process.cwd(), 'src/styles/differentiators.css'), 'utf-8');

  function ruleBody(selector: string): string {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`));
    expect(match, `missing rule for ${selector}`).not.toBeNull();
    return match![1];
  }

  it('styles the non-interactive FR evidence marker as a pill, never as an underlined link', () => {
    const evidence = ruleBody('.analyst-evidence');
    expect(evidence).not.toMatch(/text-decoration/);
    expect(evidence).not.toMatch(/cursor:\s*pointer/);
    expect(evidence).toMatch(/border-radius:\s*var\(--radius-pill\)/);
    expect(evidence).toMatch(/white-space:\s*nowrap/);
  });
});
