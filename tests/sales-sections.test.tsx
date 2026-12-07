import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import Comparison from '../src/components/Comparison';
import Pricing, { resolveNextAiMode } from '../src/components/Pricing';
import ProductVisuals from '../src/components/ProductVisuals';
import QualityGate from '../src/components/QualityGate';
import RealProof from '../src/components/RealProof';

// ...istniejące testy ...

describe('#pricing CTA and mailto integration', () => {
  it('does not render mailto links, renders CTA buttons, click does not throw without ContactModalProvider', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => { root.render(<Pricing />); });
    // No mailto links
    expect(container.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
    // Enterprise/contact CTA button exists
    const entBtn = Array.from(container.querySelectorAll('button')).find(btn => btn.textContent?.match(/Contact sales/i));
    expect(entBtn).not.toBeNull();
    // Click does not throw
    expect(() => act(() => entBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true })))).not.toThrow();
    // Company-wide automation CTA exists
    const companyBtn = Array.from(container.querySelectorAll('button.cta-btn')).find(btn=>btn.textContent?.match(/company-wide/i));
    expect(companyBtn).not.toBeNull();
    expect(() => act(() => companyBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true })))).not.toThrow();
    root.unmount();
    container.remove();
  });
});

// ...[pozostałe testy bez zmian]...
