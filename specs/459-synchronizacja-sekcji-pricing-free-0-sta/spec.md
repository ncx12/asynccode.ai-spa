# Feature Spec: Synchronizacja sekcji `#pricing` (Free $0, Starter $29, Team $149, Agency $399 + pas Enterprise)

**Branch**: `459-synchronizacja-sekcji-pricing-free-0-sta` | **Complexity**: MEDIUM | **UI Scope**: YES

## Problem
Sekcja `#pricing` w `src/components/Pricing.tsx` prezentuje stary 4-kartowy układ bez planu Free ($0), ze starą ceną Startera `$49` (1 projekt / 2 użytkowników, bez Tiered SpecKit i 10-level routera), z kartą Enterprise w głównym gridzie oraz 4-kolumnową tabelą porównawczą bez grupy IDE/MCP. Wymagana jest pełna synchronizacja EN-US z modelem Free ($0) + Starter ($29) + Team ($149) + Agency ($399) + poziomy pas Enterprise / Self-Hosted i 5-kolumnową macierzą `Compare plans`.

## Business Invariants & Edge Cases
- **Lead `#pricing` (exact EN-US)**: `"Start free ($0) with $5 GitHub Starter Credits—no credit card required. Flat fee per organization, never per seat. Bring your own commercial API keys (0% markup) or use prepaid Managed AI Credits."`
- **4 karty Self-Serve w `.pricing-grid` (1/2/4 kolumny, `tabular-nums`)**:
  1. `Free` — `$0 / month`, note `"No credit card required"`: 1 project, 1 user, 1 agent, up to 10 FR/mo, one-time `$5 Starter Credits` (GitHub verified, `$3 per-FR cap`), then BYOK (`0% markup`) or Managed AI, 4-role SpecKit in git worktrees + Deterministic Code Test Gate + Cross-Model Code Review, VS Code Extension & MCP Server (`@sfaas/mcp-server`), per-FR cost breakdown; CTA `"Start free"` (`?plan=free`).
  2. `Starter` — `$29 / month` (obniżka z `$49`): Everything in Free + up to 3 projects, up to 3 users, up to 2 parallel agents, Unlimited FR/mo, Tiered SpecKit (Fast-Track / Lite / Full) & 10-level Multi-LLM router, Factory Constitutions, `*.asyncode.dev` previews, Live Agent Stream & per-step telemetry; CTA `"Get started"` (`?plan=starter`) + `"Book a live demo"` (`#contact`).
  3. `Team` — `$149 / month` (`featured`, badge `"Most popular"`): Everything in Starter + up to 10 projects, up to 10 users, up to 5 agents, editable role constitutions, Visual UI Audit & multi-DB previews (PostgreSQL/MySQL/SQLite/MongoDB), Code Graph + Blast-Radius + Code Wiki / Codebase Q&A (Web + VS Code), Full Telemetry + Time Points + AI Telemetry Analyst, Team RBAC & live chat; CTA `?plan=team` + `#contact`.
  4. `Agency / Scale` — `$399 / month`: Everything in Team + Unlimited projects/users, up to 12 agents, multi-client isolation & client PO/spectator roles, per-client pools/constitutions, automatic Epic splitting, cross-project/per-client telemetry, priority onboarding & dedicated support; CTA `?plan=agency` + `#contact`.
- **Poziomy pas `Enterprise / Self-Hosted` bezpośrednio pod 4 kartami**: `"From $999+ / Custom"` (`tabular-nums`), Unlimited parallel agents, Self-hosted / On-prem / VPC, CLI-first + API fallback, gross vs. net telemetry, SSO/SAML, compliance constitutions, SLA; CTA `"Contact sales"` otwiera modal kontaktowy (`openContact('enterprise')`).
- **Zachowane mechanizmy**: przełącznik `BYOK ↔ Managed AI` (`role="radiogroup"`) wpływa wyłącznie na współdzielony `.pricing-ai-bar` (karty, pas Enterprise, tabela i stopka bez zmian); zachowana sekcja `.company-automations-panel` z `openContact('company-automation')`; zero inline `[style]`, zero `h4–h6`, jedyna wartość `%` w sekcji to `0%`.
- **5-kolumnowa tabela `Compare plans`** (`Feature` + `Free ($0)` | `Starter ($29)` | `Team ($149)` [featured] | `Agency / Scale ($399)` | `Enterprise (Custom)`):
  - `Scale & Limits`: aktualizacja Startera (`Up to 3` projects, `Up to 3` users) + nowe wiersze `Monthly Feature Requests` (`Up to 10/mo` vs `Unlimited`) i `One-time $5 Starter Credits (GitHub verified)` (`Yes ($3/FR cap)` na Free, `—` na planach płatnych).
  - `Multi-LLM Routing & Cost Optimization`: Starter otrzymuje `Yes` dla `Tiered SpecKit` i `10-level Multi-LLM complexity router`.
  - Nowa grupa `IDE Integration & Developer Ecosystem`: `VS Code Extension` (`Yes` dla wszystkich 5 planów), `Code Wiki & Codebase Q&A (Web + VS Code)` (`—` dla Free/Starter, `Yes` dla Team/Agency/Enterprise), `MCP Server (@sfaas/mcp-server)` (`Yes` dla wszystkich 5 planów).
- **RWD & A11y**: zero `$49` w całym UI i testach; 5-kolumnowa tabela przewija się poziomo bez kolizji i ucinania na 375px ze sticky kolumną `Feature`; zachowane kontrasty Light/Dark i `forced-colors`.

## Concrete QA Scenarios
1. **Brak `$49` i poprawne CTA**: W `#pricing` renderują się 4 karty Self-Serve (`$0`, `$29`, `$149`, `$399`) z linkami `?plan=free|starter|team|agency` oraz 3 linkami `#contact`; nigdzie w repozytorium (UI ani testy) nie występuje `$49`.
2. **Pas Enterprise i modal**: Pod `.pricing-grid` renderuje się poziomy pas `.pricing-enterprise-bar` z ceną `From $999+ / Custom` i przyciskiem `Contact sales` wywołującym `openContact('enterprise')`.
3. **Przełącznik BYOK ↔ Managed AI**: Kliknięcie i klawiatura (`ArrowLeft/Right/Home/End`) zmieniają wyłącznie `.pricing-ai-bar` bez mutacji kart, pasa Enterprise ani tabeli.
4. **Macierz 5-kolumnowa**: `thead` ma 6 kolumn (`Feature` + 5 planów), `colSpan=6` dla 8 grup (w tym `IDE Integration & Developer Ecosystem`), kolumna `Team` ma klasę `.pricing-compare-featured`, a nowe/zaktualizowane wiersze mają poprawne wartości.
5. **RWD 375px i Light/Dark (manual / visual audit)**: Na 375px karty układają się w 1 kolumnę, pas Enterprise układa się pionowo bez overflow, a `.pricing-compare-wrap` zapewnia czytelny scroll poziomy ze sticky kolumną `Feature` w motywach Light i Dark.
