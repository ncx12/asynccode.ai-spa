# Feature Specification: asyncode.ai English Technical Landing Refresh

**Feature Branch**: `244-asyncode-ai-landing-en-technical-refresh`  
**Created**: 2026-11-30  
**Status**: Draft  
**Input**: User description: Refresh the public asyncode.ai SPA to the English engineering-credible Sections 0–9 in `docs/landing-page-brief.md`, enforce Designer provider `cli:opus-5-5`, and add persistent login to `https://panel.asyncode.ai`.

## User Scenarios & Testing

### User Story 1 - Understand the async software factory (Priority: P1)

A software engineering leader visits the landing page, understands how Asyncode differs from synchronous IDE tools, sees the four-role pipeline and cost controls, and can navigate directly to the relevant sections or begin a demo/access request.

**Why this priority**: The landing page must explain the core value and provide the primary route to conversion before supporting detail can help.

**Independent Test**: Render the public page and verify the English navigation, single hero H1, architecture strip, The Shift, eight capability cards, four workflow stages, Multi-LLM mechanisms, demo/access CTA, and persistent same-tab login link. Follow each anchor and confirm it reaches the corresponding section.

**Acceptance Scenarios**:

1. **Given** a visitor opens the landing page, **When** the initial view is rendered, **Then** the page presents the approved English hero headline, supporting copy, board visual with useful alternative text, architecture strip, primary and secondary CTAs, and a `Log in` link to `https://panel.asyncode.ai` that opens in the same tab.
2. **Given** a visitor selects a navigation link or in-page CTA, **When** the link is activated by pointer or keyboard, **Then** it scrolls to the named section and retains a visible keyboard focus indicator.
3. **Given** a visitor reads the explanatory content, **When** they reach The Shift, Capabilities, How It Works, and Multi-LLM & Cost Control, **Then** they find the brief's synchronous/asynchronous contrast, eight distinct strengths, four specified role stages, and all four cost mechanism labels without unsupported changes to claims.

### User Story 2 - Inspect product proof and fit (Priority: P2)

A prospective customer evaluates real product mechanisms and determines whether the factory fits their team by reviewing the product showcase, comparison, and use cases.

**Why this priority**: Concrete artifacts and comparison let technical buyers evaluate the product after understanding the core workflow.

**Independent Test**: Verify a page build containing the product showcase with four annotated mechanisms and credibility note, all seven comparison rows and four comparison columns, and three distinct use-case cards with their stated audience and purpose.

**Acceptance Scenarios**:

1. **Given** a visitor reaches Product Showcase, **When** they inspect the section, **Then** the `board.png` visual is described as product telemetry and the four lifecycle, live stream, review verdict, and token/cost callouts are present.
2. **Given** a visitor compares alternatives, **When** they reach Comparison, **Then** IDE Copilots, Black-Box Cloud Agents, PR Review Bots, and asyncode.ai are compared across the seven capabilities defined by the brief.
3. **Given** a visitor reaches Use Cases, **When** they scan the section, **Then** Software Houses & Agencies, SaaS Product Teams (5–50), and Technical Founders & CTOs each have a clear, brief-grounded description.

### User Story 3 - Complete a conversion path and use the page accessibly (Priority: P1)

A visitor can request a demo/access, reach the persistent panel login, navigate a responsive page with assistive technology or keyboard, and find footer resources and a non-functional livechat affordance.

**Why this priority**: Conversion links and usable navigation are essential public landing behavior, including on small screens and for keyboard users.

**Independent Test**: At viewport widths from 375px through 1440px+, inspect navigation, final CTA, footer and livechat; verify anchors/links, semantic landmarks, one H1, focus visibility, image alternatives, reduced-motion behavior, and no horizontal overflow. Confirm the livechat element makes no network request and has the exact accessible label and tooltip.

**Acceptance Scenarios**:

