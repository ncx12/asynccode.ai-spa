import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import AuditRail, { getAuditRailClassName } from '../src/components/audit-pipeline/AuditRail';
import {
  AUDIT_PIPELINE_MAX_STEPS,
  AUDIT_PIPELINE_MIN_STEPS,
  AUDIT_PIPELINE_STEPS,
  type AuditPipelineStep,
} from '../src/constants/auditPipeline';

let host: HTMLDivElement | null = null;
let root: Root | null = null;

function renderAuditRail(steps: readonly AuditPipelineStep[]): HTMLDivElement {
  if (root) {
    act(() => {
      root?.unmount();
    });
  }
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(<AuditRail steps={steps} />);
  });
  return host;
}

function countWords(text: string): number {
  return text
    .replace(/[—–]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function assertRenderedSteps(
  container: HTMLElement,
  expectedSteps: readonly AuditPipelineStep[],
  expectedModifierClass: string | null,
): void {
  const rail = container.querySelector('ol.audit-rail');
  expect(rail).not.toBeNull();

  if (expectedModifierClass) {
    expect(rail?.className).toBe(`audit-rail ${expectedModifierClass}`);
  } else {
    expect(rail?.className).toBe('audit-rail');
  }

  expect(container.querySelectorAll('[style]')).toHaveLength(0);

  const stepItems = Array.from(container.querySelectorAll<HTMLLIElement>('ol.audit-rail > li.audit-step'));
  expect(stepItems).toHaveLength(expectedSteps.length);

  const stepNumbers = stepItems.map((item) => item.querySelector('.audit-step-num')?.textContent?.trim());
  expect(stepNumbers).toEqual(
    expectedSteps.map((_, idx) => String(idx + 1).padStart(2, '0')),
  );

  stepItems.forEach((item, index) => {
    const expectedStep = expectedSteps[index]!;

    const numEl = item.querySelector('.audit-step-num');
    expect(numEl).not.toBeNull();
    expect(numEl?.getAttribute('aria-hidden')).toBe('true');

    // Node is the first child of li.audit-step (visual connector geometry contract)
    expect(item.firstElementChild?.classList.contains('audit-node')).toBe(true);

    const svg = item.querySelector('.audit-node svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('width')).toBe('32');
    expect(svg?.getAttribute('height')).toBe('32');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');

    const heading = item.querySelector('h3.audit-step-title');
    expect(heading?.textContent?.trim()).toBe(expectedStep.title);

    const desc = item.querySelector('p.audit-step-desc');
    expect(desc?.textContent?.trim()).toBe(expectedStep.description);

    const artifactList = item.querySelector('ul.audit-artifacts');
    if (expectedStep.artifacts.length === 0) {
      expect(artifactList).toBeNull();
      return;
    }

    expect(artifactList).not.toBeNull();
    expect(artifactList?.getAttribute('aria-label')).toBe('Artifacts');

    const chips = Array.from(artifactList!.querySelectorAll<HTMLLIElement>('li.audit-artifact'));
    expect(chips).toHaveLength(expectedStep.artifacts.length);

    chips.forEach((chip, chipIndex) => {
      const expectedArtifact = expectedStep.artifacts[chipIndex]!;
      const codeEl = chip.querySelector('code');
      const spanEl = chip.querySelector('span');

      if (expectedArtifact.kind === 'code') {
        expect(codeEl).not.toBeNull();
        expect(codeEl?.textContent).toBe(expectedArtifact.label);
        expect(spanEl).toBeNull();
      } else {
        expect(spanEl).not.toBeNull();
        expect(spanEl?.textContent).toBe(expectedArtifact.label);
        expect(codeEl).toBeNull();
      }
    });
  });
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  host = null;
  document.body.innerHTML = '';
});

describe('Audit pipeline module — data invariants, helper, and AuditRail rendering', () => {
  it('enforces AUDIT_PIPELINE_STEPS count in [3, 5], unique kebab-case IDs, word-count budgets, and artifacts per step', () => {
    expect(AUDIT_PIPELINE_MIN_STEPS).toBe(3);
    expect(AUDIT_PIPELINE_MAX_STEPS).toBe(5);
    expect(AUDIT_PIPELINE_STEPS.length).toBeGreaterThanOrEqual(AUDIT_PIPELINE_MIN_STEPS);
    expect(AUDIT_PIPELINE_STEPS.length).toBeLessThanOrEqual(AUDIT_PIPELINE_MAX_STEPS);

    const ids = AUDIT_PIPELINE_STEPS.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const step of AUDIT_PIPELINE_STEPS) {
      expect(step.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

      const titleWords = countWords(step.title);
      expect(titleWords, `Step "${step.id}" title exceeds 7 words`).toBeGreaterThan(0);
      expect(titleWords, `Step "${step.id}" title exceeds 7 words`).toBeLessThanOrEqual(7);

      const descriptionWords = countWords(step.description);
      expect(descriptionWords, `Step "${step.id}" description exceeds 26 words`).toBeGreaterThan(0);
      expect(descriptionWords, `Step "${step.id}" description exceeds 26 words`).toBeLessThanOrEqual(
        26,
      );

      expect(step.artifacts.length, `Step "${step.id}" must declare at least 1 artifact`).toBeGreaterThanOrEqual(
        1,
      );
      for (const artifact of step.artifacts) {
        expect(artifact.label.trim().length).toBeGreaterThan(0);
        expect(['code', 'text']).toContain(artifact.kind);
      }

      expect(step.icon).toBeTruthy();
    }
  });

  it('computes modifier classes in getAuditRailClassName for 2, 3, 4, 5, and 6 steps', () => {
    expect(getAuditRailClassName(2)).toBe('audit-rail');
    expect(getAuditRailClassName(3)).toBe('audit-rail audit-rail--steps-3');
    expect(getAuditRailClassName(4)).toBe('audit-rail audit-rail--steps-4');
    expect(getAuditRailClassName(5)).toBe('audit-rail audit-rail--steps-5');
    expect(getAuditRailClassName(6)).toBe('audit-rail');

    expect(getAuditRailClassName(0)).toBe('audit-rail');
    expect(getAuditRailClassName(-1)).toBe('audit-rail');
    expect(getAuditRailClassName(3.5)).toBe('audit-rail');
  });

  it('renders AuditRail with the 4 default steps including code and text artifact chips, 32x32 aria-hidden SVGs, and zero inline styles', () => {
    const container = renderAuditRail(AUDIT_PIPELINE_STEPS);
    assertRenderedSteps(container, AUDIT_PIPELINE_STEPS, 'audit-rail--steps-4');

    const codeLabels = Array.from(container.querySelectorAll('.audit-artifact code')).map(
      (el) => el.textContent,
    );
    const textLabels = Array.from(container.querySelectorAll('.audit-artifact span')).map(
      (el) => el.textContent,
    );
    expect(codeLabels).toEqual(['spec.md', 'plan.md', 'tasks.md', 'APPROVED', '*.asyncode.dev']);
    expect(textLabels).toEqual(['per-step cost log']);
  });

  it('renders AuditRail with a 3-step slice and applies the audit-rail--steps-3 modifier class', () => {
    const threeStepSlice = AUDIT_PIPELINE_STEPS.slice(0, 3);
    const container = renderAuditRail(threeStepSlice);
    assertRenderedSteps(container, threeStepSlice, 'audit-rail--steps-3');

    // Also verify a 3-step slice that includes both code and text artifacts
    const trailingThreeSlice = AUDIT_PIPELINE_STEPS.slice(1, 4);
    const trailingContainer = renderAuditRail(trailingThreeSlice);
    assertRenderedSteps(trailingContainer, trailingThreeSlice, 'audit-rail--steps-3');
  });

  it('handles empty steps, empty step artifacts, and out-of-range step counts gracefully', () => {
    const emptyContainer = renderAuditRail([]);
    expect(emptyContainer.querySelector('ol.audit-rail')).toBeNull();
    expect(emptyContainer.innerHTML).toBe('');

    const stepWithoutArtifacts: AuditPipelineStep = {
      ...AUDIT_PIPELINE_STEPS[0]!,
      id: 'no-artifacts-step',
      artifacts: [],
    };
    const sixSteps: readonly AuditPipelineStep[] = [
      ...AUDIT_PIPELINE_STEPS,
      stepWithoutArtifacts,
      { ...AUDIT_PIPELINE_STEPS[1]!, id: 'extra-step-six' },
    ];
    const fallbackContainer = renderAuditRail(sixSteps);
    assertRenderedSteps(fallbackContainer, sixSteps, null);
  });
});
