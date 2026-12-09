# UI Spec: Synchronizacja sekcji `#pricing`

Uzupełnia `spec.md` (treść, kryteria) i `plan.md` (pliki, symbole). Rozstrzyga układ, finalne copy EN-US, wartości tabeli i stany. Nazwy klas bez prefiksu `NEW` już istnieją w `src/styles/sections.css` i zachowują obecny wygląd.

## 1. Kierunek wizualny

- Istniejący design system: monochromatyczna baza, jeden akcent `--color-accent-brand`, obramowania `1px`, `--radius-lg`, siatka 4/8 px. **Zero nowych tokenów, kolorów hex, ikon i bibliotek.**
- Najmocniejszy akcent sekcji to karta Team (obramowanie brand, glow, jedyny badge). Free nie dostaje badge'a — „No credit card required" jest notką pod ceną. Pas Enterprise jest spokojniejszy od kart.
- Obniżka Startera jest cicha: bez przekreślonej ceny i etykiety „Save" (`$49` nie może wystąpić w UI).

## 2. Układ sekcji (kolejność DOM)

1. `.pricing-header` → 2. `.pricing-ai-controls` → 3. `ul.pricing-grid` (4 × `.pricing-card`) → 4. **NEW** `article.pricing-enterprise-bar` → 5. `.pricing-ai-bar` → 6. `.pricing-compare` → 7. `.company-automations-panel`.

| Viewport | Karty | Pas Enterprise | Tabela |
|---|---|---|---|
| ≥ 1200 px | 4 kolumny, gap 24 | 3 strefy w rzędzie | mieści się bez scrolla |
| 1024–1199 px | 2 × 2 | 3 strefy w rzędzie | mieści się lub scroll |
| 640–1023 px | 2 × 2 | nagłówek + CTA w rzędzie, punkty pod spodem w 2 kolumnach | scroll wewnątrz `.pricing-compare-wrap` |
| < 640 px | 1 kolumna, gap 16 | stos 1-kolumnowy, CTA na końcu, pełna szerokość | scroll + sticky `Feature` |

Strona nigdy nie ma poziomego scrolla (sprawdzić 375, 390, 768, 1024, 1440).

## 3. Nagłówek

Eyebrow, H2 i hint przełącznika bez zmian. Lead (pierwsze zdanie w `<strong>`, reszta zwykła):

> **Start free ($0) with $5 GitHub Starter Credits—no credit card required.** Flat fee per organization, never per seat. Bring your own commercial API keys (0% markup) or use prepaid Managed AI Credits.

## 4. Karty Self-Serve

Anatomia karty bez zmian: nagłówek → cena → opis → punkty → akcje (5 rzędów subgrid).

**Zmiana wyrównania CTA:** Free ma jeden przycisk, pozostałe dwa. Przy obecnym dosunięciu do dołu „Start free" wypadłby w linii „Book a live demo". W bloku `@supports subgrid` / `min-width: 640px` ustawić `.pricing-actions { align-self: start; margin-top: 0; }` — wszystkie Primary CTA w rzędzie leżą na jednej linii.

Ceny: `.pricing-price-amount` (`tabular-nums`) + `.pricing-price-period` = `/ month`. Punkt zakończony `:` renderuje się jako `.pricing-point--intro` bez ikony.

### Free — `$0` / month
- Nota: `No credit card required`
- Opis: `Ship your first reviewed pull requests on your own repository before choosing a paid plan.`
- Punkty:
  1. `1 project · 1 user · 1 agent`
  2. `Up to 10 Feature Requests / month`
  3. `One-time $5 Starter Credits after GitHub verification ($3 per-FR cap)`
  4. `Then BYOK (0% markup) or Managed AI Credits`
  5. `4-role SpecKit pipeline in isolated git worktrees`
  6. `Deterministic Code Test Gate + Cross-Model Code Review`
  7. `VS Code Extension & MCP Server (@sfaas/mcp-server)`
  8. `Per-FR cost breakdown`
- CTA: Primary `Start free` → `PANEL_REGISTER_FREE_URL`

