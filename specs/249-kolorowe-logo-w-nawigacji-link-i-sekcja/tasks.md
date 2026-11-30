# Tasks: Color logo, Pricing, gradient hero

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)  
**Tests**: required by FR-013. Run `npm ci` once before the first test run.

`[P]` = can run in parallel with other `[P]` tasks of the same phase (different files).

## Phase 1: Foundation

- [X] T001 [P] [US1] [C:1] **Color logo assets**: Copy `public/assets/brand/asyncode-logo-white.svg` to `public/assets/brand/asyncode-logo-color.svg` and `public/assets/brand/asyncode-mark-white.svg` to `public/assets/brand/asyncode-mark-color.svg`, unmodified.
- [X] T002 [P] [US3] [C:2] **Design tokens**: In `src/styles/tokens.css` add brand, hero, noise and logo-shadow variables from plan.md.

## Phase 2: User Story 2 - Pricing (P1, MVP)

- [ ] T003 [P] [US2] [C:4] **Pricing component**: Create `src/components/Pricing.tsx` with the typed `PRICING_PLANS` data and markup per spec.md copy and plan.md (region, headings, CTAs, `aria-describedby`, reused `StrokeIcon`).
- [X] T004 [P] [US2] [C:1] **Navigation entry**: In `src/constants/navigation.ts` add `{ href: '#pricing', label: 'Pricing' }` after Capabilities.
- [ ] T005 [US2] [C:2] **Mount section**: In `src/App.tsx` import `Pricing` and render it between `<UseCases />` and `<FinalCta />`.
- [ ] T006 [US2] [C:4] **Pricing and nav styles**: In `src/styles/sections.css` add the grid and card styles (1 column below 1024px, 3 from 1024px) and tighten the 1024–1199px top bar so five links fit.
- [ ] T007 [US2] [C:4] **Pricing tests**: In `tests/landing-page-ui.test.tsx` update nav, footer, mobile menu, section order and `h2` expectations; assert the top bar link targets `#pricing`, clicking it closes the mobile menu, the region labelling, 3 plans with 4–6 points, price placeholders and CTA destinations.

## Phase 3: User Story 1 - Color logo (P2)

- [ ] T008 [US1] [C:2] **Header logo**: In `src/App.tsx` switch both `src` values to the color files (keep alt, sizes, labels, toggle) and in `src/styles/sections.css` apply the drop-shadow variables to `.topbar-brand`, including `.is-scrolled`.
- [ ] T009 [US1] [C:4] **Logo tests and color guards**: In `tests/landing-page-ui.test.tsx` assert the color header logos (footer stays mono) and scope the brand hex allowance to `tokens.css` and `*-color.svg`; in `tests/project-setup.test.ts` add both assets and assert their combined size is ≤ 50 KB.

## Phase 4: User Story 3 - Hero background (P3)

- [ ] T010 [US3] [C:4] **Gradient background**: Add `has-gradient` to the section in `src/components/Hero.tsx`; in `src/styles/sections.css` add the fallback color, `::before` layers, top-edge mask and `.hero-visual` stacking and frame per plan.md. No animation.
- [ ] T011 [US3] [C:3] **Hero tests**: In `tests/landing-page-ui.test.tsx` assert `.section-hero.has-gradient`, the solid fallback and gradient layers in CSS, no animation in those rules, gradients limited to hero rules (replacing the `radial-gradient` ban); existing hero content assertions stay unchanged.

## Phase 5: Polish

- [ ] T012 [P] [US3] [C:2] **Update brief**: In `docs/landing-page-brief.md` record the color header logo and hero gradient exceptions, the Pricing nav link and section, and that prices stay placeholders until confirmed.
- [ ] T013 [US2] [C:3] **Final verification**: Run `npm test`, `npm run typecheck`, `npm run build`; preview at 375, 768, 1024 and 1440px (logo, nav fit, grid, contrast, focus, anchor offset) and run Lighthouse (> 90). Report any check that could not be run.

## Dependencies

- T001 before T008; T002 before T008 and T010.
- T003 before T005; T004 and T005 before T007.
- T005–T011 share `App.tsx`, `sections.css` or the test file: run them in order.
- T013 last.

## Strategy

MVP is Phase 2. The logo and hero stories are independent increments, each shipped with its own test updates. Run the full suite after T009 and T011, as old guards fail until their test task is done.
