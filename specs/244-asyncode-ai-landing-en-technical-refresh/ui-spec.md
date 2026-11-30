# UI/UX Design Contract — asyncode.ai EN Technical Refresh

**Feature branch:** `244-asyncode-ai-landing-en-technical-refresh`  
**Role:** UI/UX Designer (`cli:opus-5-5` per feature policy)  
**Status:** Ready for implementation  
**Source of truth:** `docs/landing-page-brief.md`, with this contract defining presentation and interaction behavior.

## 1. Design intent

Create an engineering-credible, static product landing page that explains asyncode.ai as an asynchronous, auditable spec-to-PR pipeline. Use the current React SPA and its component ownership, CSS tokens, and spacing scale as the foundation. The visual language is monochrome editorial: strong type hierarchy, generous whitespace, crisp rules, restrained surfaces, and authentic repository/product artifacts.

### Non-negotiable visual rules

- Use only the brief's monochrome colors: `#000000`, `#09090B`, `#18181B`, `#27272A`, `#71717A`, `#E4E4E7`, `#F4F4F5`, and `#FFFFFF` (plus alpha versions of these neutrals).
- Remove the existing blue accent and blue radial glows from the visual system for this feature. Focus indicators must also be monochrome and clearly visible.
- Do not introduce gradients, neon, colorful status treatments, decorative stock art, fake logos, testimonials, or invented metrics.
- Preserve existing CSS variables/components where useful, adjusting tokens in `src/styles/tokens.css` and styles in `src/styles/sections.css` / `src/styles/globals.css` rather than creating a competing design system.
- Use existing system sans stack for headings and body; use `ui-monospace` for technical tokens, provider names, step numbers, branches, and cost labels. Use `font-variant-numeric: tabular-nums` for numeric telemetry.
- Use 1px borders and the established 4px/8px spacing rhythm. Keep card radii restrained and consistent with existing tokens.

## 2. Page structure and anchor contract

Use semantic landmarks: one `<header>`, one `<main>`, ordered `<section>` elements, and one `<footer>`. There must be exactly one H1. Preserve the skip link and mobile navigation accessibility.

| Order | Section | Anchor | Content contract |
|---|---|---|---|
| 0 | Sticky navigation | — | Brand, `How it works`, `Capabilities`, `Comparison`, `Use cases`, one demo/access CTA, persistent `Log in` link |
| 1 | Hero | `#hero` | Brief's H1 and description, two CTAs, five-item architecture strip, supplied `board.png` visual |
| 2 | The Shift | `#shift` | Synchronous tools vs asynchronous factory, two balanced contrast columns |
| 3 | Capabilities / USP | `#capabilities` | Exactly eight grounded differentiator cards |
| 4 | How it works | `#how` | Four numbered pipeline stages, Architect → Designer → Developer → Reviewer roles clearly represented |
| 4B | Multi-LLM & Cost Control | `#multi-llm` | Four mechanism blocks: vendor choice, 10-level routing, escalation/2-loop cap, KV-cache and CLI-first hybrid |
| 5 | Product Showcase | `#showcase` | Product visual with accurate caption and four telemetry/lifecycle callouts grounded in shipped capabilities |
| 6 | Comparison | `#comparison` | Accessible comparison of the four tool categories and seven capability rows from the brief |
| 7 | Use Cases | `#use-cases` | Three audience cards: agencies, SaaS teams, founders/CTOs |
| 8 | Final CTA | `#contact` | Brief's CTA heading/body, demo CTA, secondary sample workflow/contact action |
| 9 | Footer + livechat | Footer | Brand line, repeated section links, real social destinations/icons, 2026 copyright, inert chat FAB |

`src/constants/navigation.ts` remains the canonical source for the four section links and should be consumed by both top navigation and footer. Anchor names must match the contract exactly; navigation and hero CTA links must point to sections that exist.

## 3. Visual composition

### Navigation

- Sticky top bar, 64px token height, initially transparent and dark/translucent with a 1px neutral border when scrolled, matching existing behavior.
- Desktop order: wordmark, four anchor links, secondary `Log in`, one primary `Book a live demo` CTA (or `Request access` if the product flow uses that copy consistently).
- `Log in` is a persistent, plainly visible link to `https://panel.asyncode.ai`, opening in the same tab (no `target="_blank"`).
- Mobile menu stays keyboard operable, exposes `aria-expanded` and `aria-controls`, closes after selecting an anchor, and includes both login and CTA actions. All touch targets should be at least 44px high.