### Starter — `$29` / month
- Nota: `Flat team fee · never per-seat`
- Opis: `For solo builders and small teams shipping to production every week.`
- Punkty:
  1. `Everything in Free, plus:`
  2. `Up to 3 projects · Up to 3 users · Up to 2 parallel agents`
  3. `Unlimited Feature Requests / month`
  4. `Tiered SpecKit (Fast-Track / Lite / Full) & 10-level Multi-LLM router`
  5. `Factory Constitutions out of the box`
  6. `Per-branch live preview URLs (*.asyncode.dev)`
  7. `Live Agent Stream & per-step telemetry`
- CTA: Primary `Get started` → `?plan=starter`; Secondary `Book a live demo` → `#contact`

### Team — `$149` / month (featured, badge `Most popular`)
- Nota i opis: bez zmian.
- Punkty:
  1. `Everything in Starter, plus:`
  2. `Up to 10 projects · Up to 10 users · Up to 5 parallel agents`
  3. `Editable role constitutions`
  4. `Visual UI Audit & multi-DB previews (PostgreSQL, MySQL, SQLite, MongoDB)`
  5. `Code Graph + Blast-Radius awareness`
  6. `Code Wiki & Codebase Q&A (Web + VS Code)`
  7. `Full Telemetry + Time Points + AI Telemetry Analyst`
  8. `Team RBAC & live engineering chat support`
- CTA: `Get started` → `?plan=team`; `Book a live demo` → `#contact`

### Agency / Scale — `$399` / month
- Nota i opis: bez zmian.
- Punkty:
  1. `Everything in Team, plus:`
  2. `Unlimited projects · Unlimited users · Up to 12 parallel agents`
  3. `Multi-client isolation & client PO / spectator roles`
  4. `Per-client agent pools & constitutions`
  5. `Automatic Epic splitting`
  6. `Cross-project & per-client cost telemetry`
  7. `Priority onboarding & dedicated support`
- CTA: `Get started` → `?plan=agency`; `Book a live demo` → `#contact`

## 5. Pas Enterprise / Self-Hosted (NEW `.pricing-enterprise-bar`)

```
≥1024  ┌─────────────────────────────────────────────────────────────────────┐
       │ Enterprise / Self-Hosted │ Everything in Agency / Scale, plus: │     │
       │ From $999+ / Custom      │ ✓ …              ✓ …               │[CTA]│
       │ opis                     │ ✓ …              ✓ …               │     │
       └─────────────────────────────────────────────────────────────────────┘
<640   nazwa → cena → opis → punkty (1 kolumna) → CTA (100% szerokości)
```

Struktura:
```html
<article class="pricing-enterprise-bar" aria-labelledby="pricing-plan-enterprise">
  <div class="pricing-enterprise-intro">  <!-- h3#pricing-plan-enterprise.pricing-plan-name, p.pricing-price, p.pricing-plan-description -->
  <div class="pricing-enterprise-body">   <!-- p.pricing-point--intro + ul.pricing-points -->
  <div class="pricing-actions pricing-enterprise-actions"> <!-- button -->
</article>
```

| Właściwość | Wartość |
|---|---|
| Odstęp od kart | `margin-top: var(--space-24)`; < 640: `--space-16` (= gap kart) |
| Powierzchnia | `--color-bg-card`, `1px solid --color-border`, `--radius-lg`, bez cienia i bez glow |
| Padding | `--space-32`; < 640: `--space-24` |
| ≥ 1024 px | `grid-template-columns: minmax(0, 240px) minmax(0, 1fr) auto; gap: var(--space-32); align-items: center` |
| 640–1023 px | areas `"intro actions" "body body"`, kolumny `minmax(0,1fr) auto`, gap 24 |
| < 640 px | 1 kolumna, gap 20 |
| Punkty | ≥ 640: 2 kolumny `repeat(2, minmax(0,1fr))`, gap `8px 24px`; < 640: 1 kolumna |
| CTA | `cta-btn-secondary pricing-cta`; ≥ 640: `width: auto; min-width: 160px`; < 640: 100% |

