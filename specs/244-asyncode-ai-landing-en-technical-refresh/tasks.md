# Tasks: asyncode.ai English Technical Landing Refresh

**Input**: Design documents in `specs/244-asyncode-ai-landing-en-technical-refresh/`  
**Prerequisites**: `plan.md`, `spec.md`  
**Organization**: Tasks are grouped by independently reviewable user story. Every task carries an independent complexity rating `[C:1]` through `[C:10]` immediately after its `[US*]` label.

## Phase 1: Shared Landing Shell — User Story 1 (Priority: P1)

**Goal**: Establish the English navigation, page composition and hero-to-pipeline narrative.

**Independent Test**: Render the page and verify the required navigation labels, same-tab panel login, hero contract, section anchors, The Shift, eight capability cards, four workflow steps and four Multi-LLM mechanisms.

- [X] T001 [P] [US1] [C:3] **Update canonical navigation labels and anchors**: Modify `src/constants/navigation.ts` to define `How it works`, `Capabilities`, `Comparison`, and `Use cases` with matching stable section IDs; keep this as the single navigation source for header and footer.
- [X] T002 [US1] [C:5] **Refactor page shell and header**: Update `src/App.tsx` to preserve skip link, semantic main/header landmarks, responsive menu behavior and smooth section navigation; add a persistent same-tab `Log in` link to `https://panel.asyncode.ai` and the approved demo/access CTA; compose the landing sections in brief order.
- [X] T003 [P] [US1] [C:4] **Rewrite English hero and architecture strip**: Update `src/components/Hero.tsx` with canonical eyebrow, H1, subheadline, both CTAs, all five mono architecture items, and supplied board image with accurate alt text; preserve eager image loading and intrinsic dimensions for the hero asset.
- [X] T004 [P] [US1] [C:4] **Add The Shift section**: Create `src/components/TheShift.tsx` with the brief's synchronous-tool vs asynchronous-factory contrast and section anchor; do not introduce claims beyond the brief.
- [X] T005 [P] [US1] [C:4] **Expand capability grid to eight cards**: Update `src/components/USP.tsx`, reusing `UspItem`, `UspIcon`, and existing icon conventions; cover the eight differentiators in FR-005 and set the section heading/anchor to Capabilities.
- [X] T006 [P] [US1] [C:4] **Rewrite four workflow steps**: Update `src/components/HowItWorks.tsx`, reusing `ProcessStep`, with the four English stage labels/descriptions and Architect → Designer → Developer → Reviewer role flow from the brief.
- [X] T007 [P] [US1] [C:5] **Add Multi-LLM cost-control section**: Create `src/components/MultiLlmCostControl.tsx` with the four exact mechanism labels and descriptions for vendor routing, 10-level complexity, tiered escalation/two-loop cap, and cacheable prefixes/CLI-first hybrid.

## Phase 2: Product Proof and Conversion — User Story 2 (Priority: P2)

**Goal**: Give technical buyers the product evidence, alternatives comparison and use-case fit from the brief.

**Independent Test**: Verify the product visual and four callouts, all comparison columns/rows, three audience cards, final CTA content, and English footer navigation; verify social links only when official destinations are confirmed.

- [X] T008 [P] [US2] [C:4] **Refactor product showcase around supplied board**: Update `src/components/ProductVisuals.tsx` with the `FULL VISIBILITY` section, accurate board image alternative text, and callouts for lifecycle timeline, live agent stream, cross-model verdict, and token/cost ledger; include the brief credibility note only as supplied.
- [X] T009 [P] [US2] [C:5] **Build comparison matrix**: Create `src/components/Comparison.tsx` with IDE Copilots, Black-Box Cloud Agents, PR Review Bots and asyncode.ai columns and the seven brief-defined capability rows; make it readable without page-level horizontal overflow at 375px.
- [X] T010 [P] [US2] [C:4] **Build audience use-case cards**: Create `src/components/UseCases.tsx` with the three audience cards and claims grounded in the brief.
- [X] T011 [P] [US2] [C:3] **Add final conversion section**: Create `src/components/FinalCta.tsx` with the specified headline/body, `Book a live demo`, and `View sample workflow` or `Contact us`; use only a static anchor or mailto destination, with no backend form.
- [X] T012 [P] [US2] [C:3] **Refactor footer content and navigation**: Update `src/components/Footer.tsx` with the monochrome brand/tagline, shared navigation, and required copyright. This task covers implemented footer content only; it does not satisfy the separate FR-011 social-link requirement while verified destinations are unavailable.

## Phase 3: Access, Responsiveness, and Delivery Guardrails — User Story 3 (Priority: P1)

**Goal**: Deliver an accessible responsive static page and honor the designer/reviewer execution policy.

**Independent Test**: Verify the livechat exact accessible label/tooltip and zero backend wiring, focus/reduced-motion semantics, no overflow at required widths, permitted preview host, complete UI regression assertions, passing Vite build, and recorded agent provider policy.