### Hero

- At desktop, use two columns with text left and the supplied visual right; stack at tablet/mobile with text first. Keep content within the shared max-width container.
- Eyebrow: `AUTONOMOUS SPEC-TO-PR ORCHESTRATION` in small uppercase monospace.
- H1, preserving the two-part line break where space allows: “Stop babysitting AI in your IDE. Delegate tickets. Ship reviewed PRs.”
- Preserve the brief's technical subheadline and avoid rewriting factual claims. Text measure target: 48–65ch.
- Primary CTA: `See it on your backlog`, linked to the final CTA/contact anchor. Secondary CTA: `Explore the pipeline`, linked to `#how`.
- Place the five architecture strip items below CTAs. On narrow screens, allow wrapping into a vertical/2-column list; never keep a non-wrapping horizontal strip.
- Use the supplied `public/assets/img/asyncode-logo-board.png` as the required hero visual. Inspection shows it is a brand identity board (logo variants, mark concept, palette), not a product dashboard. Give it a truthful alt such as `asyncode.ai brand board with logo variations and monochrome palette`; do not call it a dashboard or imply it depicts live task telemetry. Use a concise caption that identifies it as the provided brand board.

### Content sections

- Alternate section surfaces subtly among page black and near-black neutral surfaces. Use borders to separate surfaces; do not rely on color alone.
- The Shift: two equal columns on desktop, stacked on narrow screens; label each column and ensure the asyncode column remains readable without using a colored success treatment.
- Capabilities: eight cards in a responsive 4-column desktop grid where room allows, 2 columns tablet, 1 column mobile. Cards use a restrained monochrome icon, title, concise body; icons are decorative (`aria-hidden="true"`). Required topics: four-role pipeline; cross-model review and automated fixes; Code Graph/blast radius; visual audit and branch previews; multi-LLM and cost control; worktree isolation/epic splitting; product/tech/client collaboration; isolation/RBAC/cost transparency.
- How it works: four ordered steps (01–04), responsive 4/2/1-column cards. Explain connect/delegate; architecture and spec/UI contract; parallel implementation; visual audit, cross-model review and merge. Make the four roles explicit in the section header, a role strip, or stage content.
- Multi-LLM: four compact blocks with monospace eyebrow labels. Include the exact concepts `10-level complexity scale`, `two failed fix loops` leading to `awaiting_user_input`, cacheable static prefixes/KV-cache, and optional `cli:openai` / `cli:anthropic` with API fallback. Avoid implying the landing's own Designer setting (`cli:opus-5-5`) is a customer feature.
- Showcase: use `board.png` only as a brand visual if reused; do not place telemetry callout leader lines over unrelated logo artwork. Prefer four separate text callout cards for Lifecycle Timeline, Live Agent Stream, Cross-Model Verdict, and Token & Cost Ledger. Only make claims represented by the brief and product implementation.
- Comparison: use a semantic HTML table with `<caption>`, `<thead>`, `<th scope="col">` and row headers. At mobile widths, contain it in a labeled horizontal-scroll region (`tabindex="0"`, accessible name) or reflow it into labeled comparison cards; page itself must not overflow. Do not make “yes/no” dependent on color alone.
- Use Cases: three cards with concise copy, stack on mobile, no fabricated customer examples.
- Final CTA: visually distinct neutral surface/border; one primary CTA only. Secondary action is ghost/text style. A demo/contact destination may be a section anchor or `mailto:` and must not call an API.

## 4. Components, hierarchy, and CTA behavior

- Reuse/refactor `Hero`, `HowItWorks`, `USP`, `ProductVisuals`, `LiveChatFab`, `Footer`, `App`, and `NAV_LINKS`. Add focused components for new sections as planned in `specs/244-asyncode-ai-landing-en-technical-refresh/plan.md`.
- Each viewport section should have one visually primary action at most. Top bar primary CTA, hero primary CTA, and final CTA primary are allowed as separate section-level actions. Secondary links use outline/ghost styling.
- Destructive actions do not apply to this informational page.
- Avoid interactive-looking cards that do not navigate or act. Static cards should remain semantic list items/articles.
- Smooth anchor scrolling is enabled, with `scroll-margin-top` accounting for the sticky header; `prefers-reduced-motion: reduce` disables smooth movement and decorative transitions.

