# asyncode.ai landing page brief

Last updated 2026-12-30

## 1. Brand Essence & Positioning

**Closed-loop SDLC platform for engineers and AI agents.** A product owner describes a change in the browser. An engineer guides agents across repositories, checks the result in a branch preview and decides what to merge. The team can trace the work and use what it learns to scope the next request.

### Five pillars

- **P1 · Engineers and agents** (`#vscode`). Web, VS Code and MCP connect people to the same work. Engineers can inspect virtual diffs, spot file collisions and consult Code Wiki. The companion `@sfaas/mcp-server` exposes seven stdio tools to AI clients.
- **P2 · Multiple projects** (`#hero`, `#vscode`, `#pricing`). Manage GitHub, GitLab and local repositories from one place. Run work across client projects in parallel within plan limits. Organization and project isolation plus role-based access control keep client work separate.
- **P3 · Delivery speed** (`#how`, `#cost-control`). Each feature runs in an isolated `git worktree`. A dependency graph schedules independent modules in parallel waves and queues dependent work with `depends_on`. A ten-level complexity scale guides model routing across Claude, OpenAI and Gemini. KV-cache reuse reduces repeated processing. Review is capped at two correction loops.
- **P4 · Closed SDLC** (`#ai-assistant`, `#how`, `#quality`, `#telemetry`). Follow one request from intent to a reviewed change, then bring evidence from the run back into intake.
- **P5 · Code Health** (`#how`, `#quality`, `#telemetry`). Use Code Graph to assess the blast radius and Code Wiki to understand existing behavior. Factory Constitutions set coding rules. Tests and independent review check the change. Time Points and the AI Telemetry Analyst help explain how configuration changes affected runs.

### The delivery loop

**Intake → Spec/UI → Implementation → Quality Gate → Preview → Merge → Maintenance**

| Stage | Where to show it | Decision or artifact |
|---|---|---|
| Intake | `#ai-assistant`, `#how` 01 | Scope one feature request or approve a PR chain. |
| Spec/UI | `#how` 02 | Review the specification, plan, tasks and applicable UI contract. |
| Implementation | `#how` 03 | Develop independent changes in isolated worktrees. |
| Quality Gate | `#quality` | Check deterministic test results and cross-model findings. |
| Preview | `#how` 04 | Inspect the branch at `*.asyncode.dev`. |
| Merge | `#how` 04 | Request changes or merge the reviewed PR. |
| Maintenance | `#telemetry` → `#ai-assistant` | Compare runs and turn an insight into a follow-up request. |

### Audience and voice

Write for agencies maintaining multiple client repositories, SaaS product teams of 5–50, technical founders, CTOs and product leads. Use plain engineering language. Name the artifact, who checks it and which decision it supports. Show a real diff, preview or cost entry whenever possible.

## 2. Visual & UX Direction

Use black, white and neutral grays in dark and light themes. The topbar theme toggle remembers the choice locally. Reserve brand color for the desktop header logo (`asyncode-logo-color.svg`), mobile mark (`asyncode-mark-color.svg`), hero background and favicon. Keep the footer logo monochrome.

Pair sans-serif headings with tabular monospace for branches, paths and costs. Use whitespace, thin borders and visible keyboard focus. Keep the hero headline and actions readable over the decorative dot field. Show the VS Code recording in the product window. Respect reduced motion and keep navigation, media and tables usable on narrow screens.

Load Chatwoot only after the visitor accepts cookies. Keep the demo and contact actions available independently of chat.

## 3. Information Architecture

The twelve direct sections of `main` follow the order in `src/App.tsx`.

