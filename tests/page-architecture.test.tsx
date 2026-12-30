import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { NAV_LINKS } from '../src/constants/navigation';

const projectRoot = resolve(__dirname, '..');
const sectionIds = [
  'hero', 'shift', 'vscode', 'ai-assistant', 'how', 'quality', 'cost-control', 'telemetry', 'proof',
  'comparison', 'pricing', 'contact',
];
const registerUrl = 'https://panel.asyncode.ai/en/register';
const obsoleteIds = ['capabilities', 'speckit', 'multi-llm', 'review', 'live-stream', 'use-cases'];

it('documents the landing sections and navigation in the canonical brief', () => {
  const brief = readFileSync(resolve(projectRoot, 'docs/landing-page-brief.md'), 'utf8');
  for (const id of sectionIds) expect(brief).toContain(`\`${id}\``);
  for (const { label, href } of NAV_LINKS) {
    expect(brief).toContain(`| \`${label}\` | \`${href}\` |`);
  }
});

describe('landing page architecture', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(<App />));
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    document.documentElement.removeAttribute('data-theme');
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('renders the canonical section order and omits retired IDs', () => {
    expect(Array.from(host.querySelectorAll('main > section'), (section) => section.id)).toEqual(sectionIds);
    expect(host.querySelectorAll(obsoleteIds.map((id) => '#' + id).join(', '))).toHaveLength(0);
  });

  it('gives every fragment link a unique target and renders without inline styles', () => {
    const ids = Array.from(host.querySelectorAll('[id]'), (element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const link of host.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      const href = link.getAttribute('href') ?? '';
      expect(ids, href).toContain(href.slice(1));
    }
    expect(host.querySelectorAll('[style]')).toHaveLength(0);
  });

  it.each([
    ['#ai-assistant', 'MODE 01 · SINGLE FR'],
    ['#ai-assistant', 'MODE 02 · BIG DOC / FULL PRD'],
    ['#quality', 'Deterministic Code Test Gate'],
    ['#telemetry', 'Config Checkpoints (Time Points)'],
    ['#telemetry', 'AI Telemetry Analyst'],
    ['#proof', '8 PRs in 1 day'],
    ['#how', 'Factory Constitutions'],
  ])('keeps %s content: %s', (selector, copy) => {
    expect(host.querySelector(selector)?.textContent ?? '').toContain(copy);
  });

  it('keeps the pricing amounts, registration plans, and legal links', () => {
    const pricing = host.querySelector('#pricing');
    for (const [price, plan] of [['$0', 'free'], ['$29', 'starter'], ['$149', 'team'], ['$399', 'agency']]) {
      expect(pricing?.textContent).toContain(price);
      expect(pricing?.querySelector(`a[href="${registerUrl}?plan=${plan}"]`)).toBeTruthy();
    }
    expect(pricing?.textContent).not.toContain('$49');
    expect(pricing?.querySelector('.pricing-enterprise-bar button.cta-btn')?.textContent).toBe('Contact sales');
    for (const path of ['/terms', '/privacy']) {
      expect(host.querySelector(`footer a[href="${path}"]`)).toBeTruthy();
    }
  });

  it('renders a single compact tier control inside the cost engine', () => {
    const controls = host.querySelectorAll('#cost-control input[type="range"]');
    expect(controls).toHaveLength(1);
    expect(controls[0].closest('.cost-control')?.querySelector('.cost-tracks')).toBeNull();
  });

  it('renders the three onboarding steps and workspace registration link', () => {
    const onboarding = host.querySelector('#contact .start-steps');
    expect(onboarding?.querySelector('h3')?.textContent).toBe('Start in 2 minutes');
    const steps = onboarding?.querySelectorAll('ol > li');
    expect(steps).toHaveLength(3);
    expect(steps?.[0]?.textContent).toContain('Connect GitHub, GitLab or local repo');
    expect(steps?.[1]?.textContent).toContain('Pick BYOK (0% markup) or Managed AI (ready in 60s)');
    expect(steps?.[2]?.textContent).toContain('Describe your first ticket, steer the flow & merge a previewed PR');
    expect(onboarding?.querySelector(`a[href="${registerUrl}?plan=free"]`)?.textContent).toContain('Start free ($0 · $5 AI credits)');
  });
});

describe('retired landing page code', () => {
  it.each([
    'src/components/USP.tsx',
    'src/components/audit-pipeline',
    'src/constants/auditPipeline.tsx',
    'src/components/ReviewAudit.tsx',
    'src/components/LiveAgentStream.tsx',
    'src/components/TieredSpecKit.tsx',
    'src/components/MultiLlmCostControl.tsx',
    'src/components/UseCases.tsx',
    'tests/audit-pipeline.test.tsx',
  ])('removes %s', (path) => {
    expect(existsSync(resolve(projectRoot, path))).toBe(false);
  });

  it('removes obsolete CSS selectors', () => {
    const css = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf8');
    for (const selector of ['.speckit-card', '.audit-rail', '.section-live-stream', '.section-use-cases']) {
      expect(css, selector).not.toContain(selector);
    }
  });
});
