# UI Spec: Synchronizacja sekcji #pricing

Kontrakt wizualny do `spec.md` / `plan.md`. Kierunek: istniejący design system (`src/styles/tokens.css`, `src/styles/sections.css`), bez nowych tokenów, kolorów, fontów, ikon i bez stylów inline. Copy interfejsu: EN-US.

## 1. Kolejność sekcji

1. Header: eyebrow `PRICING`, H2 `Plans for every stage of your backlog.` (bez zmian), nowy lead
2. `.pricing-ai-controls`: przełącznik BYOK ↔ Managed AI (bez zmian)
3. `ul.pricing-grid`: 4 karty Free · Starter · Team · Agency / Scale
4. **`aside.pricing-enterprise-band`** (nowy)
5. `.pricing-ai-bar` (bez zmian)
6. `.pricing-compare`: tabela 5 planów + stopka
7. `.company-automations-panel` (bez zmian)

Lead (dokładny `textContent`; zdanie o opłacie w `<strong>`, jak obecnie):

> Start free ($0) with $5 GitHub Starter Credits—no credit card required. **Flat fee per organization, never per seat.** Bring your own commercial API keys (0% markup) or use prepaid Managed AI Credits.

## 2. Karty Self-Serve

### Układ

| Viewport | Kolumny | Gap | Padding karty |
|---|---|---|---|
| ≥ 1200px | 4 | `--space-24` | `--space-24` |
| 640–1199px | 2 (Free + Starter / Team + Agency) | `--space-24` | `--space-32` |
| ≤ 639px | 1 | `--space-16` | bez zmian (`24`, a na najwęższych `20`) |

- Istniejące breakpointy i anatomia karty (subgrid, 5 wierszy: nazwa+badge → cena → opis → punkty → CTA) pozostają. `.pricing-price-amount` zachowuje `tabular-nums`.
- **Wyrównanie CTA (wymagana poprawka):** Free ma 1 CTA, pozostałe po 2. Dziś `align-self: end` + `margin-top: auto` zrównałoby „Start free” z „Book a live demo”. W bloku `@supports (subgrid)` ≥ 640px ustawić dla `.pricing-card .pricing-actions`: `align-self: start; margin-top: 0`. Główne CTA w rzędzie kart mają wspólną górną krawędź; pod „Start free” zostaje puste miejsce (bez przycisku-wypełniacza).
- Wyróżniona jest wyłącznie Team (`pricing-card--featured`, badge `Most popular`). Free **nie** dostaje badge'a: „No credit card required” występuje tylko jako `.pricing-price-note`, żeby nie konkurowało z Team.
- Starter: bez przekreślonej ceny i bez wzmianki o obniżce ($49 nie może wystąpić nigdzie).
- Poświata `usePricingGlow` działa tylko na 4 kartach w gridzie.

### Treść

| | Free | Starter | Team | Agency / Scale |
|---|---|---|---|---|
| Cena | `$0` `/ month` | `$29` `/ month` | `$149` `/ month` | `$399` `/ month` |
| Nota | `No credit card required` | `Flat team fee · never per-seat` | jak Starter | jak Starter |
| Opis | `Ship your first Feature Requests on your own repository, at no cost.` | `For solo builders and small teams taking their first projects to production.` | bez zmian | bez zmian |
| Primary (`cta-btn`) | `Start free` → `…/register?plan=free` | `Get started` → `?plan=starter` | `Get started` → `?plan=team` | `Get started` → `?plan=agency` |
| Secondary | — | `Book a live demo` → `#contact` | jw. | jw. |

**Punkty** (wiersz kończący się `:` = `.pricing-point--intro`, bez ikony):

**Free**
- `1 project · 1 user · 1 agent`
- `Up to 10 Feature Requests / month`
- `One-time $5 Starter Credits after GitHub verification ($3 per-FR cap)`
- `Then BYOK (0% markup) or prepaid Managed AI Credits`
- `4-role SpecKit pipeline in isolated git worktrees`
- `Deterministic Code Test Gate + Cross-Model Code Review`
- `VS Code Extension & MCP Server (@sfaas/mcp-server)`
- `Per-FR cost breakdown`

**Starter**
- `Everything in Free, plus:`
- `Up to 3 projects · Up to 3 users · Up to 2 parallel agents`
- `Unlimited Feature Requests / month`
- `Tiered SpecKit (Fast-Track / Lite / Full) & 10-level Multi-LLM router`
- `Battle-tested Factory Constitutions out of the box`
- `Per-branch live preview URLs (*.asyncode.dev)`
- `Live Agent Stream & per-step token, USD & KV-Cache telemetry`
- `Live engineering chat support`

