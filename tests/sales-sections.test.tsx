import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import TieredSpecKit from '../src/components/TieredSpecKit';
import { SPEC_TRACKS } from '../src/constants/costControl';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('#speckit', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<TieredSpecKit />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the section shell, eyebrow, and H2 without h4-h6 or inline styles', () => {
    const section = container.querySelector('section#speckit');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('speckit-heading');
    expect(section?.classList.contains('section-speckit')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('TIERED SPECKIT');
    expect(section?.querySelector('h2#speckit-heading')?.textContent).toBe(
      'Process sized to the change—not one heavyweight ritual for every ticket.',
    );

    expect(section?.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
  });

  it('renders 3 mode cards directly from SPEC_TRACKS with matching labels, file scopes, artifacts, and summaries', () => {
    const cards = Array.from(container.querySelectorAll<HTMLLIElement>('.speckit-card'));
    expect(cards).toHaveLength(SPEC_TRACKS.length);
    expect(cards).toHaveLength(3);

    cards.forEach((card, index) => {
      const track = SPEC_TRACKS[index];
      expect(card.dataset.track).toBe(track.id);
      expect(card.querySelector('h3')?.textContent).toBe(track.label);
      expect(card.querySelector('.speckit-scope')?.textContent).toBe(track.fileScope);
      expect(card.querySelector('.speckit-examples')?.textContent).toBe(track.scopeExamples);

      const artifactTexts = Array.from(card.querySelectorAll('code')).map(
        (code) => code.textContent,
      );
      expect(artifactTexts).toEqual([...track.artifacts]);
      expect(card.querySelector('.speckit-summary')?.textContent).toBe(track.summary);
    });

    const fastTrackCard = container.querySelector('.speckit-card[data-track="fast-track"]');
    const fastTrackSummary = fastTrackCard?.querySelector('.speckit-summary')?.textContent ?? '';
    expect(fastTrackSummary).toContain('T001');
    expect(fastTrackSummary).toContain('no ui-spec');

    const fullSpecCard = container.querySelector('.speckit-card[data-track="full-spec"]');
    const fullSpecSummary = fullSpecCard?.querySelector('.speckit-summary')?.textContent ?? '';
    expect(fullSpecSummary).toContain('Plan Gate');
  });

  it('renders the 3 mode-selection rules and the Code Graph & blast radius block', () => {
    const modeItems = Array.from(container.querySelectorAll('.speckit-modes > li'));
    expect(modeItems).toHaveLength(3);
    expect(modeItems.map((item) => item.querySelector('strong')?.textContent)).toEqual([
      'Auto classifier',
      'Step 0 Escape Hatch',
      'Manual override',
    ]);

    const graphBlock = container.querySelector('.speckit-graph');
    expect(graphBlock).not.toBeNull();
    expect(graphBlock?.querySelector('h3')?.textContent).toBe('Code Graph & blast radius');

    const graphPoints = Array.from(graphBlock?.querySelectorAll('li') ?? []);
    expect(graphPoints).toHaveLength(3);
    const graphText = graphBlock?.textContent ?? '';
    expect(graphText).toContain('DRY');
    expect(graphText).toContain('Full Spec');
  });
});
