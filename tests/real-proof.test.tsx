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
  it('renders the section shell, eyebrow, heading and lead', () => {
    const host = mount(<RealProof />);
    const section = host.querySelector('section#proof');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('proof-heading');
    for (const cls of ['section-proof', 'section-pad', 'section-fade']) {
      expect(section?.classList.contains(cls)).toBe(true);
    }
    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('REAL PROOF');
    expect(section?.querySelector('h2#proof-heading')?.textContent).toBe(
      'asyncode.ai built itself in 1 day.',
    );
    expect(section?.querySelector('.section-lead')?.textContent).toBe(
      'From an empty repository to a production-ready SPA — this very website was specified, built, reviewed, and merged by the asyncode.ai factory.',
    );
    expect(section?.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    expect(section?.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('renders exactly three build statistics', () => {
    const host = mount(<RealProof />);
    const stats = host.querySelector('ul.proof-stats[aria-label="Build statistics"]');
    expect(stats).not.toBeNull();
    const items = Array.from(stats!.querySelectorAll(':scope > li.proof-stat'));
    expect(
      items.map((li) => [
        li.querySelector('.proof-stat-value')?.textContent,
        li.querySelector('.proof-stat-label')?.textContent,
      ]),
    ).toEqual([
      ['8', 'merged PRs in 1 day'],
      ['68', 'subtasks'],
      ['177', 'agent runs'],
    ]);
  });

  it('renders the 5-entry timeline in PR order with KV-Cache only where measured', () => {
    const host = mount(<RealProof />);
    const timeline = host.querySelector('ol.proof-timeline[aria-label="Selected pull requests"]');
    expect(timeline).not.toBeNull();
    const entries = Array.from(timeline!.querySelectorAll(':scope > li.proof-entry'));
    expect(entries.map((li) => li.querySelector('.proof-entry-pr')?.textContent)).toEqual([
      '#242',
      '#250',
      '#251',
      '#254',
      '#255',
    ]);

    const kvByPr = new Map(
      entries.map((li) => [
        li.querySelector('.proof-entry-pr')?.textContent,
        li.querySelector('.proof-entry-kv dd')?.textContent ?? null,
      ]),
    );
    expect(kvByPr.get('#242')).toBe('79.1%');
    expect(kvByPr.get('#250')).toBeNull();
    expect(kvByPr.get('#251')).toBeNull();
    expect(kvByPr.get('#254')).toBe('87.5%');
    expect(kvByPr.get('#255')).toBe('89.6%');

    for (const li of entries.slice(1, 3)) {
      expect(li.textContent).not.toMatch(/KV-Cache|—|n\/a/);
    }

    const first = entries[0]!;
    expect(first.querySelector('h3.proof-entry-title')?.textContent).toBe(
      'First working SPA from scratch',
    );
    expect(
      Array.from(first.querySelectorAll('.proof-entry-metric')).map((m) => [
        m.querySelector('dt')?.textContent,
        m.querySelector('dd')?.textContent,
      ]),
    ).toEqual([
      ['Subtasks', '4'],
      ['Time', '56 min'],
      ['API cost', '$10.49'],
      ['KV-Cache', '79.1%'],
    ]);
  });

  it('renders the cost summary and the register CTA', () => {
    const host = mount(<RealProof />);
    const summary = host.querySelector('p.proof-summary')?.textContent ?? '';
    expect(summary).toContain('$3.41–$6.89');
    expect(summary).toContain('24–33');
    expect(summary).toContain('7 rounds');
    expect(summary).toContain('$105');
    expect(summary).toBe(
      'A typical UI iteration costs $3.41–$6.89 in 24–33 minutes, running in the background without opening an IDE. The whole site from scratch plus 7 rounds of UX polish ≈ $105 in raw API tokens.',
    );

    const cta = host.querySelector<HTMLAnchorElement>('.proof-cta a.cta-btn');
    expect(cta?.textContent).toBe('Start building your first PR →');
    expect(cta?.querySelector('span[aria-hidden="true"]')?.textContent).toBe('→');
    expect(cta?.getAttribute('href')).toBe('https://panel.asyncode.ai/register');
  });
});

describe('#proof placement in App', () => {
  it('renders #proof after #telemetry and before #live-stream', () => {
    const host = mount(<App />);
    const ids = Array.from(host.querySelectorAll('main > section')).map((s) => s.id);
    const proofIndex = ids.indexOf('proof');
    expect(proofIndex).toBeGreaterThan(-1);
    expect(ids[proofIndex - 1]).toBe('telemetry');
    expect(ids[proofIndex + 1]).toBe('live-stream');
    expect(host.querySelectorAll('h4, h5, h6')).toHaveLength(0);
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

  it('lays the timeline out as a single vertical column (no auto-fit wrapping into orphan cards)', () => {
    expect(css).not.toMatch(/proof-timeline[^{]*\{[^}]*auto-fit/);
    const timeline = ruleBody('.proof-timeline');
    expect(timeline).toMatch(/flex-direction:\s*column/);
    expect(ruleBody('.proof-entry-title')).toMatch(/font-size:\s*var\(--text-body\)/);
    expect(ruleBody('.proof-entry-metric dd')).toMatch(/tabular-nums/);
    expect(ruleBody('.proof-summary strong')).toMatch(/white-space:\s*nowrap/);
  });

  it('defines grid-template-areas on the base .proof-entry whenever its children use grid-area', () => {
    const base = ruleBody('.proof-entry');
    const childrenUseAreas = ['.proof-entry-pr', '.proof-entry-title', '.proof-entry-metrics'].some(
      (selector) => /grid-area:/.test(ruleBody(selector)),
    );
    if (childrenUseAreas) {
      const areas = base.match(/grid-template-areas:\s*([^;]*);/);
      expect(areas, 'base .proof-entry must define grid-template-areas').not.toBeNull();
      for (const name of ['pr', 'title', 'metrics']) {
        expect(areas![1]).toMatch(new RegExp(`\\b${name}\\b`));
      }
    }
  });

  it('styles the non-interactive FR evidence marker as a pill, never as an underlined link', () => {
    const evidence = ruleBody('.analyst-evidence');
    expect(evidence).not.toMatch(/text-decoration/);
    expect(evidence).not.toMatch(/cursor:\s*pointer/);
    expect(evidence).toMatch(/border-radius:\s*var\(--radius-pill\)/);
    expect(evidence).toMatch(/white-space:\s*nowrap/);
  });
});