- **Nie** dodawać klasy `.pricing-card` (uruchomiłaby glow i subgrid). Wszystkie strefy `min-width: 0`.
- CTA jest drugorzędne, żeby nie dokładać piątego pełnego przycisku i nie konkurować z Team; w `PRICING_ENTERPRISE_PLAN` `variant: 'secondary'`. Regułę `.pricing-card .cta-btn-secondary:hover` rozszerzyć o `.pricing-enterprise-bar` (inaczej hover nie zmienia tła).
- Copy:
  - Nazwa: `Enterprise / Self-Hosted`
  - Cena: amount `From $999+`, period `/ Custom`, nota `Custom contract · flat team fee`
  - Opis: bez zmian (`For organizations requiring on-premise infrastructure, strict compliance, and custom governance.`)
  - Intro: `Everything in Agency / Scale, plus:`
  - Punkty: `Unlimited parallel agents` · `Self-hosted / On-prem / VPC deployment` · `CLI-first execution + API fallback` · `Gross vs. net cost telemetry` · `SSO / SAML` · `Compliance constitutions` · `Dedicated SLA`
  - CTA: `Contact sales`, `type="button"`, `aria-haspopup="dialog"`, `aria-describedby="pricing-plan-enterprise"`, `openContact('enterprise')`

## 6. Tabela „Compare plans"

Nagłówki: `Feature` | `Free ($0)` | `Starter ($29)` | `Team ($149)` (featured) | `Agency / Scale ($399)` | `Enterprise (Custom)`. `colSpan={6}`.

### Wymiary
`table-layout: fixed` ignoruje `min-width` komórek — o szerokości kolumn na mobile decyduje `min-width` **tabeli**.

| Viewport | `min-width` tabeli | `Feature` | Kolumna planu |
|---|---|---|---|
| ≥ 768 px | 900 px | 28% | 14.4% |
| < 768 px | **770 px** (nadpisuje 900) | 150 px, sticky | auto → 124 px |

Na 375 px obok sticky kolumny widać ok. 1,5 kolumny planu; ucięta kolumna jest wskazówką przewijania, więc dodatkowy hint jest zbędny.

- **Sticky tytuły grup:** `th` z `colSpan` zajmuje całą szerokość, więc jego `sticky` nie działa i tytuł odjeżdża. Owinąć tytuł w NEW `<span class="pricing-compare-group-title">`: `position: sticky; inset-inline-start: var(--space-12); display: inline-block; max-width: min(280px, 70vw)`.
- Tła sticky kolumny pozostają nieprzezroczyste (`--color-bg-card` / `--color-bg-soft`); `border-right` oddziela ją od przewijanej treści.
- Kontener: `tabIndex=0`, `role="region"`, focus-ring — bez zmian (przewijanie strzałkami).

### Wartości (✓ = `Yes`, — = brak)
Kolumny Team / Agency / Enterprise istniejących wierszy pozostają bez zmian. Wiersze nowe pogrubione.