**Team**
- `Everything in Starter, plus:`
- `Up to 10 projects · Up to 10 users · Up to 5 parallel agents`
- `Editable role constitutions`
- `Visual UI Audit & multi-DB previews (PostgreSQL, MySQL, SQLite, MongoDB)`
- `Code Graph & Blast-Radius awareness`
- `Code Wiki / Codebase Q&A (Web + VS Code)`
- `Full Agent Telemetry, Config Checkpoints (Time Points) & AI Telemetry Analyst`
- `Team RBAC & live engineering chat support`

**Agency / Scale**
- `Everything in Team, plus:`
- `Unlimited projects · Unlimited users · Up to 12 parallel agents`
- `Multi-client isolation & client PO / spectator roles`
- `Per-client agent pools & constitutions`
- `Automatic Epic splitting for multi-module requests`
- `Cross-project & per-client cost telemetry`
- `Priority onboarding & dedicated support`

## 3. Pas Enterprise / Self-Hosted

Semantyka: `<aside class="pricing-enterprise-band" aria-labelledby="pricing-plan-enterprise">`, **nie** `.pricing-card` i poza `ul`. Kolejność DOM: tożsamość → punkty → akcja.

```
≥1024px
┌──────────────────────────────────────────────────────────────────────────┐
│ Enterprise / Self-Hosted   ✓ Unlimited parallel…  ✓ SSO / SAML           │
│ From $999+ / Custom        ✓ Self-hosted / VPC    ✓ Compliance…          │
│ opis                       ✓ CLI-first + API…     ✓ Dedicated SLA        │ [Contact sales]
│                            ✓ Gross vs. net…                              │
└──────────────────────────────────────────────────────────────────────────┘
640–1023px:  [tożsamość | akcja]  /  [punkty w 2 kolumnach, pełna szerokość]
≤639px:      tożsamość → punkty (1 kolumna) → akcja (pełna szerokość)
```

| Właściwość | Wartość |
|---|---|
| Tło / obrys / promień | `--color-bg-card` / `1px --color-border` / `--radius-lg`; bez akcentu, cienia i poświaty |
| `margin-top` | `--space-24` (≤639px: `--space-16`), równe gapowi gridu |
| Padding | `--space-32` (≤639px: `--space-24`) |
| Kolumny ≥1024px | `minmax(0, 280px) minmax(0, 1fr) 200px`, gap `--space-32`, `align-items: center` |
| Kolumny 640–1023px | `minmax(0, 1fr) 200px`; punkty `grid-column: 1 / -1` |
| Lista punktów | `.pricing-points`; 2 kolumny `minmax(0, 1fr)` ≥640px, gap `--space-12 --space-24` |
| Akcja | `.pricing-actions.pricing-enterprise-actions`; `margin-top: 0` ≥640px; wysokość jak pozostałe CTA |

Treść (klasy współdzielone `.pricing-plan-name`, `.pricing-price*`, `.pricing-plan-description`, `.pricing-point`):
- H3 `#pricing-plan-enterprise`: `Enterprise / Self-Hosted`
- Cena: `.pricing-price-amount` `From $999+`, `.pricing-price-period` `/ Custom`; nota `Custom contract · flat team fee`
- Opis: `For organizations requiring on-premise infrastructure, strict compliance, and custom governance.`
- Punkty: `Unlimited parallel agents` · `Self-hosted / On-prem / VPC deployment` · `CLI-first execution + API fallback` · `Gross vs. net cost telemetry` · `SSO / SAML` · `Org-wide compliance constitutions` · `Dedicated SLA`
- CTA: `<button type="button" class="cta-btn pricing-cta" aria-haspopup="dialog" aria-describedby="pricing-plan-enterprise">Contact sales</button>` → `openContact('enterprise')`

## 4. Tabela „Compare plans”

Nagłówki: `Feature` | `Free ($0)` | `Starter ($29)` | `Team ($149)` (featured) | `Agency / Scale ($399)` | `Enterprise (Custom)`. `colSpan` wiersza grupy = 6.

### Zmiany wierszy (Free / Starter / Team / Agency / Enterprise)

| Grupa | Wiersz | Wartości |
|---|---|---|
| Scale & Limits | Projects (repositories) | `1` / `Up to 3` / `Up to 10` / `Unlimited` / `Unlimited` |
| | Team members / users | `1` / `Up to 3` / `Up to 10` / `Unlimited` / `Unlimited` |
| | Parallel agents (git worktree) | `1` / `Up to 2` / `Up to 5` / `Up to 12` / `Unlimited` |
| | **Monthly Feature Requests** (nowy) | `Up to 10 / mo` / `Unlimited` ×4 |
| | **One-time $5 Starter Credits (GitHub verified)** (nowy) | `Yes ($3/FR cap)` / `—` ×4 |
| Multi-LLM Routing | Tiered SpecKit…; 10-level Multi-LLM… | `—` / `Yes` ×4 |
| **IDE Integration & Developer Ecosystem** (nowa, po „Telemetry & Full Optimization”, przed „Governance”) | VS Code Extension | `Yes` ×5 |
| | Code Wiki & Codebase Q&A (Web + VS Code) | `—` / `—` / `Yes` ×3 |
| | MCP Server (@sfaas/mcp-server) | `Yes` ×5 |

