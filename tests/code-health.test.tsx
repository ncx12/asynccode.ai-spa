import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import QualityGate from '../src/components/QualityGate';
import CodeHealthPanel from '../src/components/quality/CodeHealthPanel';
import {
  CODE_HEALTH_HEADING,
  CODE_HEALTH_ITEMS,
  CODE_HEALTH_LEAD,
} from '../src/constants/codeHealth';

const FORBIDDEN_PHRASES = [
  /debt scan/i,
  /scheduled refactor/i,
  /guaranteed/i,
  /conflict-free/i,
];

let container: HTMLDivElement | null = null;
let root: Root | null = null;

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  if (root) {
    const current = root;
    root = null;
    act(() => {
      current.unmount();
    });
  }
  container?.remove();
  container = null;
});

describe('Code Health constants and panel (#755 T002)', () => {
  it('defines the 4 canonical Code Health items without forbidden promises', () => {
    expect(CODE_HEALTH_HEADING).toBe(
      'Code Health Engine: 5-pillar scoring, SAST/SCA & Pre-Merge Health Delta',
    );
    expect(CODE_HEALTH_LEAD).toContain('not a separate scan');
    expect(CODE_HEALTH_ITEMS.map((item) => item.id)).toEqual([
      'code-graph',
      'code-wiki',
      'constitutions',
      'run-evidence',
    ]);

    const itemsWithLinks = CODE_HEALTH_ITEMS.filter((item) => item.link !== undefined);
    expect(itemsWithLinks).toHaveLength(1);
    expect(itemsWithLinks[0]?.id).toBe('run-evidence');
    expect(itemsWithLinks[0]?.link).toEqual({
      href: '#telemetry',
      label: 'See telemetry',
    });

    const allCopy = [
      CODE_HEALTH_HEADING,
      CODE_HEALTH_LEAD,
      ...CODE_HEALTH_ITEMS.flatMap((item) => [item.title, item.description]),
    ].join(' ');
    for (const pattern of FORBIDDEN_PHRASES) {
      expect(allCopy).not.toMatch(pattern);
    }
  });

  it('renders CodeHealthPanel with H3, strong item titles, aria-hidden icons, #telemetry link, and no h4 or inline style', () => {
    act(() => {
      root?.render(<CodeHealthPanel />);
    });

    const article = container!.querySelector<HTMLElement>('article.code-health');
    expect(article).not.toBeNull();
    expect(article!.getAttribute('aria-labelledby')).toBe('code-health-heading');
    expect(article!.querySelector('h3#code-health-heading')?.textContent).toBe(CODE_HEALTH_HEADING);
    expect(article!.querySelector('p.code-health-lead')?.textContent).toBe(CODE_HEALTH_LEAD);
    expect(article!.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    expect(article!.querySelectorAll('[style]')).toHaveLength(0);

    const listItems = Array.from(
      article!.querySelectorAll<HTMLLIElement>('ul.code-health-list > li.code-health-item'),
    );
    expect(listItems).toHaveLength(4);
    expect(listItems.map((item) => item.getAttribute('data-item'))).toEqual(
      CODE_HEALTH_ITEMS.map((item) => item.id),
    );

    listItems.forEach((li, index) => {
      const expected = CODE_HEALTH_ITEMS[index]!;
      expect(li.querySelector('strong.code-health-item-title')?.textContent).toBe(expected.title);
      expect(li.querySelector('.code-health-item-desc')?.textContent).toBe(expected.description);
      expect(li.querySelector('.code-health-item-icon')?.getAttribute('aria-hidden')).toBe('true');
      expect(li.querySelector('.code-health-item-icon svg')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
    });

    const links = Array.from(article!.querySelectorAll<HTMLAnchorElement>('a'));
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('#telemetry');
    expect(links[0]?.textContent).toBe('See telemetry');
    expect(links[0]?.closest('[data-item="run-evidence"]')).not.toBeNull();

    expect(article!.querySelector('.code-health-icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(article!.querySelector('.code-health-icon svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('renders CodeHealthPanel inside QualityGate directly after .quality-layout', () => {
    act(() => {
      root?.render(<QualityGate />);
    });

    const section = container!.querySelector<HTMLElement>('section#quality');
    expect(section).not.toBeNull();
    expect(section!.querySelector('.section-eyebrow')?.textContent).toBe(
      'QUALITY GATE & CODE HEALTH',
    );
    expect(section!.querySelector('.section-lead')?.textContent).toContain('Code Health');

    const layout = section!.querySelector('.quality-layout');
    const panel = section!.querySelector('article.code-health');
    expect(layout).not.toBeNull();
    expect(panel).not.toBeNull();
    expect(layout!.parentElement).toBe(panel!.parentElement);
    expect(layout!.compareDocumentPosition(panel!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(section!.querySelectorAll('[style]')).toHaveLength(0);
  });
});

it('keeps the landing page narrative consistent from intake to the next ticket', () => {
  act(() => root!.render(<App />));
  const main = container!.querySelector('main')!;
  const headings = Array.from(main.querySelectorAll('h2'), (h2) =>
    h2.textContent!.replace(/\s+/g, ' ').trim(),
  );
  expect(new Set(headings).size).toBe(headings.length);

  const sections = Array.from(main.querySelectorAll(':scope > section'));
  expect(sections.map(({ id }) => id)).toEqual([
    'hero', 'shift', 'vscode', 'ai-assistant', 'how', 'quality',
    'cost-control', 'telemetry', 'proof', 'comparison', 'pricing', 'contact',
  ]);
  for (const section of sections) {
    const copy = section.textContent!.replace(/\s+/g, ' ');
    if (!['hero', 'vscode'].includes(section.id)) {
      expect(copy).not.toMatch(/multiple remotes from one place/i);
    }
    if (section.matches('#how, #how ~ section')) {
      for (const phrase of FORBIDDEN_PHRASES) expect(copy).not.toMatch(phrase);
    }
  }
  expect(main.querySelector('#comparison')?.textContent).toContain('Closed-loop SDLC');
});