- [X] T013 [P] [US3] [C:3] **Make livechat placeholder match brief**: Update `src/components/LiveChatFab.tsx` to use `aria-label="Live chat (coming soon)"`, tooltip `Live chat coming soon`, subtle hover/focus behavior and no click action/network integration.
- [X] T014 [US3] [C:5] **Extend existing monochrome and responsive styles**: Modify `src/styles/tokens.css`, `src/styles/globals.css`, and `src/styles/sections.css` for the brief palette, sans/mono pairing, crisp 1px borders, visible focus treatment, responsive section/table reflow from 375px to 1440px+, reduced motion and no horizontal overflow; do not introduce a second style system.
- [X] T015 [US3] [C:3] **Allow branch preview hosts**: Update `vite.config.ts` so Vite preview accepts `.asyncode.dev` subdomains while preserving the existing static build configuration.
- [X] T016 [US3] [C:4] **Update landing regression tests**: Update `tests/landing-page-ui.test.tsx` to assert the hero H1, How it works anchor, same-tab panel login, Capabilities/Comparison headings, Multi-LLM labels, section/item counts, one H1, landmarks, image alt text, livechat accessible name/tooltip, and responsive/accessibility-relevant behavior.
- [X] T017 [US3] [C:3] **Verify static build and regression suite**: Run the existing Vitest suite and `vite build`, resolve feature-caused failures, and inspect Vite preview configuration against `*.asyncode.dev`; record verification outcomes for the feature review.
- [ ] T018 [US3] [C:3] **Verify Designer and Reviewer provider policy**: Unresolved (`awaiting_user_input`). Worktree-verifiable commit SHAs (`e7aec521`, `69f7ea3b`, `33333270`..`8734a3a9`, `d45cfe3c`..`4cea897b`, `b1ae45f9`, `4b6c70c8`, `eacd5ef1`, `a897474d`) and Reviewer agent ID (`Dyn-Reviewer-1`) are audited in `specs/244-asyncode-ai-landing-en-technical-refresh/plan.md`, whereas raw CLI subprocess evidence (`cli:opus-5-5` for Designer commit `69f7ea3b` and a non-Gemini/non-Claude family for `Dyn-Reviewer-1`) resides in external SFaaS `agent_run_logs` outside this isolated worktree. The execution transcript also records three operator `kontynuuj` continuations after pauses at 5, 10, and 15 total automated fix attempts, exceeding the two-loop cap (`max_loops = 2`); halt further automated loops in `awaiting_user_input` pending external `agent_run_logs` export and owner disposition.

## Phase 4: Polish and Cross-Cutting Review — User Stories 1–3

**Goal**: Confirm factual fidelity and regressions across the integrated landing page.

**Independent Test**: Review every section against the brief and confirm no unsupported copy, placeholders, dead links, broken anchors, regressions, or persistent overflow remain.

- [X] T019 [US1] [C:3] **Audit all public copy against canonical brief**: Review `src/components/Hero.tsx`, `src/components/TheShift.tsx`, `src/components/USP.tsx`, `src/components/HowItWorks.tsx`, and `src/components/MultiLlmCostControl.tsx` against `docs/landing-page-brief.md`; remove unsupported metrics, social proof, claims, or placeholder text, including unsubstantiated percentage claims.
- [X] T020 [US2] [C:3] **Audit links, assets, and full section order**: Review `src/App.tsx`, `src/constants/navigation.ts`, `src/components/ProductVisuals.tsx`, `src/components/Comparison.tsx`, `src/components/UseCases.tsx`, `src/components/FinalCta.tsx`, and `src/components/Footer.tsx`; confirm every anchor resolves, board alt text matches the asset, no unverified social destination is rendered, and all ten numbered sections are represented. The required social-link content remains a separate external blocker under FR-011.
- [X] T021 [US3] [C:4] **Run responsive and accessibility review**: Review rendered landing behavior at 375px, 768px, 1024px, and 1440px+; check keyboard navigation/focus, reduced motion, contrast, comparison readability, single H1, landmark structure, and no horizontal page overflow; correct issues in the owning component/style files.

## Dependencies & Execution Order

- T001 precedes T002 and T012 because header/footer consume the canonical navigation.
- T003–T007 can be developed in parallel after shared section anchors are agreed; T002 integrates their exports/order.
- T008–T012 are section-level work and can run in parallel after the shared anchor contract is established.
- T013–T016 can proceed alongside section authoring when the component contract is known; T017 depends on implementation tasks completing.
- T018 is an execution policy gate before design/review delivery and is independent of frontend file edits.
- Footer social destinations (`FR-011`) remain an external acceptance blocker (`awaiting_user_input`) until official profile URLs are supplied by the product owner; never infer or invent them from the brand name. Checked 2026-11-30 across repository artifacts (`docs/landing-page-brief.md`, `index.html`, and `specs/242-landing-page-asyncode-ai-nowoczesny-onep/spec.md` where the legacy `linkedin.com/company/asyncode` URL was explicitly marked as an unconfirmed placeholder) and public web indices (`linkedin.com`, `github.com`, `x.com`, `asyncode.ai`): no verified official social profile exists, and `github.com/Asyncode` belongs to an unrelated organization (Asyncode Ltd., Ireland, `asyncode.com`), so `src/components/Footer.tsx` omits unverified social links until official `https://` URLs are provided.
- **External acceptance blocker (FR-011 / R002)**: Add verified official social destinations and accessible links/icons to `src/components/Footer.tsx` only after the product owner supplies their canonical URLs. The 2026-11-30 repository and public-index audit found no verified official profiles; the brief's LinkedIn + GitHub/X requirement is therefore still unmet. Do not mark this blocker complete or infer URLs from the brand name.
- T019–T021 require the integrated page and are final cross-cutting review tasks.

## Parallel Opportunities

- User Story 1: T003, T004, T005, T006, and T007 each own distinct component files.
- User Story 2: T008–T012 each own distinct component files (T012 also edits footer only).
- User Story 3: T013, T015, and T016 own separate files and can proceed in parallel; T014 may proceed after style entry points are confirmed.

## Implementation Strategy

1. Deliver the P1 visitor path first: shared navigation and login, English hero, shift, capabilities, workflow, and cost-control mechanisms.
2. Add product proof, comparison, audience cards and conversion/footer sections as an independent increment.
3. Complete accessibility, responsive, preview, tests/build, and provider-policy gates before review completion.
4. Run a final factual/copy audit, then cross-model review with at most two automated fix iterations.
