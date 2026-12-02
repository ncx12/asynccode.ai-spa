# Specyfikacja: Pricing v2 — model Flat Team Fee (Starter / Team / Agency / Enterprise Self-Hosted) + tabela porównawcza

**Branch**: `314-pricing-v2-model-flat-team-fee-starter-t` · **Zakres kodu**: `src/components/Pricing.tsx`, `src/styles/sections.css`, `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`
**Język treści na stronie**: angielski (specyfikacja po polsku). Wszystkie teksty w cudzysłowach poniżej są kanoniczne i mają trafić do UI dosłownie.

## Cel

Przebudować treść sekcji `#pricing` na model **jednej płaskiej opłaty za organizację (Flat Team Fee, nie per-seat)** z czterema planami i tabelą porównawczą. Zachowujemy: przełącznik AI billing `[BYOK | Managed AI]` (radiogroup, ARIA, klawiatura, cross-fade bez skoku układu) oraz efekt odblasku kart z FR #313 (`usePricingGlow`, bez zmian). Nie zmieniają się: układ sekcji (`#use-cases` → `#pricing` → `#contact`), nawigacja, CTA-href-y.

## User Stories

### US1 — Cztery plany w nowym modelu (P1)
Jako odwiedzający widzę 4 karty w kolejności: Starter, Team (wyróżniony), Agency / Scale, Enterprise / Self-Hosted, z cenami `$49`, `$149`, `$399`, `from $999` (każda z okresem `/ month`).

**Kryteria**:
- Karty `ul.pricing-grid > li.pricing-card`, nagłówek `h3.pricing-plan-name` z `id="pricing-plan-<id>"`, id planów: `starter`, `team`, `agency`, `enterprise`.
- Wyróżniony jest wyłącznie **Team** (`pricing-card--featured`, `span.pricing-badge` = „Most popular”). Pozostałe karty bez badge.
- Opis karty i lista punktów pokazują przyrost względem poprzedniego planu („Everything in Starter, plus:” itd.). Każda karta ma 4–6 punktów.
- Stary plan „Pro” nie istnieje (ani w UI, ani w `PricingPlanId`).

### US2 — Lead i oznaczenie ceny „flat fee” (P1)
Lead sekcji i każda cena jasno komunikują: jedna płaska opłata za organizację, nie per seat.

### US3 — Tabela porównawcza (P1)
Pod kartami (po pasku AI) znajduje się semantyczna tabela porównawcza 4 planów, czytelna na mobile bez poziomego scrolla strony, w obu motywach (dark/light).

### US4 — Treść przełącznika AI (P1)
Przełącznik zmienia **wyłącznie** treść o rozliczaniu AI (w kartach i w pasku `pricing-ai-bar`); ceny, nazwy, punkty, CTA i tabela są niezmienne. Procent narzutu Managed AI nie jest pokazywany publicznie.

## Wymagania funkcjonalne

### FR-001 — Karty planów (dosłowna treść)

| id | `name` | `description` | `price` / `pricePeriod` | `badge` |
|---|---|---|---|---|
| `starter` | Starter | „For solo founders and pilots on 1–2 repos. The full SpecKit pipeline, ready to run.” | `$49` / `/ month` | — |
| `team` | Team | „For SaaS teams of 5–50 people. Adds capacity, visual verification and access control.” | `$149` / `/ month` | „Most popular” |
| `agency` | Agency / Scale | „For software houses. Everything in Team, plus client isolation and no limits on projects or users.” | `$399` / `/ month` | — |
| `enterprise` | Enterprise / Self-Hosted | „For organizations with strict infrastructure and compliance needs. Custom contract, self-hosted on your terms.” | `from $999` / `/ month` | — |

