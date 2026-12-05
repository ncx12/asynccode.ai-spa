# asyncode.ai — Landing Page Copy & Agent Implementation Brief (EN)

> **Purpose:** Single source of truth for AI agents (Architect, UI/UX Designer, Developer, Reviewer) building the public marketing landing page for **asyncode.ai**.  
> **Language of final website:** English (US).  
> **Last updated:** 2026-11-30  

---

## 1. Brand Essence & Positioning

- **Product Name:** `asyncode.ai` (lowercase wordmark in UI/logo; `Asyncode` in prose when capitalized at the start of a sentence)
- **Category:** Autonomous Spec-to-PR Orchestration Platform / *The Async Software Factory*
- **Core Thesis:** IDE copilots (Cursor, Copilot, Windsurf, terminal agents) are **synchronous** — they still require an engineer sitting at the keyboard babysitting one thread at a time. **asyncode.ai** turns software delivery into an **asynchronous, structured pipeline**: delegate a feature request in plain language (with screenshots or docs), and receive a specified, implemented, visually audited, cross-model reviewed Pull Request ready to preview and merge.
- **Core Tagline Options (Hero):**
  - Primary: **Stop babysitting AI in your IDE. Delegate tickets, ship reviewed PRs.**
  - Concise alternative: **The Async Software Factory.**
  - Descriptive subtitle: **Turn plain-language feature requests into specified, tested, cross-model reviewed Pull Requests—running asynchronously in isolated git worktrees.**

### Target Audience (ICP)
1. **Software Houses & Digital Agencies** delivering and maintaining multiple client codebases in parallel (Laravel/PHP, Next.js/React/TypeScript, Python, Go).
2. **SaaS Product Teams (5–50 people)** looking to clear backlog items (new views, bugfixes, integrations, tests, refactors) without scaling headcount linearly.
3. **Technical Founders, CTOs & Product Leads** who want to delegate from product requirements and review clean, verified PRs instead of micromanaging prompts.

### Tone of Voice
- **Engineering-credible, crisp, concrete.** Write for senior engineers, CTOs, and agency owners who immediately distrust AI hype.
- **Show mechanism, not magic.** Mention real primitives: `spec.md`, `ui-spec.md`, `git worktree`, Code Graph, cross-model review, per-branch preview environments, token & cost telemetry.
- **No fluff or fabricated claims.** Never invent fake logos, fake testimonials, fake customer counts, or unverified percentages. Only state real, shipped capabilities.

---

## 2. Visual & UX Direction for Design / Dev Agents