### Kolumna Free w pozostałych wierszach

Zasada: Free nie może obiecywać w tabeli tego, co karta Starter dopiero dodaje.

- `Yes`: Flat team fee, 4-role pipeline, Spec artifacts, Isolated worktree, AI Intake, Cross-Model Review, Test Gate, BYOK / Managed Credits, KV-Cache, Cost cap, Encrypted secrets, Bilingual UI.
- `—`: Live Agent Stream, Factory Constitutions, Branch previews, RBAC, Support & Onboarding oraz każdy wiersz, w którym Starter ma `—`.
- Per-step ledger: `Per-FR breakdown`.

Stopka „All plans include” kłóciłaby się z `—` w Support dla Free. Z `PRICING_ALL_PLANS_INCLUDE` usunąć czwartą pozycję (onboarding + chat); wsparcie pokazuje już wiersz tabeli i karty.

### Układ i scroll

| | ≥1024px | 768–1023px | ≤767px |
|---|---|---|---|
| `Feature` | 25% | 25% | `156px`, padding `--space-12` |
| Kolumny planów | 5 × 15% | 5 × 15% | równy podział reszty, ≥ 124px |
| `min-width` tabeli | `860px` | `860px` | `860px` |

- Scroll wyłącznie w `.pricing-compare-wrap`; `document.documentElement.scrollWidth === clientWidth` przy 375px.
- `Feature` sticky z nieprzezroczystym tłem i `border-right`: tekst planów nie może przebijać. Przy 375px widać jedną pełną kolumnę planu i fragment następnej; ucięta kolumna jest wskazówką przewijania.
- Tytuł grupy ma pozostać widoczny przy przewijaniu: komórka na całą szerokość nie ma luzu dla sticky, więc tytuł owinąć w `<span class="pricing-compare-group-title">` (`display: inline-block; position: sticky; inset-inline-start: var(--space-12)`).
- Zachować `tabIndex={0}`, `role="region"`, focus ring oraz `renderCompareCell` (✓ + `Yes`; `—` + ukryte `Not included`).

## 5. Stany

| Stan | Zachowanie |
|---|---|
| Loading / Error / Empty | Nie dotyczy: dane statyczne. Wysyłkę i błędy formularza obsługuje istniejący `ContactModal` (bez zmian) |
| Hover / focus | Karty i CTA jak dziś; pas bez efektu hover. Każde CTA i `.pricing-compare-wrap` z widocznym `:focus-visible` |
| Modal | `Contact sales` otwiera temat `Enterprise plan`; `Escape` zamyka, fokus wraca na przycisk |
| BYOK ↔ Managed AI | Zmienia wyłącznie `.pricing-ai-bar`; ceny, karty i pas bez przesunięć |
| Overflow | `min-width: 0` + `overflow-wrap: anywhere` w dzieciach gridu; `@sfaas/mcp-server` i listy baz mogą się łamać |

## 6. Kontrast i dostępność

- Tekst ≥ 4.5:1, ikony ≥ 3:1 w obu motywach. Wyłącznie tokeny: `--color-fg` (nazwy, ceny, `Yes`), `--color-fg-muted` (opisy, punkty, wartości), `--color-fg-subtle` (noty, okresy, `—`), `--color-accent-brand` (badge, ✓ w tabeli). Pas nie wymaga nadpisań `:root[data-theme='light']`.
- Hierarchia H2 → H3 (bez h4–h6). `aria-describedby` każdego CTA wskazuje nagłówek planu, bo etykiety się powtarzają.
- Cele dotykowe CTA ≥ 44px; kolejność fokusu = kolejność wizualna.

## 7. Kryteria odbioru wizualnego (Dark i Light)

1. **1440×900**: 4 karty w rzędzie, wspólna linia cen i górna krawędź primary CTA; pas pod kartami ma ich łączną szerokość; tabela bez scrolla.
2. **768–900px**: grid 2×2; pas w układzie dwukolumnowym.
3. **375 / 390px**: 1 kolumna; `Contact sales` na pełną szerokość; tabela przewija się ze sticky `Feature`; strona bez poziomego overflow.
4. Dokładnie jeden plan wyróżniony (Team) w kartach i w tabeli.
5. W `#pricing`: 4 linki `?plan=free|starter|team|agency`, 3 linki `#contact`, 1 przycisk `Contact sales`; brak `$49`, jedyny procent to `0%`.
