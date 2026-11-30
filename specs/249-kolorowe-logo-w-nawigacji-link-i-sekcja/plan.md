# Implementation Plan: Color logo, Pricing, gradient hero

**Branch**: `249-kolorowe-logo-w-nawigacji-link-i-sekcja` | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

## Summary

Static React SPA changes: swap two header images, add one nav entry and one section component, add a CSS-only hero background, and update the tests and brief that encode the old monochrome rules.

## Technical Context

- TypeScript 5.7, React 18.3, Vite 5; plain CSS (`src/styles/tokens.css`, `globals.css`, `sections.css`)
- Tests: Vitest 2 + jsdom (`tests/`). `node_modules` is absent in the worktree: run `npm ci` first.
- No new dependencies, no backend, no storage.

## Constitution Check

- **SOLID / SRP**: plan data and markup live in `src/components/Pricing.tsx`, same pattern as `UseCases.tsx`; `App.tsx` only composes.
- **DRY**: reuse listed below; no new button, header or container styles.
- **Automated verification**: existing suites updated and extended.
- Isolation, persistence and RBAC principles: not applicable.

Result: pass.

## Reuse

| Existing | Use |
|---|---|
| `NAV_LINKS` (`src/constants/navigation.ts`) | One new entry; top bar, mobile menu and footer follow automatically |
| `.container`, `.section-pad`, `.section-header`, `.section-eyebrow`, `.section-heading`, `.section-lead`, `.section-fade` | Pricing layout and reveal |
| `.cta-btn`, `.cta-btn-secondary` | Plan CTAs |
| `StrokeIcon` | Check marks in plan lists |
| `section[id] { scroll-margin-top }`, `:focus-visible`, `scroll-behavior` | Anchor offset and focus; nothing new needed |
| `asyncode-logo-white.svg`, `asyncode-mark-white.svg` | Source for the color assets |

## Design

### Logo
- Copy the two white-variant SVGs byte for byte to the `-color` names (about 16.7 KB total).
- `App.tsx`: change only the two `src` values.
- Tokens `--logo-shadow` and `--logo-shadow-scrolled` (`drop-shadow(...)` with rgba white); apply with `filter` on `.topbar-brand` and `.topbar.is-scrolled .topbar-brand`.

### Pricing
- `Pricing.tsx`: default export; typed readonly `PRICING_PLANS` array exported like `USE_CASE_CARDS`.
- Markup: `section#pricing.section-pricing.section-pad.section-fade[role=region][aria-labelledby=pricing-heading]` > header (eyebrow, `h2`, lead) > `ul.pricing-grid` > `li.pricing-card` with `h3`, value, price, points `ul`, actions. No `h4`, no inline `style`, no badges such as "Most popular".
- Each CTA gets `aria-describedby` pointing at its plan `h3` id, so repeated "Book a live demo" links are distinguishable.
- Button emphasis: Starter `Get started` primary + demo secondary; Pro demo primary; Enterprise demo secondary.
- CSS: `repeat(3, minmax(0, 1fr))`, one column at `max-width: 1023px`; equal-height flex cards with actions pinned to the bottom; full-width CTAs.
- `App.tsx`: `<UseCases />`, `<Pricing />`, `<FinalCta />`.

### Navigation fit
A fifth link is tight at 1024–1199px. In the existing `max-width: 1199px` block, reduce `.topbar-inner` and `.topbar-nav` gaps to `--space-12` and link letter-spacing to `0.04em`. Check in a browser at 1024px; if it still does not fit, tighten action padding within `1024px–1199px`. Do not change the 1023px menu breakpoint (the resize handler in `App.tsx` depends on it).

### Hero background
`tokens.css`:

```css
--brand-primary: #2f5bff;
--brand-accent: #5b7bff;
--hero-bg: #09090b;
--hero-bg-start: rgba(47, 91, 255, 0.3);
--hero-bg-end: rgba(91, 123, 255, 0.16);
--hero-noise: url("data:image/svg+xml,...feTurbulence...");  /* < 1 KB, opacity about 0.06 */
```

`sections.css`:
- `.section-hero.has-gradient`: literal `background-color: #09090b;` then `background-color: var(--hero-bg);`, plus `isolation: isolate; overflow: hidden;`.
- `::before`: `content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;` with `background-image` layers, top to bottom: noise, `linear-gradient(90deg, ...)` dark scrim (strong left, clear right), `radial-gradient` (`--hero-bg-start`), `conic-gradient` (`--hero-bg-end`, transparent stops).
- Fade the top edge to transparent (`mask-image` and `-webkit-mask-image`) to avoid a seam under the header.
- A browser lacking `conic-gradient` drops the whole `background-image`, leaving the solid color.
- `.hero-visual { position: relative; z-index: 1; }`; give `.hero-board-frame` `box-shadow: var(--shadow-visual)`.
- Contrast: do not raise the alpha values above those listed without rechecking the hero caption (`--color-fg-subtle`), the weakest text.
- `--brand-primary` / `--brand-accent` are the source colors; the two translucent tokens are their rgba forms (`color-mix` is avoided for browser support).
- Write `#` inside the data-URI as `%23`, so the CSS hex guard does not match it.

## Blast radius

| Change | Affected | Action |
|---|---|---|
| `NAV_LINKS` (imported by App, Footer, tests) | nav and footer assertions, mobile menu href list | Update expected arrays |
| New section in `<main>` | ordered `sectionIds` and `h2` list | Insert `pricing` and its heading before contact |
| Header logo paths | logo assertions | Point header checks to color files; footer stays mono |
| Brand colors | hex allowlist over CSS and rendered SVGs; `tokens.css` must-not-contain `#2f5bff` | Allow the two brand hexes **only** in `tokens.css` and `*-color.svg`; all other files keep the mono list |
| Gradient | `sections.css` must-not-contain `radial-gradient` | Replace with: gradients appear only in `.section-hero` rules |
| New assets | `tests/project-setup.test.ts` asset list | Add both files and the ≤ 50 KB check |

Do not delete or loosen guards beyond this table. The favicon, `board.png` hash and inline-style checks stay as they are.

## Project Structure

```text
public/assets/brand/asyncode-logo-color.svg   (new)
public/assets/brand/asyncode-mark-color.svg   (new)
src/components/Pricing.tsx                    (new)
src/components/Hero.tsx                       (add has-gradient)
src/App.tsx
src/constants/navigation.ts
src/styles/tokens.css
src/styles/sections.css
tests/landing-page-ui.test.tsx
tests/project-setup.test.ts
docs/landing-page-brief.md
```

No data model, contracts or research documents are needed.

## Verification

`npm ci && npm test && npm run typecheck && npm run build`, then a preview check at 375, 768, 1024 and 1440px (logo, nav fit, grid, hero contrast, keyboard focus) and Lighthouse above 90.