- **Palette:** Strict monochrome branding across the page — deep black (`#000000` / `#09090B`), crisp white (`#FFFFFF`), structural graphite/neutral grays (`#18181B`, `#27272A`, `#71717A`, `#E4E4E7`, `#F4F4F5`) — with **three explicit brand-color exceptions (`#2F5BFF` / `#5B7BFF`)**: (1) the top navigation header logo (`/assets/brand/asyncode-logo-color.svg` on desktop, `/assets/brand/asyncode-mark-color.svg` on mobile, enhanced only via CSS variable `drop-shadow` when scrolled) and (2) the decorative hero background (`.section-hero.has-gradient`, with a static `::before` layer combining subtle inline data-URI noise, a left-to-right dark scrim, and token-driven radial/conic brand accents over a `#09090B` solid fallback, topped by a subtle `::after` white SVG dot grid `--hero-dots` that slowly drifts diagonally over `28s` by default, adds CSS-only scroll parallax via `background-attachment: fixed` with a slower `56s` drift cycle `--hero-dots-speed-parallax` on desktop `(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, omits `background-attachment: fixed` below `1024px` or on `coarse` pointers, and becomes static at `opacity: 0.4` without drift or parallax under `prefers-reduced-motion: reduce`). (3) the favicon (`/favicon.svg` and `/assets/brand/asyncode-mark-white.svg`) uses a white and `#5B7BFF` mark. Everything else — including the footer logo, buttons, and cards — stays strictly monochrome.
- **Typography:** Clean geometric/grotesque sans-serif for headlines and body (`Inter` / `Geist` / system-ui fallback) paired with tabular monospace (`JetBrains Mono` / `ui-monospace`, `font-variant-numeric: tabular-nums`) for technical tokens (`spec.md`, `git worktree`, `*.asyncode.dev`, token counts, costs, branch names).
- **Layout & Craft:** Generous whitespace, sharp 1px structural borders, subtle micro-interactions (hover transitions, smooth anchor scrolling, crisp focus rings). Fully responsive from `375px` mobile through `1440px+` desktop without horizontal overflow.
- **Provided Brand Assets:** Use the color SVG header logos (`asyncode-logo-color.svg`, `asyncode-mark-color.svg`), the monochrome SVG footer logo / brand marks, and `board.png` (product dashboard / brand identity board) as authentic visuals.
- **Static SPA Architecture:** Pure frontend React static build (zero backend required; deployable directly to Vercel, Netlify, or static hosting). Include `preview: { allowedHosts: ['.asyncode.dev'] }` (or `true`) in `vite.config.ts` so preview environments work cleanly under `*.asyncode.dev`.
- **Livechat Placeholder:** Standalone floating chat trigger button in the bottom-right corner — crisp, accessible, visually integrated into the monochrome design, non-functional placeholder (no backend form/script; optionally a subtle tooltip `"Live chat coming soon"`).

---

## 3. Complete Section-by-Section Landing Page Copy (English)

Agents implementing the landing page should use the copy below as the canonical baseline. Minor tightening for rhythm or layout fit is allowed as long as all technical claims remain accurate and grounded in Section 4.

### Section 0: Top Navigation Bar
- **Brand:** `asyncode.ai` color SVG logo (`/assets/brand/asyncode-logo-color.svg` `155×28` on desktop, `/assets/brand/asyncode-mark-color.svg` `23×28` on mobile)
- **Links:** `How it works` · `Capabilities` · `Pricing` (`#pricing`) · `Comparison` · `Use cases`
- **Actions:** `Log in` (`https://panel.asyncode.ai`, same tab) + Primary CTA Button `Book a live demo` (`#contact`)

---

### Section 1: Hero
- **Background:** `.section-hero.has-gradient` — two-layer decorative background over a solid `--hero-bg` (`#09090B`) fallback: (1) a static `::before` layer combining inline data-URI noise, a left-to-right dark scrim, radial depth (`--hero-bg-start`), and a conic brand accent (`--hero-bg-end`), and (2) a `::after` layer rendering a semi-transparent white SVG dot grid (`--hero-dots`, `--hero-dots-size: 24px`, `mix-blend-mode: screen`, `opacity: 0.6`) with a 96px top fade mask that slowly drifts diagonally over a `28s` cycle (`--hero-dots-speed`), switches on desktop (`(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`) to CSS-only scroll parallax (`background-attachment: fixed`, with `transform: none` on `.section-hero.section-fade.will-animate.is-visible` so `fixed` stays effective) and a slower `56s` drift cycle (`--hero-dots-speed-parallax`), keeps the base `28s` drift without `background-attachment: fixed` below `1024px` or on `coarse` pointers, and switches to a static pattern (`animation: none`, `opacity: 0.4`, no parallax) under `prefers-reduced-motion: reduce`, maintaining ≥ 4.5:1 text contrast.
- **Eyebrow pill (mono):** `AUTONOMOUS SPEC-TO-PR ORCHESTRATION`
- **Headline (H1):**
  > Stop babysitting AI in your IDE.  
  > Delegate tickets. Ship reviewed PRs.
- **Subheadline:**
  > **asyncode.ai** is an asynchronous software factory for product and engineering teams. Describe a feature in plain language—our multi-LLM pipeline routes every step across **Claude, OpenAI, and Gemini** to balance quality and cost, writes code in an isolated `git worktree`, runs visual & cross-model code review, and delivers a merge-ready Pull Request with a live preview.
- **Primary CTA:** `See it on your backlog`
- **Secondary CTA:** `Explore the pipeline` (smooth scroll to *How it works*)
- **Compact Architecture Strip (5 inline mono items below CTAs):**
  - `Architect → Designer → Developer → Reviewer`
  - `Multi-LLM: Claude · OpenAI · Gemini`
  - `Complexity-based cost optimization`
  - `Isolated git worktrees`
  - `Per-branch *.asyncode.dev previews`
- **Hero Visual:** Framed high-contrast presentation of `board.png` (caption/label: `Live task orchestration, spec artifacts, cross-model verdicts, and exact token/cost telemetry`). On desktop (`(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`), `.hero-board-frame` applies `perspective: 1000px` and `.hero-board-img` responds to cursor movement over the Hero section with a subtle 3D tilt clamped to `±3°` (`rotateX`/`rotateY` with `translateZ(0)`, `will-change: transform`, and `240ms ease-out` transition, throttled via `requestAnimationFrame` in `useHeroTilt`), resetting smoothly on `mouseleave` and detaching via `IntersectionObserver` when the Hero section leaves the viewport; disabled on `<1024px`, `coarse` pointers, `prefers-reduced-motion: reduce`, or when `matchMedia` / `IntersectionObserver` is unavailable.

---

### Section 2: The Shift — Why Synchronous AI Hits a Ceiling
- **Section Eyebrow:** `THE PARADIGM SHIFT`
- **Heading (H2):**
  > IDE copilots speed up typing. They still bottleneck on one human per terminal.
- **Two-Column Contrast:**
  - **Column A — Synchronous AI Tools (IDE Copilots & Terminal Agents)**
    - One engineer babysits one prompt loop at a time.
    - Context drifts across long sessions; single models miss their own blind spots.
    - No specification contract before editing production files.
    - Hard to delegate from Product, QA, or CTO level without opening an IDE.
  - **Column B — Asynchronous Software Factory (`asyncode.ai`)**
    - Queue multiple tickets in parallel across isolated `git worktree` sandboxes.
    - Explicit artifacts before code: `spec.md`, `ui-spec.md`, `plan.md`, and atomic `tasks.md`.
    - Independent cross-model review catches regressions and drives automated fix loops.
    - Full visibility for both engineering and product: live streams, Q&A checkpoints, and exact cost per PR.

---

### Section 3: Core Strengths & Differentiators (USP Grid)
- **Section Eyebrow:** `BUILT FOR REAL CODEBASES`
- **Heading (H2):**
  > Not a black-box coder. An auditable engineering pipeline.
- **Subheading:**
  > Every feature moves through strict architectural roles, verifiable artifacts, and hard cost guardrails.

**8 Differentiator Cards (agents may group into a 2×4 or 2×3 + 2 featured Bento layout):**

1. **Four-Role Engineering Pipeline (`Architect → Designer → Developer → Reviewer`)**  
   No single prompt winging it. An Architect maps the repo and writes `spec.md`, `plan.md`, and `tasks.md`; a UI/UX Designer defines `ui-spec.md`; Developers implement atomic subtasks; an independent Reviewer audits the diff against strict engineering constitutions (SOLID, DRY, zero placeholders, regression tests).

2. **Cross-Model Code Review & Self-Healing Fixes**  
   Review bots only leave comments. Asyncode assigns a Reviewer from a **different LLM family** than the Developer—eliminating shared blind spots—then automatically implements every requested fix, adds missing tests, and drives the PR to `APPROVED`.

3. **Code Graph & Blast-Radius Awareness**  
   Before writing a line of code, Asyncode indexes your repository's module graph, hub files, and symbol dependencies. Architects reuse existing canonical modules instead of duplicating logic, and Reviewers inspect blast radius across dependent files.

4. **Automated Visual UI Audit & Per-Branch Previews (`*.asyncode.dev`)**  
   UI changes are verified on a running application—not just static diffs. Asyncode spins up ephemeral multi-DB environments (MySQL, PostgreSQL, SQLite, MongoDB) for automated visual review, and gives teams password-protected preview URLs (`https://<project>--<branch>.asyncode.dev`) per branch.

5. **Multi-LLM Orchestration & Aggressive Cost Optimization**  
   Never overpay by throwing one flagship model at every step—and never get locked into a single vendor. Asyncode combines **Anthropic Claude, OpenAI, and Google Gemini** through a 10-level complexity router: fast, economical models handle triage, chat, and first-pass fixes, while flagship models escalate only when real architectural complexity requires it. Cache-optimized static prefixes (KV-Cache), 2-iteration loop caps, and optional per-project CLI-first execution (`cli:openai`, `cli:anthropic`) with automatic API fallback keep token spend predictable and transparent.

6. **Parallel `git worktree` Isolation & Smart Epic Splitting**  
   Run multiple features and subtasks concurrently in the same repository without branch collisions. Complex multi-module requests are automatically evaluated and decomposed into tracked child tickets under an Epic, with lossless Git conflict resolution and optional auto-merge.

7. **Built for Product, Tech Leads & Clients Together**  
   Submit tasks in English or Polish via an interactive AI intake sidebar with screenshots and attachments. When requirements are ambiguous, agents pause cleanly (`awaiting_user_input`) to ask targeted questions—giving non-coding stakeholders full visibility into progress, diffs, and live execution streams.

8. **Project Isolation, RBAC & Full Cost Transparency**  
   Strict organization and project isolation, role-based access control, encrypted secrets, and granular per-step token and USD cost telemetry (including KV-cache hit rates and net API spend excluding subscription CLI runs).

---

### Section 4: How It Works (4-Step Process)
- **Section Eyebrow:** `WORKFLOW`
- **Heading (H2):**
  > From plain-language ticket to reviewed Pull Request in four stages.

1. **`01` — Connect Repo & Delegate**  
   Connect your GitHub, GitLab or local Git repository, set model/budget guardrails, and submit a feature request—optionally refining scope and attaching screenshots with the built-in AI intake assistant.
2. **`02` — Architecture, Spec & UI Contract**  
   Using your repository's Code Graph, the Architect generates `spec.md`, `plan.md`, and atomic `tasks.md` (plus `ui-spec.md` for UI scope). Large multi-module requests can split into an Epic automatically.
3. **`03` — Parallel Implementation in Isolated Worktrees**  
   Dynamic Developer agents execute subtasks inside dedicated `git worktree` sandboxes, running typechecks, unit/integration tests, and resolving Git conflicts automatically.
4. **`04` — Visual Audit, Cross-Model Review & Merge**  
   UI work is visually audited on a live ephemeral environment; an independent Reviewer from another LLM family audits the PR and triggers automated fixes until `APPROVED`. Preview live on `*.asyncode.dev` and merge with one click—or let auto-merge close the loop.

- **Presentation:** On desktop (`≥1024px`), two-column interactive timeline with a vertical 4-stage stepper + progress line on the left (`tablist`/`tab`, scroll-driven via `IntersectionObserver`, click and arrow-key navigation) and a sticky artifact panel on the right; on mobile (`<1024px`) or when `IntersectionObserver`/`matchMedia` is unavailable, falls back to a vertical list with inline artifact panels; `prefers-reduced-motion: reduce` disables typing, parallax, and crossfade transitions.

---

### Section 4B: Multi-LLM Engine & Cost Optimization Spotlight *(Recommended dedicated section)*
- **Section Eyebrow:** `MULTI-LLM & COST CONTROL`
- **Heading (H2):**
  > Right model for every role. Built to cut AI spend—not burn it.
- **Subheading:**
  > Running a single frontier model on every prompt drains your token budget and creates blind spots. **asyncode.ai** orchestrates multiple LLM families across every stage of delivery.
- **Interactive AI Cost & Routing Control Plane:**
  - **Stage `00 · Before the pipeline starts` — Intake AI Assistant:**
    - The first cost control happens before any agent writes code.
    1. **Clarify requirements:** Turns a plain-language request into explicit scope and acceptance criteria.
    2. **Detect gaps:** Flags missing details and contradictions in the ticket.
    3. **Ask key questions:** Asks them before the pipeline starts, not mid-implementation.
    - *Thesis:* Rework is eliminated before the first implementation token is spent.
    - *Illustrative Q/A mock:*
      - **Intake:** "Should the CSV export include only the filtered invoices, or the full list?"
      - **You:** "Only the filtered view, with the same column order as the table."
      - `Complexity Tier assigned: {N}/10` (current tier)
  - **Complexity Tier Selector (1–10) & Spec Tracks:**
    - **Fast-Track (Tiers 1–4, 1–4 files):** `spec.md`, `plan.md`, `tasks.md` (concise spec & plan · single T001 · no ui-spec unless a Designer is pinned).
    - **Spec Lite (Tiers 5–8, 2–8 files):** `spec.md`, `tasks.md` (delta-spec · 1–3 sequential subtasks in one worktree).
    - **Full Spec (Tiers 9–10, 9+ files):** `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md` (Plan Gate · Epic split for multi-module scope).
  - **Model Routing per Role:**
    | Role | Tier 1–3 | Tier 4–6 | Tier 7–8 | Tier 9–10 |
    | :--- | :--- | :--- | :--- | :--- |
    | **Intake** | Lightweight | Lightweight | Lightweight | Lightweight |
    | **Architect** | Skipped | Mid-tier | Flagship | Flagship |
    | **Designer** | Skipped | Mid-tier *(UI scope only)* | Mid-tier | Flagship |
    | **Developer** | Lightweight | Mid-tier | Mid-tier | Flagship |
    | **Reviewer** | Mid-tier | Flagship | Flagship | Flagship |
    - *Reviewer note:* Different LLM family than Developer; first-pass fixes on Lightweight, cap 2 loops → `awaiting_user_input`.
  - **KV Cache Efficiency:**
    - Typical range: **78–94%** (`78%` at Tier 1 up to `94%` at Tier 10), cutting input token cost by **≈ −70% to −85% vs. uncached** (illustrative estimate assuming cached read ≈ 10% of base input price).
  - **Full Agents Report (`full-agents-report.md`, illustrative example):**
    1. `Complexity tier`: `N/10 · scored by Intake`
    2. `Spec track`: active track name + artifact tokens
    3. `Model routing`: active role model-class summary
    4. `KV cache hit rate`: `78–94%` (tier-aligned)
    5. `Fix-loop cap`: `2 → awaiting_user_input`
    6. `Cost ledger`: input / cached / output tokens and USD per role and step
    7. `Decision cue`:
       - Fast-Track (1–4): *"Ship fast: low risk, minimal spec overhead."*
       - Spec Lite (5–8): *"Balanced: a compact spec prevents rework at moderate cost."*
       - Full Spec (9–10): *"Invest in the spec: rework costs more than tokens. Epic split evaluated for multi-module scope."*
    - Supports informed product and cost decisions at the end of every run.
  - **Presentation:** On desktop (`≥1024px`), two-column interactive control plane with a native `1–10` Complexity Tier slider (`input[type="range"]`); on mobile (`<1024px`), single-column layout; `prefers-reduced-motion: reduce` disables transitions for immediate updates.
- **4 Compact Mechanism Blocks (monochrome grid with mono labels):**
  1. **`NO VENDOR LOCK-IN` — Best-of-Breed Multi-LLM Routing**  
     Combine **Anthropic Claude**, **OpenAI GPT / o-series**, and **Google Gemini** in one workflow. Pair one family for implementation with a different family for independent Code Review, and configure `minModel`–`maxModel` guardrails per project or ticket.
  2. **`10-LEVEL COMPLEXITY SCALE` — Pay for Intelligence Only When Needed**  
     Every ticket and subtask is scored on a 1–10 complexity scale. Tiers 1–4 run Fast-Track, 5–8 Spec Lite, 9–10 Full Spec. Lightweight models handle Q&A, triage, sanity checks, and straightforward edits; flagship models activate only when architectural difficulty justifies the cost.
  3. **`TIERED ESCALATION & LOOP CAPS` — Zero Runaway Token Burn**  
     First-pass review fixes run on a fast, low-cost model; only unresolved issues escalate to a top-tier model. After two failed fix loops, the task pauses cleanly for human guidance (`awaiting_user_input`) instead of burning tokens endlessly.
  4. **`KV-CACHE + CLI-FIRST HYBRID` — Maximum Input Efficiency**  
     Cacheable static repository prefixes maximize prompt KV-cache reuse across multi-step runs, while optional per-project local CLI providers (`cli:openai`, `cli:anthropic`) run first before seamlessly falling back to HTTP APIs—with exact gross & net cost visibility on every PR.

---

### Section 5: Product Showcase & Telemetry Proof
- **Section Eyebrow:** `FULL VISIBILITY`
- **Heading (H2):**
  > Every decision, diff, and cent accounted for.
- **Visual:** Clean monochrome showcase around `board.png` with 4 concise callout annotations:
  - **Lifecycle Timeline:** Track every stage (`Specify → Design → Implement → Visual Audit → Review → Merge`) with exact durations and providers.
  - **Live Agent Stream:** Watch reasoning, tool calls, and test runs in real time—or steer a running task mid-flight.
  - **Cross-Model Verdict:** Inspect structured review findings, severity levels, and verification status before merging.
  - **Token & Cost Ledger:** Exact input, KV-cache, and output token breakdown per model, per role, and per step.
- **Credibility Note (factual, non-hyped):**
  > *Asyncode builds Asyncode.* Built and battle-tested daily on production Next.js/TypeScript and Laravel/PHP repositories—not toy demos.

---

### Section 6: Competitive Comparison Table
- **Section Eyebrow:** `HOW WE COMPARE`
- **Heading (H2):**
  > Why teams choose an async factory over single-agent tools.
- **Lead:**
  > Not one agent with one prompt — a factory that takes large tickets, Epics and full specs from specification to a merged, reviewed Pull Request, with every step visible and costed.

| Capability | IDE Copilots *(Cursor / Copilot)* | Black-Box Cloud Agents *(Devin / Factory)* | PR Review Bots *(CodeRabbit / Greptile)* | **asyncode.ai** |
| :--- | :---: | :---: | :---: | :---: |
| Asynchronous background execution | No (IDE-bound) | Yes | Partial (review only) | **Yes (parallel worktrees)** |
| Large tickets & Epics | Manual split | Single task | No | **Yes (auto-split into child tickets, parallel agents, lossless conflict resolution & auto-merge)** |
| Full specs & PRDs before code | Manual | Opaque | No | **Yes (`spec.md` + `plan.md` + `tasks.md`; a PRD becomes a chain of dependent tickets merged in order)** |
| In-flight chat & agent Q&A | Synchronous, in-editor | Limited | PR comments only | **Yes (Live Agent Stream, steer from the task chat, agents ask via `awaiting_user_input`)** |
| End-to-end design flow + Preview URLs | No | Limited | No | **Yes (`ui-spec.md` → implementation → Visual Audit on private `*.asyncode.dev` previews)** |
| Deterministic Code Test Gate + Cross-Model Review | No | Single-stack | Comments only | **Yes (typecheck & tests first, then cross-model review + fix loops)** |
| Cost & quality telemetry | No | Opaque credits | No | **Yes (USD per step & per run, KV-Cache, Before vs. After Time Points, AI Telemetry Analyst)** |
| Cost optimization: complexity scale + multi-model | Manual switch | Fixed / opaque | Flat fee | **10-level routing across Claude/OpenAI/Gemini within minModel–maxModel, KV-Cache, 2-loop cap** |
| Built-in Factory Constitutions (start immediately without prompt engineering) | Manual rules files | Opaque | Manual review instructions | **Yes (SOLID / DRY / KISS / Zero Placeholder, editable on Team+)** |
| Built for POs, CTOs & Agencies (RBAC) | Dev-only | Dev-focused | Dev-only | **Yes (intake chat + RBAC + telemetry)** |

#### PL copy (for future PL landing)
- **Lead (PL):**
  > Nie pojedynczy agent z jednym promptem, lecz fabryka, która prowadzi duże zgłoszenia, Epiki i pełne specyfikacje od specyfikacji do zmergowanego, zrecenzowanego Pull Requesta — z podglądem i kosztem każdego kroku.

| Funkcja | IDE Copilots *(Cursor / Copilot)* | Black-Box Cloud Agents *(Devin / Factory)* | PR Review Bots *(CodeRabbit / Greptile)* | **asyncode.ai** |
| :--- | :---: | :---: | :---: | :---: |
| Asynchroniczna praca w tle | Nie (przywiązane do IDE) | Tak | Częściowo (tylko review) | **Tak (równoległe worktree)** |
| Duże zgłoszenia i Epiki | Ręczny podział | Pojedyncze zadanie | Nie | **Tak (auto-podział na zgłoszenia potomne, równoległe agenty, bezstratne rozwiązywanie konfliktów i auto-merge)** |
| Pełne specyfikacje i PRD przed kodem | Ręcznie | Nieprzejrzyście | Nie | **Tak (`spec.md` + `plan.md` + `tasks.md`; PRD staje się łańcuchem zależnych zgłoszeń mergowanych po kolei)** |
| Czat w trakcie pracy i pytania agentów | Synchronicznie, w edytorze | Ograniczone | Tylko komentarze w PR | **Tak (Live Agent Stream, sterowanie z czatu zadania, agenci pytają przez `awaiting_user_input`)** |
| Pełny przepływ designu + Preview URLs | Nie | Ograniczone | Nie | **Tak (`ui-spec.md` → wdrożenie → Visual Audit na prywatnych podglądach `*.asyncode.dev`)** |
| Deterministyczna bramka testów + Cross-Model Review | Nie | Jeden stos | Tylko komentarze | **Tak (najpierw typecheck i testy, potem review innym modelem + pętle poprawek)** |
| Telemetria kosztów i jakości | Nie | Nieprzejrzyste kredyty | Nie | **Tak (USD na krok i na run, KV-Cache, Time Points przed i po, AI Telemetry Analyst)** |
| Optymalizacja kosztu: skala złożoności + multi-model | Ręczne przełączanie | Stały / nieprzejrzysty | Stała opłata | **10-poziomowy routing Claude/OpenAI/Gemini w granicach minModel–maxModel, KV-Cache, limit 2 pętli** |
| Wbudowane konstytucje fabryki (start bez prompt engineeringu) | Ręczne pliki reguł | Nieprzejrzyście | Ręczne instrukcje review | **Tak (SOLID / DRY / KISS / Zero Placeholder, edytowalne od planu Team)** |
| Dla PO, CTO i agencji (RBAC) | Tylko dla devów | Nastawione na devów | Tylko dla devów | **Tak (czat intake + RBAC + telemetria)** |

---

### Section 7: Who It's For (Use Cases / ICP)
- **Section Eyebrow:** `WHO IT'S FOR`
- **Heading (H2):**
  > Designed for teams shipping across real production backlogs.
- **3 Cards:**
  1. **Software Houses & Agencies**  
     Manage multiple client repositories under strict project isolation and RBAC. Deliver bugfixes, new screens, and tested PRs across Laravel, Next.js, React, Python, and Go without expanding headcount.
  2. **SaaS Product Teams (5–50)**  
     Offload well-scoped backlog features, UI iterations, integrations, and regression test coverage to parallel async agents while senior engineers focus on core architecture.
  3. **Technical Founders & CTOs**  
     Turn product ideas and annotated screenshots directly into specs, live branch previews, and cross-model reviewed Pull Requests—with transparent token cost per ticket.

---

### Section 7B: Pricing (`#pricing`)
- **Section Eyebrow:** `PRICING`
- **Heading (H2):**
  > Plans for every stage of your backlog.
- **Lead:**
  > Start with one repository, scale to a whole portfolio. Final pricing will be announced.
- **Semantics & Layout:** `<section id="pricing" role="region" aria-labelledby="pricing-heading">` placed between Use Cases and Final CTA; responsive grid (1 column below `1024px`, 3 equal columns from `1024px`). Prices remain non-numeric placeholders (`Price TBA` / `Custom`) until final commercial pricing is confirmed.
- **3 Plan Cards (Starter, Pro, Enterprise):**
  1. **Starter** — `Try the async pipeline on your own repository. Built for a first project and well-scoped tickets.`
     - Points: `Spec, plan and task artifacts before code` · `Isolated git worktree per feature` · `Pull Requests ready for your review` · `Token and cost telemetry per step`
     - Price placeholder: `Price TBA`
     - CTAs: Primary `Get started` (`https://panel.asyncode.ai`, same tab) + Secondary `Book a live demo` (`#contact`)
  2. **Pro** — `For product teams clearing a real backlog in parallel. Adds deeper verification before merge.`
     - Points: `Parallel tickets across isolated worktrees` · `Cross-model Code Review with fix loops` · `Visual UI audit and per-branch previews` · `Complexity-based multi-LLM routing` · `Code Graph and blast-radius awareness`
     - Price placeholder: `Price TBA`
     - CTA: Primary `Book a live demo` (`#contact`)
  3. **Enterprise** — `For agencies and organizations running many codebases. Built around isolation and access control.`
     - Points: `Strict organization and project isolation` · `Role-based access control` · `Encrypted secrets` · `Epic splitting for multi-module requests` · `Per-project CLI-first execution with API fallback`
     - Price placeholder: `Custom`
     - CTA: Primary `Book a live demo` (`#contact`)

---

### Section 8: Final CTA
- **Heading (H2):**
  > Ready to put your backlog on async autopilot?
- **Body:**
  > Run three real tickets from your repository through **asyncode.ai** and inspect the specs, tests, cross-model reviews, and exact token costs firsthand.
- **Primary CTA:** `Book a live demo`
- **Secondary CTA:** `View sample workflow` (or `Contact us`)

---

### Section 9: Footer & Livechat Placeholder
- **Footer Content:**
  - `asyncode.ai` monochrome logo + short line: `Autonomous Spec-to-PR Software Factory.`
  - Compact nav links matching top bar (`How it works`, `Capabilities`, `Pricing`, `Comparison`, `Use cases`).
  - Social icon links (LinkedIn + GitHub / X icons with accessible `aria-label`s).
  - Copyright: `© 2026 asyncode.ai. All rights reserved.`
- **Floating Livechat Placeholder:**
  - Fixed bottom-right monochrome circular button with crisp chat icon, accessible `aria-label="Live chat (coming soon)"`, subtle hover lift/tooltip, zero backend wiring.

---

## 4. Factual Guardrails for Implementing Agents

1. **Zero invented metrics, social proof, or numeric pricing:** Do **not** fabricate user counts ("10,000+ teams"), fake company logos, fake quotes, or numeric pricing figures. In the Pricing section (`#pricing`), prices MUST remain non-numeric placeholders (`Price TBA`, `Custom`) until final pricing is confirmed.
2. **Stick to shipped architecture:** Every claim above maps directly to implemented modules in SFaaS (`SpecKit` 4-role pipeline, `Code Graph`, `git worktree` isolation, `Cross-Model Review` + `Tiered Escalation`, `Visual UI Audit` + multi-DB ephemeral environments, `*.asyncode.dev` password-gated branch previews, 10-level complexity routing, hybrid `cli:openai`/`cli:anthropic` + HTTP API, automatic Epic splitting, RBAC, and exact token/cost telemetry).
3. **Scoped monochrome fidelity with explicit header-logo, hero-gradient & favicon exceptions:** Keep the entire interface strictly monochrome except for the three approved brand-color (`#2F5BFF` / `#5B7BFF`) placements: (a) the top navigation header logos (`asyncode-logo-color.svg` and `asyncode-mark-color.svg`) and (b) the `.section-hero.has-gradient` background defined via CSS variables in `src/styles/tokens.css` (a static `::before` gradient/noise layer paired with a drifting monochrome white SVG dot grid in `::after` that uses a `28s` drift cycle by default, adds desktop CSS scroll parallax via `background-attachment: fixed` with a slower `56s` drift cycle `--hero-dots-speed-parallax` alongside the `±3°` 3D tilt on `.hero-board-img` under `(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, omits `fixed` parallax and tilt on mobile/tablet or `coarse` pointers, and becomes static at `opacity: 0.4` with all drift, parallax, and tilt disabled when `prefers-reduced-motion: reduce` is active). (c) the favicon (`/favicon.svg` and `/assets/brand/asyncode-mark-white.svg`), with a white and `#5B7BFF` mark. Do not introduce gradients, brand hexes, or colorful badges anywhere else (footer logo, buttons, and cards remain monochrome).
4. **No backend coupling:** Buttons like `Book a live demo` / `Request access` may scroll to a clean contact/CTA anchor or link via `mailto:` / static action without requiring any API endpoint.
5. **Accessibility & Performance:** Semantic landmarks (`<header>`, `<main>`, `<section>`, `<footer>`), single `<h1>`, keyboard-accessible focus states, `alt` attributes on all SVGs/images (`board.png`), and clean static `vite build`.

---

## Marketing Roadmap & Upcoming Landing Page Highlights

### Interactive Spec Breakdown & Sequential FR Chains (Shipped — MUST highlight on `asyncode.ai`)
- **Core promise:** Paste a full multi-page PRD or upload a `.md` spec (up to 100,000 characters) straight into the **AI Assistant**, refine the rollout plan together in chat, and launch a **dependency-aware chain of Pull Requests** with one click.
- **Key differentiators to feature in copy & visuals (`#how`, `#cost-control`, Hero / Comparison):**
  1. **Repo-aware spec slicing (`<fr-plan>`):** Before proposing steps, the AI Assistant inspects your real codebase (`search_code` / `read_file`) so it never duplicates existing tables, routes, or services.
  2. **Sequential auto-unblocking (`depends_on`):** Shared-schema or layered work (e.g., `DB & Ledger → Stripe API & Worker → Billing UI`) is chained with merge dependencies — **zero `schema.ts` merge conflicts**. Once PR #1 merges to `main`, PR #2 automatically wakes up on a fresh worktree built from the merged `main`.
  3. **Mixed parallel + sequential DAG:** Disjoint modules run in parallel; dependent steps queue cleanly with live `Waiting for merge #X` badges.
  4. **Interactive plan card in chat:** Toggle steps on/off, tweak titles/specs/SpecKit modes inline, and batch-create the whole chain in 1 click (`POST /api/feature-requests/batch`).
- **Suggested landing-page placements:**
  - **Step 01 (`#how` — Connect Repo & Delegate):** Call out `.md` PRD upload + 1-click sequential PR chains.
  - **Intake AI Assistant card (`#cost-control`):** Mention full-PRD decomposition into merge-ordered PRs alongside gap detection.
  - **Comparison table (`#comparison`):** Add row *"Full-PRD Decomposition & Auto-Unblocking PR Chains"* (`asyncode.ai` = Yes, native; competitors = Manual / single-ticket only).