1. **Given** a visitor opens the mobile or desktop page, **When** they use the top navigation, **Then** the links are `How it works`, `Capabilities`, `Comparison`, and `Use cases`, the primary CTA is `Book a live demo` or `Request access`, and `Log in` remains available and targets the panel URL in the same tab.
2. **Given** a visitor reaches the page footer, **When** they inspect the final conversion area, **Then** the specified headline/body, `Book a live demo`, secondary `View sample workflow` or `Contact us`, brief-matching footer links, social links with accessible names, and 2026 copyright are present.
3. **Given** a visitor encounters the floating livechat placeholder, **When** they focus or hover it, **Then** it exposes `aria-label="Live chat (coming soon)"` and tooltip `Live chat coming soon`, remains a non-functional placeholder, and does not initialize a backend or third-party chat integration.
4. **Given** an implementation is handed to the design and engineering roles, **When** UI design work begins, **Then** the UI/UX Designer is selected through local CLI with provider key `cli:opus-5-5` (or equivalent exact Opus 5.5 key); review uses a different LLM family from every Developer used, and automated fix loops stop after at most two iterations before pausing for user input.

### Edge Cases

- At 375px and at 1440px+, long mono tokens, the comparison matrix, and architecture strip must wrap or reflow without horizontal page overflow.
- If an image cannot load, its alternative text and surrounding content remain understandable; the board must not be mislabeled as a live dashboard if the supplied asset is not a dashboard screenshot.
- Reduced-motion preference disables nonessential movement while retaining anchor navigation and all content.
- The conversion CTA may use a static anchor or a mailto action; the feature must not imply a working form or backend endpoint.
- A social destination may be included only when a real URL exists; do not invent an account or use a dead placeholder link.
- Preview host handling must allow `*.asyncode.dev` while the page remains a static frontend without backend dependencies.
- Treat the brief as the approved copy source, while respecting its factual guardrail against invented metrics, customer logos, testimonials, pricing, or unsupported outcomes.

## Requirements

### Functional Requirements

- **FR-001**: The public landing content MUST be English (US) and follow Sections 0–9 of `docs/landing-page-brief.md`, preserving technical meaning and only tightening wording where layout requires it.
- **FR-002**: The page MUST provide a brand header with `How it works`, `Capabilities`, `Comparison`, and `Use cases` anchor links, a brief-approved primary CTA, smooth in-page navigation, and a persistent `Log in` link to `https://panel.asyncode.ai` opening in the same tab.
- **FR-003**: The hero MUST use the brief's primary headline and supporting value proposition, the supplied `board.png` with descriptive alt text, both specified hero actions, and all five architecture-strip items.
- **FR-004**: The page MUST explain The Shift with the brief's synchronous-tool and asynchronous-factory contrast, without adding unsupported factual claims.
- **FR-005**: Capabilities MUST contain eight distinct cards covering the four-role pipeline, cross-model review and bounded fixes, Code Graph/blast-radius awareness, visual audit/previews, multi-LLM cost optimization, worktree isolation/epic splitting, product/technical stakeholder intake, and isolation/RBAC/cost transparency.
- **FR-006**: How It Works MUST present the four numbered stages and role progression specified by the brief, including repository delegation, architecture/spec/UI contract, isolated parallel implementation, and visual audit/cross-model review/merge.
- **FR-007**: A dedicated Multi-LLM & Cost Control section MUST include vendor choice across Claude, OpenAI, and Gemini; 10-level complexity routing; tiered escalation and a maximum of two automated fix loops before `awaiting_user_input`; cacheable static prefixes/KV-cache; and optional `cli:openai` / `cli:anthropic` execution with API fallback and cost visibility.
- **FR-008**: Product Showcase MUST include the supplied `board.png` and four callouts for lifecycle timeline, live agent stream, cross-model verdict, and token/cost ledger, plus the brief's credibility note.
- **FR-009**: Comparison MUST compare IDE Copilots, Black-Box Cloud Agents, PR Review Bots, and asyncode.ai using the seven capabilities in the brief.
- **FR-010**: Use Cases MUST provide the three audiences and descriptions in the brief; Final CTA MUST provide its headline, body, and two static/no-backend actions.
- **FR-011**: Footer MUST provide the monochrome brand, tagline, matching section navigation, real social destinations with accessible names, and `© 2026 asyncode.ai. All rights reserved.` A floating livechat placeholder MUST show the exact accessible label and tooltip specified above and make no network calls.
- **FR-012**: The experience MUST use the brief's strictly monochrome palette, grotesque sans/monospace typography pairing, crisp 1px borders, and subtle hover/focus micro-interactions. No gradients, neon colors, fabricated logos, metrics, testimonials, pricing, or other unsupported claims may be introduced.
- **FR-013**: The page MUST use semantic landmarks, exactly one H1, keyboard-operable links and controls, visible focus states, descriptive alt text, reduced-motion support, and responsive layouts from 375px through 1440px+ without horizontal overflow.
- **FR-014**: The Vite preview MUST accept `*.asyncode.dev` preview hosts; the site MUST remain a fully static SPA with no backend hooks.
- **FR-015**: UI design MUST be performed by the local CLI Designer configured as `cli:opus-5-5` or its exact equivalent. The Reviewer MUST come from a different LLM family than all Developers used; automated review/fix cycles MUST be capped at two, then pause for user input.
- **FR-016**: Landing page tests MUST assert the hero H1, How it works anchor, panel login URL, USP/Capabilities and Comparison headings, Multi-LLM labels, and the specified accessibility landmarks and interactions. The production Vite build MUST pass.

