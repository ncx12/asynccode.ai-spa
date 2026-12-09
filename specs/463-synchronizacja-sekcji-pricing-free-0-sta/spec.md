# Feature Spec: Synchronizacja sekcji #pricing (Free $0, Starter $29, Team $149, Agency $399 + Enterprise)

- **Branch**: `463-synchronizacja-sekcji-pricing-free-0-sta`
- **Complexity**: MEDIUM
- **UI Scope**: YES

## Problem
Sekcja `#pricing` (`src/components/Pricing.tsx`) prezentuje nieaktualny model 4 kart (Starter `$49`, Team `$149`, Agency `$399`, Enterprise `from $999`) bez planu Free `$0` i z nieaktualnymi limitami Startera. Należy zsynchronizować ofertę EN-US do modelu 4 kart Self-Serve (`Free $0`, `Starter $29`, `Team $149`, `Agency / Scale $399`), wydzielonego poziomego pasa `Enterprise / Self-Hosted` pod kartami oraz 5-kolumnowej tabeli `Compare plans`, z zachowaniem przełącznika `BYOK ↔ Managed AI` i sekcji `Company-wide automations`.

## Business Invariants & Requirements
1. **Lead `#pricing`**: dokładnie: `"Start free ($0) with $5 GitHub Starter Credits—no credit card required. Flat fee per organization, never per seat. Bring your own commercial API keys (0% markup) or use prepaid Managed AI Credits."`
2. **4 karty Self-Serve w `.pricing-grid` (1/2/4 kolumny, `tabular-nums`)**:
   - **Free — `$0 / month`** (note `"No credit card required"`): 1 project, 1 user, 1 agent, up to 10 FR/mo; jednorazowe `$5` Starter Credits po weryfikacji GitHub (`$3` per-FR cap), potem BYOK (`0% markup`) lub Managed AI; 4-role SpecKit w git worktrees + Deterministic Code Test Gate + Cross-Model Code Review; VS Code Extension & MCP Server (`@sfaas/mcp-server`); per-FR cost breakdown; CTA `"Start free"` (`https://panel.asyncode.ai/en/register?plan=free`).
   - **Starter — `$29 / month`** (obniżka z `$49`): Everything in Free + up to 3 projects, up to 3 users, up to 2 parallel agents, Unlimited FR/mo, Tiered SpecKit (Fast-Track / Lite / Full) & 10-level Multi-LLM router, Factory Constitutions, `*.asyncode.dev` previews, Live Agent Stream & per-step telemetry, live engineering chat support; CTA `"Get started"` (`?plan=starter`) + `"Book a live demo"` (`#contact`).
   - **Team — `$149 / month`** (featured, badge `"Most popular"`): Everything in Starter + up to 10 projects, up to 10 users, up to 5 agents, editable role constitutions, Visual UI Audit & multi-DB previews (PostgreSQL/MySQL/SQLite/MongoDB), Code Graph + Blast-Radius + Code Wiki / Codebase Q&A (Web + VS Code), Full Telemetry + Time Points + AI Telemetry Analyst, Team RBAC & live engineering chat support; CTA `"Get started"` (`?plan=team`) + `"Book a live demo"` (`#contact`).
   - **Agency / Scale — `$399 / month`**: Everything in Team + Unlimited projects/users, up to 12 agents, multi-client isolation & client PO/spectator roles, per-client pools/constitutions, automatic Epic splitting, cross-project/per-client telemetry, priority onboarding & dedicated support; CTA `"Get started"` (`?plan=agency`) + `"Book a live demo"` (`#contact`).
3. **Poziomy pas `Enterprise / Self-Hosted`** bezpośrednio pod `.pricing-grid` (przed `.pricing-ai-bar`): `"From $999+ / Custom"`, Unlimited parallel agents, Self-hosted/On-prem/VPC, CLI-first + API fallback, gross vs. net telemetry, SSO/SAML, compliance constitutions, SLA; CTA `"Contact sales"` uruchamiające `openContact('enterprise')`.
4. **5-kolumnowa tabela `Compare plans`** (`Free ($0)` | `Starter ($29)` | `Team ($149)` | `Agency / Scale ($399)` | `Enterprise (Custom)`):
   - W `Scale & Limits`: dodać `Monthly Feature Requests` (`Up to 10 / mo` vs `Unlimited`) oraz `One-time $5 Starter Credits (GitHub verified)` (`Yes ($3/FR cap)` dla Free, `—` dla płatnych); zaktualizować Starter na `Up to 3` projekty i `Up to 3` użytkowników.
   - W `Multi-LLM Routing & Cost Optimization`: Starter ma `Yes` dla `Tiered SpecKit` i `10-level Multi-LLM complexity router`.
   - Nowa grupa `IDE Integration & Developer Ecosystem`: `VS Code Extension` (Yes ×5), `Code Wiki & Codebase Q&A (Web + VS Code)` (`—`, `—`, Yes, Yes, Yes), `MCP Server (@sfaas/mcp-server)` (Yes ×5).
5. **Niezmienniki i higiena**:
   - Zero wystąpień `$49` w całym UI i testach; wszystkie self-serve CTA kierują do `?plan=free|starter|team|agency`.
   - Przełącznik `BYOK ↔ Managed AI` wpływa wyłącznie na `.pricing-ai-bar`; zachowana sekcja `Company-wide automations`.
   - Zero inline styles (`[style]`), brak `h4`–`h6` w `#pricing`, wszystkie wartości procentowe w `#pricing` to wyłącznie `0%`.
   - Czytelny scroll poziomy tabeli na `375px` ze sticky kolumną `Feature` i poprawnym kontrastem Light/Dark.

## Concrete QA Scenarios
- **Automated (CLI)**: `npm run typecheck`, `npm test` (w tym `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx`, `tests/pricing-glow.test.tsx`), `npm run build` przechodzą bez błędów; grep po `$49` w `src/` i `tests/` zwraca 0 trafień.
- **Manual Visual QA (human / visual_ui_review)**:
  1. Desktop (1440px), tablet (900px), mobile (375px) w trybach Dark i Light: grid 4/2/1 kart Self-Serve, wyrównanie cen `tabular-nums`, czytelny poziomy pas Enterprise poniżej kart.
  2. Mobile 375px: poziomy scroll tabeli 5-kolumnowej z przyklejoną kolumną `Feature`, brak przycinania tekstu i brak overflow strony.
  3. Kliknięcie `"Contact sales"` w pasie Enterprise otwiera modal kontaktowy z tematem `Enterprise plan`.