## 5. Accessibility, responsiveness, and runtime states

### Accessibility

- English (US) UI copy throughout, including skip link, mobile menu labels, image alternative text, and footer.
- Exactly one H1, logical H2/H3 nesting, semantic header/nav/main/section/footer, and no skipped heading levels for visual styling.
- Visible `:focus-visible` ring with strong neutral contrast, never removed. Keep keyboard navigation usable in mobile menu and comparison overflow region.
- Give all icon-only buttons/links accessible names. Decorative SVGs use `aria-hidden="true"`; meaningful graphics need useful alt text. Social links need explicit platform names and valid destinations.
- Meet WCAG AA contrast for normal text and controls against each monochrome surface. Do not use subtle gray for essential text or borders that communicate control boundaries.
- Livechat FAB has `aria-label="Live chat (coming soon)"`, visible tooltip `Live chat coming soon`, is inert/disabled in semantics without appearing unavailable to assistive tech, and makes no network request.

### Responsive behavior

- Verify at 375px, 390px, 768px, 1024px, 1440px and wider: no page-level horizontal overflow, overlap, clipped CTA or inaccessible menu.
- Use CSS grid/flex with `minmax(0, 1fr)`, `min-width: 0`, wrapping and `overflow-wrap` for long tokens. Mono architecture items and table content must wrap or scroll within their own region.
- Board image scales to container width with intrinsic aspect ratio. Do not use fixed pixel widths that exceed the viewport.
- Keep FAB away from the viewport edge and mobile safe area; ensure it does not cover the final CTA or footer controls.

### Four-state interaction rule

This is a static informational landing page: do not invent loading, empty, validation, or failure states for static sections or inert controls. For any asynchronous/form behavior introduced during implementation, define all applicable states before adding it. The approved design has no form submission or backend action. Anchors, same-tab login, and `mailto:` are synchronous navigation behaviors; the livechat control is a clearly labeled inert placeholder. Images should have a stable intrinsic-size fallback and truthful alt text if asset loading fails.

## 6. Copy and factual safeguards

- `docs/landing-page-brief.md` is the canonical copy source; preserve its section sequence and technical claims. Minor copy tightening is allowed only for fit and must not change meaning.
- Keep the headline, sections, four-step pipeline, eight differentiators, four cost mechanisms, comparison rows, three use cases, final CTA, and footer content specified above.
- No backend hooks or chat scripts. No invented logos, testimonials, counts, pricing, or performance metrics.
- The brief's “wastes 60–75%” statement is quantitatively specific but unsupported in the repository and conflicts with the no-invented-metrics guardrail. Omit that percentage unless it is substantiated; retain the non-quantified cost-control message.
- Do not overstate what `board.png` shows. The currently supplied asset depicts brand identity. Product showcase callouts may describe system capabilities but must not visually attribute them to that image.
- Footer social links must point only to verified official asyncode.ai profiles. Reuse the existing LinkedIn icon; include GitHub or X only if a real official destination exists. Do not ship placeholder `#` social links.

## 7. Review acceptance checklist

- [ ] All visible copy is English and sections/anchors follow the brief.
- [ ] Exactly one H1; semantic landmarks and all nav destinations are valid.
- [ ] Login remains visible in desktop/mobile navigation and points to `https://panel.asyncode.ai` in the same tab.
- [ ] Strictly monochrome colors throughout, including focus state, image frame, icons, and hover states; no blue tokens or gradients remain in active styles.
- [ ] Hero uses supplied board with truthful alt and caption; architecture strip wraps at mobile.
- [ ] Four-role pipeline, four workflow steps, eight capability cards and four cost blocks are represented.
- [ ] Comparison is understandable with keyboard and screen reader at mobile widths.
- [ ] CTA hierarchy is clear; all destinations are functional static anchors or approved mailto links.
- [ ] Livechat FAB and tooltip are accessible, inert, and network-free.
- [ ] Layout has no overflow at 375px–1440px+, focus is visible, and reduced motion is honored.
- [ ] No unsupported numeric savings claims or fake social proof.
- [ ] Designer provider is `cli:opus-5-5`; reviewer is from a different model family than each Developer; no more than two automated fix loops.
