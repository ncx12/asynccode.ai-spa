# UI/UX Contract: Color logo, Pricing section and gradient hero

**Feature**: `249-kolorowe-logo-w-nawigacji-link-i-sekcja`  
**Status**: Draft for implementation  
**Scope**: Header branding, primary navigation, a new Pricing section and the existing Hero background.

## 1. Existing visual system

The page uses a dark, restrained enterprise style. Preserve the existing tokens and component language in `src/styles/tokens.css` and `src/styles/sections.css`:

- Canvas: `--color-bg` (`#000000`), with `--color-bg-soft` (`#09090b`) and card surfaces `--color-bg-card` (`#18181b`).
- Text: white primary text and muted gray supporting text (`--color-fg`, `--color-fg-muted`, `--color-fg-subtle`).
- Borders: fine `--color-border` lines; use the existing 8/12/16px radius tokens and 4/8px spacing scale.
- Type: existing Inter/system stack, section heading and lead styles, and established line heights.
- CTAs: reuse `.cta-btn` for a single primary action and `.cta-btn-secondary` for secondary actions. The global `:focus-visible` outline and 44px minimum target sizing apply.

Keep existing sections, footer branding, and other monochrome UI unchanged. Do not add a UI library, unrelated colors, inline styling, or animation. Brand color is limited to the requested logo and decorative hero background; source brand hues from CSS variables rather than scattering hex values.

## 2. Header and navigation

### Brand link

- Keep the existing link to `#hero`, accessible name `asyncode.ai home`, and click behavior that closes the mobile menu.
- Desktop presentation: `/assets/brand/asyncode-logo-color.svg`, intrinsic size 155×28; mobile presentation: `/assets/brand/asyncode-mark-color.svg`, intrinsic size 23×28. Keep `alt="asyncode.ai"` and explicit width/height to avoid layout shift.
- Follow the current responsive logo switch at the existing 640px breakpoint. Show only the appropriate asset at a time.
- In the scrolled or open-menu top bar, preserve legibility against the translucent dark surface. If needed, apply a subtle token-driven `filter: drop-shadow(...)` on the logo or brand link in CSS; do not alter SVG artwork. Do not add a colored badge or plate behind the mark.

### Navigation link

- Insert `Pricing` (`href="#pricing"`) immediately after `Capabilities` in the existing `NAV_LINKS` order.
- Preserve the current uppercase, letter-spaced nav treatment, link hit area, hover behavior, and sticky-header anchor offset.
- Desktop navigation and the mobile menu use the same link. Selecting it closes the mobile menu and native anchor navigation brings the section heading below the sticky top bar.
- At 1024–1199px, all five links and existing actions must fit without clipping or horizontal page overflow. Use existing responsive spacing behavior; do not reduce touch targets below 44px.

## 3. Pricing section

### Placement and semantics

- Place the section after `UseCases` and before `FinalCta` inside `<main>`.
- Use `<section id="pricing" role="region" aria-labelledby="pricing-heading">` and a unique `h2#pricing-heading`. Preserve normal document heading order and native link semantics.
- Apply the existing `.section-pad`, `.container`, `.section-header`, `.section-eyebrow`, `.section-heading`, and `.section-lead` patterns. Eyebrow: `PRICING`.

### Content hierarchy

Use concise English copy consistent with the site's current language. Canonical draft copy follows; do not add invented numerical prices, quotas, uptime promises, or contractual guarantees.

- Heading: **Plans for every stage of your backlog.**
- Lead: **Start with one repository, scale to a whole portfolio. Final pricing will be announced.**
- Three plans, in this order: Starter, Pro, Enterprise.
- Each card contains plan name, one or two sentence value description, 4–6 concise feature bullets, a clear non-numeric price placeholder, and a `Book a live demo` link to `#contact`.
- Starter also has `Get started` linking to `https://panel.asyncode.ai` in the same tab. Treat this as that card's primary CTA; its demo link is secondary. For Pro and Enterprise, the demo link is the primary CTA.
- Use one primary visual CTA per card; style additional actions as secondary. Do not assign `role="button"` to anchors.

Draft plan copy:

