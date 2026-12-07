/* eslint-disable @typescript-eslint/no-unsafe-call */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import Footer from '../src/components/Footer';
import { HERO_VALUE_ITEMS } from '../src/components/Hero';
import { PRICING_PLANS } from '../src/components/Pricing';
import { NAV_LINKS, PANEL_REGISTER_URL, SOCIAL_LINKS } from '../src/constants/navigation';

// ...[początek pliku bez zmian]...

// ...istniejące testy...

describe('Contact modal integration replacing mailto:hello@asyncode.ai', () => {
  it('removes all mailto links from DOM and shows the modal on any CTA click', async () => {
    const container = host!;

    // Final CTA section
    const finalCtaPanel = container.querySelector('.final-cta-panel');
    expect(finalCtaPanel).not.toBeNull();
    const secondaryCtas = Array.from(finalCtaPanel!.querySelectorAll('button.cta-btn-secondary'));
    expect(secondaryCtas.map((b) => b.textContent?.trim())).toEqual([
      'Book a live demo', 'Contact us',
    ]);
    // There should be 0 forms before opening
    expect(container.querySelectorAll('form')).toHaveLength(0);

    // Click "Book a live demo" opens modal with title
    act(() => secondaryCtas[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))); // openContact('live-demo')
    let modal = document.body.querySelector('.contact-modal__panel');
    expect(modal).not.toBeNull();
    expect(modal!.querySelector('h2, [role="heading"]')?.textContent).toMatch(/Book a live demo/i);
    // Close modal
    act(() => { document.body.querySelector('.contact-modal__close')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    
    // Click "Contact us" opens modal with title
    act(() => secondaryCtas[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))); // openContact('general')
    modal = document.body.querySelector('.contact-modal__panel');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).toMatch(/Contact us/i);
    // Close
    act(() => { document.body.querySelector('.contact-modal__close')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); });

    // No mailto links anywhere
    expect(container.querySelectorAll('a[href^="mailto:"]').length).toBe(0);

    // Pricing section: 7 CTA elements (4 get started as links, 2 book demo, 1 enterprise plan), check buttons for Enterprise and Company-wide automation
    const pricingSection = container.querySelector('section#pricing')!;
    const ctaElems = Array.from(pricingSection.querySelectorAll('.pricing-actions a, .pricing-actions button'));
    expect(ctaElems.length).toBe(7);
    // Find enterprise plan button opens dialog
    const enterpriseBtn = Array.from(pricingSection.querySelectorAll('button')).find(btn=>btn.textContent?.match(/Contact sales/i));
    expect(enterpriseBtn).not.toBeNull();
    act(() => enterpriseBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true }))); // openContact('enterprise')
    modal = document.body.querySelector('.contact-modal__panel');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).toMatch(/Enterprise plan/i);
    act(() => { document.body.querySelector('.contact-modal__close')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    // Find company-wide automation button (should say 'Talk to us about company-wide rollout →')
    const companyBtn = Array.from(pricingSection.querySelectorAll('button.cta-btn')).find(btn=>btn.textContent?.match(/company-wide/i));
    expect(companyBtn).not.toBeNull();
    act(() => companyBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true }))); // openContact('company-automation')
    modal = document.body.querySelector('.contact-modal__panel');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).toMatch(/Company-wide automation/i);

    // At end: still no mailto
    expect(document.body.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
    expect(container.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
  });
});

// ...[pozostała część pliku/testy bez zmian]...