### Key Entities

- **Landing section**: A named, anchored content region in the English visitor journey, with its canonical heading and brief-defined content.
- **Navigation action**: A top-bar or footer anchor/CTA with a visible label, destination, and keyboard-accessible behavior.
- **Product proof artifact**: Supplied board visual and its four callouts describing lifecycle, agent activity, review, and cost telemetry.
- **Agent role**: Architect, Designer, Developer, or Reviewer with the workflow responsibilities and provider-family constraints in the brief.

## Success Criteria

### Measurable Outcomes

- **SC-001**: All 10 numbered landing sections from the brief are represented in English, with the required subsections and copy mechanisms present.
- **SC-002**: A rendered page exposes exactly one H1, all four required navigation anchors, the panel login URL, and the primary and secondary CTA actions.
- **SC-003**: The page contains exactly eight capability cards, four workflow stages, four Multi-LLM mechanism blocks, four product showcase callouts, seven comparison rows, and three use-case cards.
- **SC-004**: At viewport widths 375px, 768px, 1024px, and 1440px, the document has no horizontal overflow and all primary navigation/CTA actions remain usable.
- **SC-005**: All required image alternatives, semantic landmarks, visible keyboard focus, and reduced-motion behavior are present; livechat makes zero network requests.
- **SC-006**: `vite build` completes successfully and Vite preview accepts a host under `*.asyncode.dev`.
- **SC-007**: Delivery records the Designer provider as `cli:opus-5-5` (or exact equivalent), uses a Reviewer from a different LLM family than every Developer, and performs no more than two automated fix loops.

## Assumptions

- `docs/landing-page-brief.md` is the canonical copy and product-claim reference; the supplied image is the canonical `board.png` asset already present in the public assets.
- “Capabilities” is the navigation destination for the eight-card USP grid. Existing `#usp`, `#how`, `#visuals`, and `#contact` anchors can be retained or adjusted to the exact section names as long as all links resolve.
- The site remains a static single-page React application; demo/access actions may point to a section or `mailto:` because no backend is in scope.
- This feature refreshes the existing public landing, so its current React components, navigation constants, tests, and Vite configuration are reused and extended.
- Exact 2026 footer text from the brief takes precedence over dynamic year copy for this release.
- The required designer/reviewer provider policies are execution-time agent workflow controls, not public website controls.
