# Feature Specification: Color logo, Pricing link and section, gradient hero background

**Feature Branch**: `249-kolorowe-logo-w-nawigacji-link-i-sekcja`  
**Created**: 2026-11-30  
**Status**: Draft  
**Input**: Feature request "Kolorowe logo w nawigacji, link i sekcja Pricing, gradientowe tło hero"

## Intentional changes to earlier rules

Feature 244 and `docs/landing-page-brief.md` require strict monochrome, no gradients and no pricing. This request explicitly overrides those rules, **only** for:

1. the header logo (color variant);
2. the hero background (brand-color gradient);
3. a new Pricing section with price placeholders.

Everything else stays monochrome, including the footer logo, favicon, buttons and cards. This supersedes the matching parts of 244 FR-012. The brief and the tests that encode the old rules are updated as part of this feature.

## User Scenarios & Testing

### User Story 1 - Recognise the brand in the header (Priority: P2)

A visitor sees the color asyncode.ai logo in the top bar on any screen size, at the top of the page and while scrolled.

**Independent Test**: Render the page and check both header images (source, size, alt), the brand link label, and the scrolled-state style.

**Acceptance Scenarios**:

1. **Given** a viewport of 640px or wider, **When** the page loads, **Then** the header shows `/assets/brand/asyncode-logo-color.svg` at 155×28.
2. **Given** a viewport narrower than 640px, **When** the page loads, **Then** the header shows `/assets/brand/asyncode-mark-color.svg` at 23×28.
3. **Given** the page is scrolled past 80px, **When** `topbar.is-scrolled` applies, **Then** the logo stays readable, helped by a subtle CSS drop-shadow.

### User Story 2 - Compare plans and pick a next step (Priority: P1)

A visitor selects "Pricing" in the navigation, reaches the section, compares three plans and requests a demo or opens the panel.

**Independent Test**: Check the nav link, section position, three plan cards, CTA destinations and responsive grid.

**Acceptance Scenarios**:

1. **Given** the top bar or mobile menu, **When** the visitor activates `Pricing` (after `Capabilities`), **Then** the page moves to `#pricing` with the heading clear of the sticky header, and an open mobile menu closes.
2. **Given** the Pricing section, **When** it renders, **Then** Starter, Pro and Enterprise each show a name, value statement, 4–6 points, a price placeholder and `Book a live demo` linking to `#contact`.
3. **Given** the Starter card, **When** the visitor activates `Get started`, **Then** `https://panel.asyncode.ai` opens in the same tab.
4. **Given** a viewport below 1024px, **Then** cards stack in one column; at 1024px and above they form three columns.
5. **Given** keyboard use, **When** the visitor tabs through the section, **Then** every CTA shows a visible focus indicator.

### User Story 3 - See a distinctive, readable hero (Priority: P3)

A visitor sees a layered brand-color background behind the hero while all text and the board image stay clear.

**Independent Test**: Check the `has-gradient` class, CSS layers, solid fallback, and unchanged hero content.

**Acceptance Scenarios**:

1. **Given** a modern browser, **Then** the hero shows noise, radial and conic gradient layers with a left-to-right scrim.
2. **Given** a browser that cannot parse the gradient layers, **Then** the hero shows a solid dark color.
3. **Given** any motion preference, **Then** the background is static.
4. **Given** the gradient, **Then** hero text keeps at least 4.5:1 contrast and the board frame sits above the background.

### Edge Cases

- Five nav links must fit between 1024px and 1199px without wrapping, clipping or horizontal overflow.
- Pricing cards and CTAs must not overflow at 375px.
- The footer reuses `NAV_LINKS`, so it also gains `Pricing`.
- The hero background must not intercept pointer events or leave a hard seam under the unscrolled top bar.

## Requirements

### Functional Requirements