| Order | id | Component | Narrative role | Pillar |
|---|---|---|---|---|
| 1 | `hero` | `Hero` | One engineer across repositories and surfaces | P1, P2 |
| 2 | `shift` | `TheShift` | Explain the synchronous bottleneck | P3 |
| 3 | `vscode` | `VsCodeWorkflow` | Connect Web, VS Code and MCP across projects | P1, P2 |
| 4 | `ai-assistant` | `AiAssistantShowcase` | Intake for one ticket or a PRD | P4 |
| 5 | `how` | `HowItWorks` | Spec/UI, parallel work, preview and merge | P3, P4, P5 |
| 6 | `quality` | `QualityGate` | Test and review before approval | P4, P5 |
| 7 | `cost-control` | `AdaptiveCostEngine` | Route models by complexity | P3 |
| 8 | `telemetry` | `ProductVisuals` | Maintenance and Code Health feedback | P5 |
| 9 | `proof` | `RealProof` | Document the one-day site build | — |
| 10 | `comparison` | `Comparison` | Compare capabilities and show use cases | — |
| 11 | `pricing` | `Pricing` | Match plans to project volume | P2 |
| 12 | `contact` | `FinalCta` | Start or book a demo | — |

### Section 0 · Top navigation

`NAV_LINKS` in `src/constants/navigation.ts` supplies the topbar and footer. Every fragment must resolve to exactly one existing ID. The scroll spy watches ten sections and highlights the parent link for any matching `sectionIds` entry. For example, scrolling into `#how` keeps Closed SDLC active. Clicking it returns to intake.

| label | href | sectionIds |
|---|---|---|
| `Engineers & Agents` | `#vscode` | `['vscode']` |
| `Closed SDLC` | `#ai-assistant` | `['ai-assistant', 'how']` |
| `Quality & Cost` | `#quality` | `['quality', 'cost-control']` |
| `Telemetry & Proof` | `#telemetry` | `['telemetry', 'proof']` |
| `Comparison` | `#comparison` | `['comparison']` |
| `Pricing` | `#pricing` | `['pricing']` |
| `Contact` | `#contact` | `['contact']` |

## 4. Section-by-section copy

### 1. Hero

**Run a multi-agent software factory. Blueprint first. Code Health gated.**

Lead with specialized multi-agent execution across GitHub, GitLab, and local repos, the Pre-Flight Execution Blueprint (subtasks, file scope, USD estimate), 5-pillar Code Health & SAST gates, and filing FRs directly from live `*.asyncode.dev` sandboxes. Offer “Start free and get $5 AI credits”, “Explore VS Code Extension” (`#vscode`) and “Book a live demo”.

### 2. The Shift

“IDE copilots speed up typing. They still bottleneck on one human per terminal.” Contrast single-IDE chat loops against a multi-agent factory with Execution Blueprints, Code Health gates, and Click-to-PR live sandboxes.

### 3. VS Code & MCP

“Product delegates from the browser. Engineers stay in the process across multiple remotes from VS Code.” Follow the handoff through Virtual Diff, File-Collision Radar, Multi-Project and Code Wiki. Show “File Feature Requests Directly from Live Sandboxes” (`*.asyncode.dev` overlay in browser + VS Code Simple Browser) alongside the companion MCP server.

### 4. AI Assistant

“Start from a single ticket-or drop in a full PRD.” Show both entry points.

- **MODE 01 · SINGLE FR** — “One sentence or screenshot → scoped Feature Request”
- **MODE 02 · BIG DOC / FULL PRD** — “Full specification → self-unblocking sequential PR chain”

### 5. How it works

Show the seven stages from Intake through Spec/UI, Implementation, Quality Gate, Preview and Merge to Maintenance. Compare runs after merge and turn an insight into the next Feature Request. Use four interactive steps plus the dedicated **Pre-Flight Execution Blueprint** card (`#execution-blueprint`) to explore delivery.

1. **Connect Repo & Delegate** — select the repository and describe the change.
2. **Architecture, Spec & Execution Blueprint** — inspect affected code, review `spec.md`, `plan.md`, `tasks.md`, and edit subtasks, File Scope Guardrails, per-role models, and calibrated USD cost at Plan Gate.
3. **Parallel Implementation in Isolated Worktrees** — run independent work together and respect dependencies.
4. **Visual Audit, Review, Merge & Deploy** — inspect the preview, merge, and ship via Release Pipelines (SSH, Webhook, GitHub Actions) with Release Risk Cards, HTTP + Playwright Smoke Tests, 1-click Rollback, and Sentry → 1-click Fix FR.

Explain how Factory Constitutions apply SOLID, DRY, KISS and Zero Placeholder rules across roles.

### 6. Quality Gate