| Grupa | Wiersz | Free | Starter | Team | Agency | Ent. |
|---|---|---|---|---|---|---|
| Scale & Limits | Flat team fee | ✓ | ✓ | · | · | · |
| | Projects | `1` | `Up to 3` | · | · | · |
| | Users | `1` | `Up to 3` | · | · | · |
| | Parallel agents | `1` | `Up to 2` | · | · | · |
| | **Monthly Feature Requests** | `Up to 10/mo` | `Unlimited` | `Unlimited` | `Unlimited` | `Unlimited` |
| | **One-time $5 Starter Credits (GitHub verified)** | `Yes ($3/FR cap)` | — | — | — | — |
| Pipeline | 4-role, Spec artifacts, Worktree, AI Intake | ✓ | ✓ | · | · | · |
| | Live Agent Stream | — | ✓ | · | · | · |
| | Epic splitting | — | — | · | · | · |
| Agents & Constitutions | Factory Constitutions | — | `Built-in` | · | · | · |
| | pozostałe 3 wiersze | — | — | · | · | · |
| Verification | Cross-Model Review, Test Gate | ✓ | ✓ | · | · | · |
| | Branch previews | — | `Basic` | · | · | · |
| | Visual UI Audit | — | — | · | · | · |
| Routing & Cost | BYOK / Managed, KV-Cache, Cost cap | ✓ | ✓ | · | · | · |
| | Tiered SpecKit, 10-level router | — | **✓** | · | · | · |
| | Code Graph, CLI-first | — | — | · | · | · |
| **IDE Integration & Developer Ecosystem** (po Routing & Cost) | **VS Code Extension** | ✓ | ✓ | ✓ | ✓ | ✓ |
| | **Code Wiki & Codebase Q&A (Web + VS Code)** | — | — | ✓ | ✓ | ✓ |
| | **MCP Server (@sfaas/mcp-server)** | ✓ | ✓ | ✓ | ✓ | ✓ |
| Telemetry | Per-step ledger | `Per-FR breakdown` | ✓ | · | · | · |
| | pozostałe wiersze | — | — | · | · | · |
| Governance | Encrypted secrets, Bilingual UI | ✓ | ✓ | · | · | · |
| | RBAC | — | `Basic` | · | · | · |
| | Support & Onboarding | — | bez zmian | · | · | · |
| | pozostałe wiersze | — | — | · | · | · |

**Stopka „All plans include":** usunąć czwarty element (`Hands-on onboarding & live engineering chat support…`) — z planem Free zdanie przestaje być prawdziwe. Pozostałe trzy elementy i linia o kosztach tokenów bez zmian. *Do potwierdzenia przez właściciela produktu: zakres wsparcia w planie Free; ticket go nie wymienia, więc domyślnie nie obiecujemy.*

## 7. Stany

| Element | Stan |
|---|---|
| Loading / Empty | Nie dotyczy: treść statyczna, bez zapytań. |
| Error / Pending | Obsługuje istniejący `ContactModal` (walidacja, wysyłka, błąd); bez zmian. |
| Populated / Overflow | `overflow-wrap: anywhere` i `min-width: 0` na długich ciągach (`@sfaas/mcp-server`, `*.asyncode.dev`); punkty zawijają się, nie są ucinane. |
| Przełącznik AI | Zmienia wyłącznie `.pricing-ai-bar`; brak przesunięcia układu. |
| Przyciski | Istniejące hover / active / `:focus-visible`. |
| Modal | Po zamknięciu fokus wraca na `Contact sales` (istniejące zachowanie). |

## 8. Dostępność i motywy

- Kontrast AA (≥ 4.5:1) w Light i Dark przez istniejące tokeny: treść `--color-fg` / `--color-fg-muted`, noty i `—` `--color-fg-subtle`. Nie używać `opacity` na tekście.
- Nagłówki: `h2` → `h3` (4 karty, pas Enterprise, Compare plans, Company-wide). Bez `h4–h6`.
- `—` zachowuje ukryty tekst „Not included"; `Yes` pozostaje widocznym tekstem obok ikony (informacja nie tylko kolorem).
- Dotyk: CTA ≥ 44 px. Bez stylów inline.
- `forced-colors`: `.pricing-enterprise-bar { background: Canvas; border-color: CanvasText; }`.
- Pas nie ma animacji; `prefers-reduced-motion` bez dodatkowych reguł.

## 9. Checklista wizualnego audytu (P0/P1)

- [ ] 4 karty `$0 / $29 / $149 / $399`; grid 4/2/1; Primary CTA w rzędzie wyrównane; tylko Team wyróżniony.
- [ ] Linki `?plan=free|starter|team|agency`; `$49` nie występuje nigdzie.
- [ ] Pas Enterprise bezpośrednio pod kartami, bez overflow na 375/768/1440; `Contact sales` otwiera modal „Enterprise plan".
- [ ] Tabela 6 kolumn, 8 grup; na 375 px przewija się tylko kontener, `Feature` sticky i bez prześwitywania treści.
- [ ] Przełącznik BYOK ↔ Managed AI i panel Company-wide działają jak wcześniej.
- [ ] Czytelność w Light i Dark.
