import { describe, expect, it } from 'vitest';
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
  type LegalDocument,
} from '../src/constants/legal';
import { resolveRoute, type AppRoute } from '../src/lib/route';

function documentText(document: LegalDocument): string {
  return [
    document.intro,
    ...document.sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ?? []),
    ]),
  ].join('\n');
}

describe('resolveRoute', () => {
  it.each<[string, AppRoute]>([
    ['/', 'home'],
    ['', 'home'],
    ['/terms', 'terms'],
    ['/terms/', 'terms'],
    ['/Terms', 'terms'],
    ['/privacy', 'privacy'],
    ['/privacy/', 'privacy'],
    ['/PRIVACY', 'privacy'],
    ['/terms/x', 'home'],
    ['/unknown', 'home'],
  ])('resolves %j to %s', (pathname, expected) => {
    expect(resolveRoute(pathname)).toBe(expected);
  });
});

describe('legal documents content contract', () => {
  const documents = [TERMS_OF_SERVICE, PRIVACY_POLICY] as const;

  it('exposes route, titles and last-updated date', () => {
    expect(TERMS_OF_SERVICE.route).toBe('terms');
    expect(TERMS_OF_SERVICE.title).toBe('Terms of Service');
    expect(TERMS_OF_SERVICE.documentTitle).toBe('Terms of Service — asyncode.ai');
    expect(PRIVACY_POLICY.route).toBe('privacy');
    expect(PRIVACY_POLICY.title).toBe('Privacy Policy');
    expect(PRIVACY_POLICY.documentTitle).toBe('Privacy Policy — asyncode.ai');
    for (const document of documents) {
      expect(document.lastUpdated).toBe(LEGAL_LAST_UPDATED);
      expect(document.intro.length).toBeGreaterThan(0);
    }
  });

  it.each(documents)('$title has unique, non-empty section ids and content', (document) => {
    const ids = document.sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const section of document.sections) {
      expect(section.id).toMatch(/^[a-z0-9-]+$/);
      expect(section.heading.length).toBeGreaterThan(0);
      expect(section.paragraphs.length).toBeGreaterThan(0);
    }
    expect(ids).toContain('contact');
  });

  it.each(documents)('$title mentions the contact email', (document) => {
    expect(LEGAL_CONTACT_EMAIL).toBe('hello@asyncode.ai');
    expect(documentText(document)).toContain('hello@asyncode.ai');
  });

  it('Terms of Service covers the required SaaS topics', () => {
    const ids = TERMS_OF_SERVICE.sections.map((section) => section.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'acceptance',
        'account',
        'plans-billing',
        'ai-usage',
        'ownership',
        'acceptable-use',
        'availability-liability',
        'termination',
        'changes',
      ]),
    );
    const text = documentText(TERMS_OF_SERVICE);
    expect(text).toContain('BYOK');
    expect(text).toContain('0% markup');
    expect(text).toContain('Managed AI');
    expect(text).toContain('no hidden margins');
    expect(text).toContain('flat team fee');
    expect(text).toContain('not per seat');
  });

  it('Privacy Policy covers keys, subprocessors, retention, GDPR and local storage', () => {
    const ids = PRIVACY_POLICY.sections.map((section) => section.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'data-we-collect',
        'purpose',
        'api-keys',
        'subprocessors',
        'retention',
        'your-rights',
        'local-storage',
      ]),
    );
    const text = documentText(PRIVACY_POLICY);
    expect(text).toContain('BYOK');
    expect(text).toContain('encrypted at rest');
    expect(text).toMatch(/never displayed .* logs/);
    for (const provider of ['Anthropic', 'OpenAI', 'Google']) {
      expect(text).toContain(provider);
    }
    expect(text).toContain('GDPR');
    expect(text).toContain('localStorage');
    expect(text).toContain('isolated git worktrees');
  });
});