- **FR-001**: Add `public/assets/brand/asyncode-logo-color.svg` and `asyncode-mark-color.svg`: dark-background variants (white with `#5B7BFF` accent). Combined size ≤ 50 KB.
- **FR-002**: The header MUST use the color files at 155×28 and 23×28, keeping `alt="asyncode.ai"`, `aria-label="asyncode.ai home"` and the current menu toggle behaviour.
- **FR-003**: Logo readability effects MUST be CSS only (variable-driven `drop-shadow` on the brand container); SVG files carry no effects.
- **FR-004**: `NAV_LINKS` order MUST be: How it works, Capabilities, **Pricing** (`#pricing`), Comparison, Use cases.
- **FR-005**: A `Pricing` section (`id="pricing"`) MUST sit between Use Cases and the Final CTA, as a region labelled by its `h2` (`role="region"`, `aria-labelledby="pricing-heading"`).
- **FR-006**: Pricing MUST use the copy below. Prices are non-numeric placeholders.
- **FR-007**: CTAs MUST be native links (`<a href>`). Do **not** add `role="button"`: these navigate, so link semantics are correct.
- **FR-008**: The plan grid MUST be one column below 1024px and three columns from 1024px.
- **FR-009**: The hero section MUST carry `has-gradient` and layer noise (inline data-URI), radial and conic gradients on a `::before` pseudo-element over a solid fallback color.
- **FR-010**: Colors MUST come from CSS variables: `--brand-primary`, `--brand-accent`, `--hero-bg`, `--hero-bg-start`, `--hero-bg-end`. Brand hex values live only in `tokens.css`.
- **FR-011**: No animation and no new dependencies.
- **FR-012**: Text contrast MUST meet WCAG AA (4.5:1 for normal text) in the hero and Pricing.
- **FR-013**: Automated tests MUST cover the Pricing link, section, plans and CTAs, color logos and hero class, with no regression elsewhere. Typecheck and build MUST pass.

### Pricing copy (canonical)

- Eyebrow: `PRICING`
- H2: `Plans for every stage of your backlog.`
- Lead: `Start with one repository, scale to a whole portfolio. Final pricing will be announced.`

| Plan | Value statement | Points | Price placeholder | CTAs |
|---|---|---|---|---|
| Starter | `Try the async pipeline on your own repository. Built for a first project and well-scoped tickets.` | `Spec, plan and task artifacts before code`; `Isolated git worktree per feature`; `Pull Requests ready for your review`; `Token and cost telemetry per step` | `Price TBA` | `Get started`, `Book a live demo` |
| Pro | `For product teams clearing a real backlog in parallel. Adds deeper verification before merge.` | `Parallel tickets across isolated worktrees`; `Cross-model Code Review with fix loops`; `Visual UI audit and per-branch previews`; `Complexity-based multi-LLM routing`; `Code Graph and blast-radius awareness` | `Price TBA` | `Book a live demo` |
| Enterprise | `For agencies and organizations running many codebases. Built around isolation and access control.` | `Strict organization and project isolation`; `Role-based access control`; `Encrypted secrets`; `Epic splitting for multi-module requests`; `Per-project CLI-first execution with API fallback` | `Custom` | `Book a live demo` |

### Key Entities

- **Pricing plan**: id, name, value statement, 4–6 points, price placeholder, ordered CTA list.
- **Navigation link**: existing `NavLinkItem` (href, label).

## Success Criteria

- **SC-001**: Both color logos render at the stated sizes; asset total ≤ 50 KB.
- **SC-002**: `Pricing` appears in the top bar and resolves to exactly one `#pricing` section.
- **SC-003**: Exactly three plan cards; four `#contact`-or-panel links in total (3 demo + 1 get started).
- **SC-004**: No horizontal overflow at 375, 768, 1024 and 1440px.
- **SC-005**: `npm test`, `npm run typecheck` and `npm run build` pass.
- **SC-006**: Lighthouse Performance, Best Practices and Accessibility each stay above 90.

## Assumptions

- No new brand artwork was supplied. The color files are copies of the existing `asyncode-logo-white.svg` and `asyncode-mark-white.svg`, which already are the color-on-dark variants. (`asyncode-logo.svg` has a near-black stroke that would vanish on the dark header.)
- Plan packaging (which capability sits in which tier) is a draft proposal for the product owner to confirm. Points use only capabilities listed in the brief; no limits, SLAs or prices are invented.
- "E2E/UI test" is met with the existing Vitest + jsdom suite. jsdom cannot scroll, so the test checks the anchor contract; scrolling is native.
- `.is-scrolled` hero modifiers and animation were optional in the request and are left out.
- New UI copy is English, matching the site.
