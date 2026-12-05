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
  it('match the production data from spec.md US4 verbatim', () => {
    expect(PROOF_STATS).toEqual([
      { id: 'merged-prs', value: '8', label: 'merged PRs in 1 day' },
      { id: 'subtasks', value: '68', label: 'subtasks' },
      { id: 'agent-runs', value: '177', label: 'agent runs' },
    ]);

    expect(PROOF_TIMELINE).toEqual([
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
    ]);

    expect(PROOF_TYPICAL_ITERATION_COST).toBe('$3.41–$6.89');
    expect(PROOF_TYPICAL_ITERATION_TIME).toBe('24–33 minutes');
    expect(PROOF_TOTAL_COST).toBe('$105');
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
    expect(section?.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    expect(section?.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('renders the production measurements for each selected PR and the build summary', () => {
    const host = mount(<RealProof />);
    const entries = Array.from(host.querySelectorAll('#proof .proof-timeline > li'));
    expect(entries).toHaveLength(PROOF_TIMELINE.length);
    PROOF_TIMELINE.forEach((entry, index) => {
      const row = entries[index];
      expect(row.querySelector('code')?.textContent).toBe(entry.pr);
      const metrics = `${entry.subtasks} subtasks · ${entry.durationMin} min · ${entry.costUsd} API cost`;
      const cache = entry.kvCachePct ? ` · ${entry.kvCachePct} KV-Cache` : '';
      expect(row.querySelector('p')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(metrics + cache);
    });
    const summary = host.querySelector('#proof .proof-summary')?.textContent;
    expect(summary).toContain(PROOF_TYPICAL_ITERATION_COST);
    expect(summary).toContain(PROOF_TYPICAL_ITERATION_TIME);
    expect(summary).toContain(PROOF_TOTAL_COST);
    expect(summary).toContain(`${PROOF_POLISH_ROUNDS} rounds`);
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