**Punkty (`points`, w tej kolejności)**:
- **Starter**: „Up to 2 parallel agents · 1–2 projects · 2 users”; „Full SpecKit pipeline: Architect → Designer → Developer → Reviewer”; „Cross-Model Review”; „Isolated git worktree per feature”; „Basic preview on *.asyncode.dev”.
- **Team**: „Everything in Starter, plus:”; „Up to 5 parallel agents · 10 projects · 10 users”; „Visual UI Audit”; „Multi-DB preview: MySQL, PostgreSQL, SQLite, MongoDB”; „10-level Multi-LLM router”; „Role-based access control (RBAC)”.
- **Agency / Scale**: „Everything in Team, plus:”; „Up to 12 parallel agents”; „Unlimited projects and users”; „Multi-client / multi-organization isolation”; „Spectator and PO roles”; „Priority support”.
- **Enterprise / Self-Hosted**: „Everything in Agency, plus:”; „Unlimited parallel agents”; „On-prem / VPC deployment”; „Custom CLI and your own keys”; „SSO / SAML”; „Custom constitutions and SLA”.

**CTA (bez zmian względem #313)**: Starter — „Get started” (primary, `https://panel.asyncode.ai`) + „Book a live demo” (secondary, `#contact`); pozostałe trzy — „Book a live demo” (primary, `#contact`). Łącznie 5 linków (4× `#contact`, 1× panel).

### FR-002 — Lead i oznaczenie ceny
- Lead (`.section-lead`, tekst po normalizacji białych znaków dokładnie): „Flat fee per organization, not per seat. Pick the plan that fits your team, then choose how you pay for AI: bring your own keys or use prepaid Managed AI credits.” (pierwsze zdanie w `<strong>`).
- Nagłówek `h2#pricing-heading` bez zmian: „Plans for every stage of your backlog.”, eyebrow „PRICING”.
- W każdym `p.pricing-price` po kwocie i okresie dodatkowy `span.pricing-price-note` z tekstem „Flat fee per organization, not per seat” (blok pod ceną; nie dodaje nowego wiersza subgridu — jest wewnątrz `p.pricing-price`).
- Hint przełącznika bez zmian: „Plan prices stay the same. Only how you pay for AI changes.”

### FR-003 — Tabela porównawcza
- Kontener `div.pricing-compare` zawiera `h3#pricing-compare-heading` „Compare plans” oraz `div.pricing-compare-wrap > table.pricing-compare-table[aria-labelledby="pricing-compare-heading"]`.
- `thead`: pierwsza kolumna `th[scope=col]` z tekstem `visually-hidden` „Feature”, następnie 4 × `th[scope=col]` z nazwami planów (kolejność jak karty; kolumna Team ma klasę `pricing-compare-featured`).
- `tbody`: dokładnie 10 wierszy, każdy `th[scope=row]` + 4 × `td[data-label="<nazwa planu>"]` (Team z `pricing-compare-featured`):

| Wiersz | Starter | Team | Agency / Scale | Enterprise / Self-Hosted |
|---|---|---|---|---|
| Price | $49 / month | $149 / month | $399 / month | from $999 / month (custom) |
| Best for | Solo founders and pilots on 1–2 repos | SaaS teams of 5–50 people | Software houses | Organizations needing on-prem / VPC |
| Parallel agents | Up to 2 | Up to 5 | Up to 12 | Unlimited |
| Projects | 1–2 | 10 | Unlimited | Unlimited |
| Users | Up to 2 | Up to 10 | Unlimited | Unlimited |
| SpecKit + Cross-Model Review | Full pipeline + Cross-Model Review | Full pipeline + Cross-Model Review | Full pipeline + Cross-Model Review | Full pipeline + Cross-Model Review, custom constitutions |
| Preview environments | Basic *.asyncode.dev preview | Visual UI Audit + multi-DB preview (MySQL, PostgreSQL, SQLite, MongoDB) | Everything in Team | On-prem / VPC |
| AI model routing | Standard routing | 10-level Multi-LLM router | 10-level Multi-LLM router | 10-level Multi-LLM router, custom CLI and own keys |
| Access control | Up to 2 users | RBAC | RBAC, spectator / PO roles, multi-client isolation | RBAC, SSO / SAML |
| Support | Standard | Standard | Priority | SLA |

- Brak inline `style`, brak `h4`–`h6`, brak biblioteki do tabel.
- Responsywność: ≥768 px — klasyczna tabela `table-layout: fixed`, zawijanie tekstu (`overflow-wrap: anywhere`), `width: 100%`; <768 px — każdy wiersz jako blok-karta (nagłówek wiersza + komórki z etykietą planu z `data-label` przez `td::before`), `thead` wizualnie ukryty (ale w DOM), brak poziomego scrolla strony. Wzorzec jak `.comparison-table` (`src/styles/sections.css`).
- Oba motywy: wyłącznie istniejące tokeny (`--color-*`), bez gradientów (allowlista gradientów w testach dopuszcza tylko hero/`.section-pricing ...::before`).

### FR-004 — Treść przełącznika AI (`PRICING_AI_MODES`)
- Etykiety radio: „BYOK”, „Managed AI”; radiogroup `aria-label="AI billing"`, `aria-describedby="pricing-ai-hint"`, roving tabindex, strzałki/Home/End (`resolveNextAiMode` — bez zmian logiki).
- **BYOK** — `cardLines`: „Your own Anthropic / OpenAI / Google Gemini / OpenRouter keys · 0% markup”. `barLines`:
  - „Bring your own Anthropic / OpenAI / Google Gemini / OpenRouter keys”
  - „Keys encrypted at rest, per organization”
  - „0% markup — you pay your AI provider directly”
  - „Keep your own Compliance / ZDR agreements and Tier 4/5 limits”
- **Managed AI (Prepaid Credits)** — `cardLines`: „Platform keys: Claude + OpenAI + Gemini ready in 60 s”, „One invoice · zero key setup · prepaid via Stripe”. `barLines`:
  - „Platform keys for Claude + OpenAI + Gemini — ready in 60 s, zero key setup”
  - „One invoice for plan and AI usage”
  - „Prepaid Credits via Stripe · Optional Auto-Topup”
  - „Top-up packs: $50 / $100 / $250 · Funds never expire”
  - „Hard pause at $0 balance — no surprise bills”
- Usunięte z całej strony: „Provider API rates + 25%”, „$20 in AI credits…”, „Typical PR cost…”, „Prepaid AI Wallet”, „Platform Fee”, „Zero hidden credits” oraz jakikolwiek publiczny procent narzutu Managed AI (jedyny dozwolony „%” to „0% markup” w BYOK).
- Oba warianty zawsze w DOM (nałożone w jednej komórce gridu); nieaktywny: `data-active="false"` + `aria-hidden="true"`. Bez zmian CSS cross-fade.

### FR-005 — Odblask (bez regresji)
`usePricingGlow`, `.pricing-card::before` i `tests/pricing-glow.test.tsx` pozostają bez zmian; odblask działa na 4 kartach (w tym nowych), featured = Team.

## Przypadki brzegowe
- Długie teksty w kartach/tabeli (np. „Enterprise / Self-Hosted”, lista baz) nie powodują poziomego scrolla przy 320 px (`min-width: 0`, `overflow-wrap: anywhere`).
- Zmiana trybu AI nie zmienia wysokości sekcji (oba warianty w jednej komórce; wysokość = max).
- Wiersze „Standard routing” (Starter) i „Standard” (wsparcie Starter/Team) to założenia kopii — brak wzmianki w zgłoszeniu; nie obiecują funkcji spoza zakresu.

## Kryteria sukcesu
- SC-001: 4 karty `$49` / `$149` / `$399` / `from $999`, tylko Team featured z badge „Most popular”.
- SC-002: przełączenie na Managed AI zmienia tylko `[data-ai-variant]` (karty + pasek); snapshot cen/nazw/punktów/CTA/tabeli przed i po jest identyczny.
- SC-003: tabela ma 10 wierszy × 4 plany, `th[scope]`, `data-label`, brak `[style]`.
- SC-004: `document.body.textContent` nie zawiera: „Pro” jako nazwy planu, „+25%”, „$20 in AI credits”, „Platform Fee”.
- SC-005: `npm run typecheck`, `npm test`, `npm run build` zielone.

## Checklista ręcznego QA (dla człowieka / etap `visual_ui_review`, NIE dla Developera)
- 1440 / 1024 / 768 / 375 / 320 px: karty 4 → 2 → 1 kolumna, tabela bez poziomego scrolla strony; na <768 px wiersze jako karty z etykietami planów.
- Motyw dark i light: kontrast tabeli, wyróżniona kolumna Team, odblask kart po hoverze.
- Przełącznik BYOK ↔ Managed AI: brak skoku układu, fokus klawiaturą (strzałki/Home/End).