“Deterministic tests first. A second model next. You stay in control throughout.” Show the Deterministic Code Test Gate (typecheck, lint, tests, SAST OpenGrep/SARIF, Pre-merge Code Health Delta) before Cross-Model Review. A reviewer from a different model family audits the work. Engineers can inspect the live stream, answer questions and request targeted changes.

Code Health Engine scores 5 pillars (placeholders, SOLID, type hygiene, SAST/SCA, tests & Git churn), enforces the Pre-Merge Health Delta Gate, pairs with Code Graph / Code Wiki / Code Health Advisor → 1-click FR, Factory Constitutions, and run evidence from Time Points and the AI Telemetry Analyst.

### 7. Cost Control

“One complexity slider sizes the process, the models, and the spend.” Show how the selected tier changes the specification track, role assignments and KV-cache estimate. Explain “Auto classifier”, “Step 0 Escape Hatch” and “Manual override”.

### 8. Telemetry

“Every decision, diff, and cent accounted for.” Trace a run through “Lifecycle Timeline” and “Token & Cost Ledger”. Use “Config Checkpoints (Time Points)” to compare runs before and after a settings change. Show how an AI Telemetry Analyst insight can become a feature request.

### 9. Real Proof

“Asyncode built asyncode.ai in 1 day.” For this build, `src/constants/realProof.ts` records 8 merged PRs, 68 subtasks and ~4.5 h of active build time. Keep the timeline and figures tied to this case.

### 10. Comparison

“Why teams choose an async factory over single-agent tools.” Lead the 13 rows with “Closed-loop SDLC (intake → merge → next ticket)” and include “Code Health context (Code Graph blast radius + Code Wiki)”. Compare IDE assistants, coding agents and PR review bots on concrete capabilities such as “Full specs & PRDs before code”. Keep the use-case cards within Comparison, including “Software Houses & Agencies” and “SaaS Product Teams (5–50)”.

### 11. Pricing

“Plans for every stage of your backlog.” Distinguish BYOK from Managed AI. Show the platform price and project allowance separately from AI usage.

| Plan | Price | Projects |
|---|---|---|
| Free | $0 / month | 1 |
| Starter | $29 / month | Up to 3 |
| Team | $149 / month | Up to 10 |
| Agency / Scale | $399 / month | Unlimited |
| Enterprise / Self-Hosted | From $999+ / Custom | Unlimited |

### 12. Final CTA

“Ready to close the loop on your next ticket?” Show how to follow one ticket through review and preview, inspect costs and decide what to merge. Pair “Start in 2 minutes” with “Start free ($0 · $5 AI credits)” and “Book a live demo”.

### Footer

Repeat the section links, prefixing fragments with `/` on legal pages. Include “VS Code Extension”, “Terms of Service” and “Privacy Policy”.

## 5. Factual Guardrails

- Take prices, credit offers and plan limits exclusively from `src/constants/pricing.ts`. Refresh the table when those constants change.
- Describe Maintenance and Code Health only through Code Graph, Code Wiki, Factory Constitutions, the test gate, Cross-Model Review, Time Points and the AI Telemetry Analyst. Do not promise automated debt scans or scheduled refactoring.
- Never invent metrics, customer logos or testimonials. Keep case-study results distinct from estimates and avoid speed, savings or conflict-free delivery guarantees.
- Preserve the monochrome palette outside the header branding, hero background and favicon.

## 6. Marketing Roadmap

### Interactive Spec Breakdown & Sequential FR Chains (shipped)

At `#ai-assistant`, demonstrate pasting a multi-page PRD or uploading a Markdown specification of up to 100,000 characters. Show the assistant checking existing code with `search_code` and `read_file` before proposing an editable `<fr-plan>`. Let the viewer follow the owner as they select steps, edit titles, specifications and SpecKit modes, then queue the chain in one action.

At `#how`, connect delegation in step 01 to the dependency graph in step 03 and merge in step 04. Use a billing example. The ledger PR merges first. The API worker then starts in a fresh worktree based on the merged branch. The billing UI waits for the API through `depends_on`. Independent work can proceed in parallel.

At `#comparison`, point to “Full specs & PRDs before code” to explain merge ordering. Keep the walkthrough focused on what unblocks each PR.