| Plan | Description | Included points | Price label |
| --- | --- | --- | --- |
| Starter | Try the async pipeline on your own repository. Built for a first project and well-scoped tickets. | Spec, plan and task artifacts before code; Isolated git worktree per feature; Pull Requests ready for your review; Token and cost telemetry per step | Price TBA |
| Pro | For product teams clearing a real backlog in parallel. Adds deeper verification before merge. | Parallel tickets across isolated worktrees; Cross-model Code Review with fix loops; Visual UI audit and per-branch previews; Complexity-based multi-LLM routing; Code Graph and blast-radius awareness | Price TBA |
| Enterprise | For agencies and organizations running many codebases. Built around isolation and access control. | Strict organization and project isolation; Role-based access control; Encrypted secrets; Epic splitting for multi-module requests; Per-project CLI-first execution with API fallback | Custom |

### Layout and styling

- Grid: one column below 1024px; three equal columns from 1024px. Use `minmax(0, 1fr)` and `min-width: 0` so long text and CTAs wrap safely.
- Align the card structure consistently: plan heading, description, feature list, price, then actions. Cards may stretch to equal height at desktop widths.
- Reuse dark card surfaces, subtle border, radius and spacing tokens. Do not introduce a bright pricing-card background or competing accent treatment. If one plan is emphasized, use a restrained border/surface treatment and keep a single primary CTA hierarchy.
- Lists use semantic `<ul>/<li>`; long labels wrap without clipping. Price placeholders are text and must not resemble a made-up numeric quote.
- On a 390px viewport, the page remains single-column with no horizontal overflow; actions wrap or stack with adequate spacing. Also verify 1440px desktop.

### Accessibility and interaction states

- All actions are keyboard reachable with visible `:focus-visible`; links retain meaningful names and real destinations.
- Keep normal text contrast at least 4.5:1 against each card/background surface; large text at least 3:1. Do not communicate plan emphasis or feature inclusion by color alone.
- Static content does not need loading, empty, or error states. If a future pricing action becomes asynchronous, specify pending (disabled duplicate submission), success, and actionable error/retry states before shipping it.

## 4. Hero background

- Keep the current hero copy, actions, architecture highlights, image, caption, and semantic structure unchanged. Add the requested `has-gradient` modifier to `.section-hero`.
- Keep a solid dark fallback (`--hero-bg`) on the section itself. Layer a decorative `::before` behind hero content with low-opacity noise texture, radial depth, and a restrained conic brand accent. Use variables `--brand-primary`, `--brand-accent`, `--hero-bg-start`, and `--hero-bg-end`, defined with the design tokens; avoid arbitrary inline color values.
- Prefer a small inline data-URI noise texture. The overlay is decorative (`pointer-events: none`) and must not affect text selection or layout. Add a left-to-right dark scrim where needed to keep copy legible.
- Establish a local stacking context: pseudo-element below content; `.hero-grid`, copy and `.hero-visual` above it. Preserve the existing board frame border and image clarity.
- Background is static. Do not animate the gradient, noise, or opacity; reduced-motion users receive the same static treatment.
- Ensure all text on the resulting composite background meets WCAG AA normal-text contrast (4.5:1). The design is considered incomplete if this cannot be demonstrated for the darkest and brightest portions behind the copy.

## 5. Responsive and visual review checklist

Review at **390×844** mobile and **1440×900** desktop, with intermediate widths around **640px** and **1024px**:

- Correct logo asset is visible at each breakpoint; no duplicate logo is exposed to assistive technology.
- Header remains legible at page top, when scrolled, and with the mobile menu open; menu toggle behavior and labels remain unchanged.
- Pricing is reachable from the nav, anchor heading is not obscured by the sticky header, three plans appear in the specified order, and all CTA destinations are correct.
- No clipped text, card overflow, overlapping actions, unexpected horizontal scroll, or focus indicator clipping.
- Hero gradient is visible but subordinate to content; the board image frame reads clearly above it; existing hero content remains intact.
- Check both CSS fallback and modern gradient rendering. Color contrast and keyboard focus must be evaluated on the actual rendered surfaces.

## 6. Acceptance evidence

The UI contract is satisfied when the implementation visibly matches the requirements above, the existing responsive design remains intact, the Pricing link resolves to one `#pricing` region, and the specified assets and CTAs are present. Automated UI coverage should assert the link and anchor target, plan headings and CTA destinations, logo sources and dimensions, and the hero modifier without rewriting browser-native scroll behavior as a custom interaction.
