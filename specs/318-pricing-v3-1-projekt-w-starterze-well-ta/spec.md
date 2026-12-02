# Specyfikacja: Pricing v3 — 1 projekt w Starterze, Well-Tailored Agents & Factory Constitutions, Full Telemetry (Time Points) i pełna tabela funkcji per tier

**Branch**: `318-pricing-v3-1-projekt-w-starterze-well-ta` · **Bazuje na**: FR #313 (glow, przełącznik AI), FR #314 (Flat Team Fee + tabela)
**Zakres kodu**: `src/components/Pricing.tsx`, `src/styles/sections.css`, `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`
**Język treści na stronie**: English (US) (specyfikacja po polsku). Wszystkie teksty w cudzysłowach/backtickach poniżej są kanoniczne i trafiają do UI dosłownie.

## Uwaga interpretacyjna — kwoty w zgłoszeniu

W treści zgłoszenia znaki `$` zostały „zjedzone” przez interpolację powłoki (`$4`, `$1`, `$3`, `$9`, `$5`, `$2` → pusty ciąg). Odtworzenie:

| W zgłoszeniu | Kanonicznie | Uzasadnienie |
|---|---|---|
| `9 / month` (Starter) | `$49` | `$4` + `9` |
| `49 / month` (Team) | `$149` | `$1` + `49` |
| `99 / month` (Agency / Scale) | `$399` | `$3` + `99` |
| `from 99 / month` (Enterprise) | `from $999` | `$9` + `99` |
| `0 / 00 / 50` (top-upy) | `$50 / $100 / $250` | `$5`+`0`, `$1`+`00`, `$2`+`50` |

Wniosek: **ceny planów i pakiety doładowań pozostają bez zmian względem FR #314** (zgodne z kodem i istniejącymi testami). Kolumny tabeli: `Starter ($49)`, `Team ($149)`, `Agency / Scale ($399)`, `Enterprise (Custom)`.

## Cel

Rozbudować sekcję `#pricing`: (1) nowe treści 4 kart (Starter = **1 project**, nowe pozycje Well-Tailored Agents & Factory Constitutions oraz Full Telemetry / Time Points), (2) usunąć powtarzany na każdej karcie blok `AI Usage` (zostaje wspólny przełącznik + pasek `pricing-ai-bar`), (3) zastąpić 10-wierszową tabelę z FR #314 pełną **pogrupowaną** tabelą funkcji per tier (7 grup, 36 wierszy), (4) dodać pasek „All plans include…” pod tabelą.

Zachowujemy bez regresji: `usePricingGlow` (hook i CSS glow bez zmian), przełącznik `BYOK | Managed AI` (radiogroup, roving tabindex, Arrow/Home/End, cross-fade bez skoku układu), treść `PRICING_AI_MODES.barLines` (w tym `$50 / $100 / $250`), brak publicznego % narzutu Managed AI, monochromatyczny styl editorial (tokeny `--color-*`, Dark/Light, WCAG AA, `tabular-nums`), siatkę kart 4/2/1, kolejność sekcji (`#use-cases` → `#pricing` → `#contact`), nagłówek, eyebrow, lead i hint przełącznika.

## User Stories

### US1 — Cztery karty v3 (P1)
Jako odwiedzający widzę 4 karty (Starter, Team — wyróżniony, Agency / Scale, Enterprise / Self-Hosted) z nowymi opisami, punktami i CTA; Starter komunikuje **1 project**.

### US2 — Wspólny blok AI zamiast powtórzeń na kartach (P1)
Jako odwiedzający nie widzę bloku „AI Usage” na każdej karcie — informację o rozliczaniu AI pokazuje jeden przełącznik nad kartami i jeden pasek `pricing-ai-bar` pod kartami.

### US3 — Pełna pogrupowana tabela funkcji per tier (P1)
Jako odwiedzający porównuję wszystkie funkcje w jednej semantycznej tabeli z 7 grupami; na mobile tabela przewija się poziomo **wyłącznie wewnątrz swojego kontenera** (strona nie ma poziomego overflow 375–1440px+).

### US4 — Pasek „All plans include” (P2)
Pod tabelą widzę pasek ze wspólnymi gwarancjami wszystkich planów.

## Wymagania funkcjonalne

### FR-001 — Karty planów (dosłowna treść)

| id | `name` | `price` / `pricePeriod` | `priceNote` | `badge` / featured |
|---|---|---|---|---|
| `starter` | Starter | `$49` / `/ month` | `Flat team fee · never per-seat` | — |
| `team` | Team | `$149` / `/ month` | `Flat team fee · never per-seat` | `Most popular` / featured |
| `agency` | Agency / Scale | `$399` / `/ month` | `Flat team fee · never per-seat` | — |
| `enterprise` | Enterprise / Self-Hosted | `from $999` / `/ month` | `Custom contract · flat team fee` | — |

`priceNote` zastępuje globalną stałą `PRICING_PRICE_NOTE` (renderowane w `span.pricing-price-note` wewnątrz `p.pricing-price`, jak w #314).

**Opisy (`description`)**:
- Starter: `Try the async pipeline on your own repository. Built for solo builders and a first production project.`
- Team: `For product teams clearing a real backlog in parallel. Adds visual verification, tailored agents & constitutions, and full optimization telemetry.`
- Agency / Scale: `For software houses and agencies delivering across multiple client codebases in parallel.`
- Enterprise / Self-Hosted: `For organizations requiring on-premise infrastructure, strict compliance, and custom governance.`

**Punkty (`points`, w tej kolejności; punkt kończący się `:` renderuje się jako intro bez ikony — mechanizm bez zmian)**:

- **Starter**:
  1. `1 project · Up to 2 users · Up to 2 parallel agents`
  2. `Full 4-role SpecKit pipeline (spec.md, plan.md, tasks.md) in isolated git worktrees`
  3. `Battle-tested Factory Constitutions out of the box (SOLID, DRY, zero placeholders, .specify/memory/constitution.md)`
  4. `Cross-Model Code Review with automated fix loops & 2-iteration cap`
  5. `Per-branch live preview URLs (*.asyncode.dev)`
  6. `Live Agent Stream, in-flight task chat & per-step token, USD & KV-Cache telemetry`
- **Team**:
  1. `Everything in Starter, plus:`
  2. `Up to 10 projects · Up to 10 users · Up to 5 parallel agents`
  3. `Well-tailored agents & editable role constitutions (complexity bands 1–10, per-role & per-ticket overrides)`
  4. `Visual UI Audit & ephemeral multi-DB previews (PostgreSQL, MySQL, SQLite, MongoDB)`
  5. `Tiered SpecKit (Fast-Track / Lite / Full), 10-level Multi-LLM router & min–max model guardrails`
  6. `Code Graph & blast-radius awareness`
  7. `Full Agent Telemetry & Config Checkpoints (Time Points) — Before vs. After cost, latency & quality impact comparison`
  8. `Team RBAC`
- **Agency / Scale**:
  1. `Everything in Team, plus:`
  2. `Unlimited projects · Unlimited users · Up to 12 parallel agents`
  3. `Multi-client / organization isolation & client spectator / PO roles`
  4. `Per-client agent pools & tailored constitutions across heterogeneous stacks (Laravel, Next.js, Python, Go)`
  5. `Automatic Epic splitting for complex multi-module requests`
  6. `Cross-project & per-client cost telemetry for margin control`
  7. `Priority onboarding & support`
- **Enterprise / Self-Hosted**:
  1. `Everything in Agency / Scale, plus:`
  2. `Unlimited parallel agents`
  3. `Self-hosted / On-premise / VPC deployment on your own servers`
  4. `Per-project CLI-first execution with your own CLI tools & VPC/internal LLM providers + API fallback`
  5. `Gross vs. net cost telemetry across CLI & API providers with full on-prem data ownership`
  6. `SSO / SAML, bespoke org-wide compliance/security constitutions & dedicated SLA`

**CTA**:
- Starter: `Get started` → `https://panel.asyncode.ai` (primary) + `Book a live demo` → `#contact` (secondary)
- Team: `Get started` → `https://panel.asyncode.ai` (primary) + `Book a live demo` → `#contact` (secondary)
- Agency / Scale: `Book a live demo` → `#contact` (primary)
- Enterprise / Self-Hosted: `Contact sales` → `#contact` (primary)
- Łącznie 6 linków: 4× `#contact`, 2× `https://panel.asyncode.ai`. Każdy CTA ma `aria-describedby` = id nagłówka karty (bez zmian).

### FR-002 — Usunięcie bloku `AI Usage` z kart
- Karta nie zawiera `div.pricing-ai-usage` ani żadnego `[data-ai-variant]`. Jedyne elementy `[data-ai-variant]` w sekcji to 2 warianty w `div.pricing-ai-bar` (BYOK + Managed AI).
- Pole `cardLines` znika z `PricingAiMode` / `PRICING_AI_MODES` (martwe dane). `barLines`, `label`, `id` oraz `resolveNextAiMode` — bez zmian.
- Pasek `pricing-ai-bar` (etykieta `AI Usage` + nazwa trybu + lista `barLines`, `aria-live="polite"`) — bez zmian treści i zachowania.
- Karta ma 5 logicznych wierszy (head, cena, opis, punkty, CTA) — wyrównanie subgrid aktualizowane z `span 6` na `span 5`; CTA pozostają przyklejone do dołu karty również bez subgridu.

### FR-003 — Pogrupowana tabela porównawcza

**Struktura DOM**:
- `div.pricing-compare` → `h3#pricing-compare-heading` `Compare plans` → `div.pricing-compare-wrap[role="region"][aria-labelledby="pricing-compare-heading"][tabindex="0"]` (fokusowalny kontener scrolla, dostępny z klawiatury) → `table.pricing-compare-table[aria-labelledby="pricing-compare-heading"]`.
- `thead > tr`: 5 × `th[scope="col"]`: `Feature`, następnie dla każdego planu nazwa (`span.pricing-compare-plan`) + cena (`span.pricing-compare-price`): `Starter` `$49`, `Team` `$149`, `Agency / Scale` `$399`, `Enterprise` `Custom`. Tekst komórki po normalizacji białych znaków: `Starter ($49)`, `Team ($149)`, `Agency / Scale ($399)`, `Enterprise (Custom)` (nawiasy częścią treści `span.pricing-compare-price`). Kolumna Team ma klasę `pricing-compare-featured`.
- Dla każdej z 7 grup osobny `tbody.pricing-compare-group`; pierwszy wiersz grupy: `tr.pricing-compare-group-row > th[scope="rowgroup"][colspan="5"]` z tytułem grupy; następnie wiersze funkcji: `th[scope="row"]` + 4 × `td` (kolumna Team z `pricing-compare-featured`).
- Komórka `Yes`: widoczny tekst `Yes` poprzedzony ikoną check (`StrokeIcon`, `aria-hidden`), `td[data-value="yes"]`.
- Komórka `—`: `span[aria-hidden="true"]` z `—` + `span.visually-hidden` `Not included`; `td[data-value="none"]`.
- Pozostałe wartości (np. `Up to 10`, `Multi-DB`, `Self-Hosted`): sam tekst, `td[data-value="text"]`.
- Brak inline `style`, brak `h4`–`h6`, brak `data-label` (układ kart mobilnych z #314 zastąpiony przewijaniem).

**Treść (dosłownie; kolumny: Starter | Team | Agency / Scale | Enterprise)**:

**Scale & Limits**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| Flat team fee (never per-seat) | Yes | Yes | Yes | Yes |
| Projects (repositories) | 1 | Up to 10 | Unlimited | Unlimited |
| Team members / users | Up to 2 | Up to 10 | Unlimited | Unlimited |
| Parallel agents (git worktree) | Up to 2 | Up to 5 | Up to 12 | Unlimited |

**Autonomous Spec-to-PR Pipeline**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| 4-role pipeline (Architect → Designer → Dev → Reviewer) | Yes | Yes | Yes | Yes |
| Spec artifacts (spec.md, ui-spec.md, plan.md, tasks.md) | Yes | Yes | Yes | Yes |
| Isolated git worktree + lossless Git conflict resolution | Yes | Yes | Yes | Yes |
| AI Intake Sidebar, screenshots & awaiting_user_input Q&A | Yes | Yes | Yes | Yes |
| Live Agent Stream & in-flight task chat steering | Yes | Yes | Yes | Yes |
| Automatic Epic splitting (multi-module decomposition) | — | — | Yes | Yes |

**Well-Tailored Agents & Factory Constitutions**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| Battle-tested Factory Constitutions (4 roles + .specify/memory/constitution.md) | Built-in | Customizable | Per-client | Org-wide |
| Well-tailored Agents (editable constitutions, complexity bands 1–10, overrides) | — | Yes | Yes | Yes |
| Per-client agent pools & stack-specific standards | — | — | Yes | Yes |
| Bespoke org-wide compliance/security constitutions & tailoring | — | — | — | Yes |

**Verification & Preview Environments**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| Independent Cross-Model Code Review + self-healing fix loops | Yes | Yes | Yes | Yes |
| Per-branch password-gated previews (*.asyncode.dev) | Basic | Multi-DB | Multi-DB | Own VPC / On-prem |
| Automated Visual UI Audit (live rendered app + fix loops) | — | Yes | Yes | Yes |

**Multi-LLM Routing & Cost Optimization**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| BYOK commercial API keys (0% markup) / Managed Credits | Yes | Yes | Yes | Yes |
| KV-Cache static prefix optimization & 2-iteration loop cap | Yes | Yes | Yes | Yes |
| Configurable per-FR cost cap & zero charge for infra errors | Yes | Yes | Yes | Yes |
| Tiered SpecKit (Fast-Track / Spec Lite / Full) + warm-batching | — | Yes | Yes | Yes |
| 10-level Multi-LLM complexity router (minModel–maxModel) | — | Yes | Yes | Yes |
| Code Graph & blast-radius awareness | — | Yes | Yes | Yes |
| Per-project CLI-first execution + API fallback (own licenses) | — | — | — | Self-Hosted |

**Telemetry & Full Optimization (AI FinOps)**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| Per-step token, USD cost & KV-Cache hit-rate ledger | Yes | Yes | Yes | Yes |
| Full Agent Telemetry (role, stage, model, P95, review loops) | — | Yes | Yes | Yes |
| Config Checkpoints (Time Points) — Before vs. After diff | — | Yes | Yes | Yes |
| Cross-project & per-client margin / cost reporting | — | — | Yes | Yes |
| Gross vs. net cost tracking (CLI + API) & on-prem logs | — | — | — | Yes |

**Governance, Security & Support**
| Feature | Starter | Team | Agency / Scale | Enterprise |
|---|---|---|---|---|
| Encrypted secrets at rest (API keys & Git tokens) | Yes | Yes | Yes | Yes |
| Bilingual UI (EN / PL) | Yes | Yes | Yes | Yes |
| RBAC | Basic | Team RBAC | Multi-client + Spectator / PO | Full RBAC + SSO / SAML |
| Strict multi-client / organization isolation | — | — | Yes | Yes |
| Self-hosted / On-premise / VPC deployment | — | — | — | Yes |
| Dedicated SLA | — | — | — | Yes |
| Support | Standard | Standard | Priority | Dedicated + SLA |

Łącznie: 7 grup, 36 wierszy funkcji (4 + 6 + 4 + 3 + 7 + 5 + 7).

### FR-004 — Responsywność i styl tabeli
- Wszystkie szerokości: `div.pricing-compare-wrap` ma `overflow-x: auto` (scroll wyłącznie w kontenerze), obramowanie i `border-radius` z tokenów; tabela `table-layout: fixed`, `min-width` ~ `760px` (na ≥1024px tabela mieści się w 100% szerokości bez scrolla), `overflow-wrap: anywhere`, `font-variant-numeric: tabular-nums`.
- Pierwsza kolumna (`thead th:first-child`, `tbody th[scope="row"]`) `position: sticky; inset-inline-start: 0` z nieprzezroczystym tłem z tokenu (czytelność przy przewijaniu); wiersz grupy (`th[scope="rowgroup"]`) wyróżniony tłem `--color-bg-soft`, mono/uppercase eyebrow.
- Komórki `data-value="none"` w kolorze `--color-fg-subtle`, `data-value="yes"` w `--color-fg` z ikoną; kontrast WCAG AA w obu motywach (tylko istniejące tokeny `--color-*`, zero gradientów, zero surowych hexów).
- Usunięty blok `@media (max-width: 767px)` z układem „wiersz jako karta” (`display: block`, `td::before { content: attr(data-label) }`) dla `.pricing-compare-table`.
- `:focus-visible` na `.pricing-compare-wrap` — outline z tokenu akcentu (jak inne elementy fokusowalne).
- Strona bez poziomego overflow w zakresie 375–1440px+.

### FR-005 — Pasek „All plans include”
- Bezpośrednio po `div.pricing-compare-wrap`, wewnątrz `div.pricing-compare`: `p.pricing-compare-footnote` o treści (po normalizacji białych znaków) dokładnie: `All plans include: Encrypted secrets at rest · Configurable per-FR cost cap · Zero charges for failed infrastructure runs.` — fragment `All plans include:` w `<strong>`.
- Styl: `--text-small`, `--color-fg-muted`, obramowanie/tło z tokenów, spójny z `pricing-ai-bar`.

### FR-006 — Higiena treści (negatywne)
W tekście sekcji (w obu trybach AI) nie występuje: `1–2 projects`, `1–2 repos`, `1–2`, `+25%`, `$20`, `Typical PR cost`, `Platform Fee`, `Provider API rates`, `Prepaid AI Wallet`, wzorzec `/\bPro\b/`, oraz żaden procent narzutu Managed AI (jedynym `%` w sekcji jest `0% markup` dla BYOK).

## Kryteria akceptacji (testowalne automatycznie)
- AC-1: Starter wszędzie = **1 project** (karta: `1 project · …`; tabela: `Projects (repositories)` → `1`); brak `1–2` w sekcji.
- AC-2: Grupy `Well-Tailored Agents & Factory Constitutions` i `Telemetry & Full Optimization (AI FinOps)` są w tabeli; karty zawierają `Battle-tested Factory Constitutions…` (Starter), `Well-tailored agents…` i `…Config Checkpoints (Time Points)…` (Team); wiersz `Config Checkpoints (Time Points) — Before vs. After diff` = `—` | `Yes` | `Yes` | `Yes`.
- AC-3: Wiersz `Encrypted secrets at rest (API keys & Git tokens)` = `Yes` we wszystkich 4 kolumnach.
- AC-4: Przełącznik `BYOK | Managed AI` działa jak w #314 (ARIA, roving tabindex, Arrow/Home/End, `data-ai-mode`), zmienia wyłącznie pasek `pricing-ai-bar`; karty i tabela identyczne przed/po przełączeniu; brak % narzutu.
- AC-5: `tests/pricing-glow.test.tsx` przechodzi bez modyfikacji; `npm run typecheck`, `npm test`, `npm run build` zielone.
- AC-6: Brak `.pricing-ai-usage` w DOM; 2 elementy `[data-ai-variant]` w sekcji.

## Checklista ręcznego QA (dla człowieka / etap `visual_ui_review` — NIE zadania Developera)
- [ ] 375 / 768 / 1024 / 1440 px: brak poziomego scrolla strony; tabela przewija się w swoim kontenerze na wąskich ekranach, pierwsza kolumna przyklejona.
- [ ] Dark i Light: kontrast nagłówków grup, `—`, `Yes`, kolumny Team (featured) czytelny (WCAG AA).
- [ ] Karty: równe wyrównanie cen/opisów/punktów/CTA w rzędzie (subgrid), Team wyróżniony, glow działa na hover (desktop), brak glow przy reduced-motion.
- [ ] Przełącznik: cross-fade paska bez skoku układu; karty się nie zmieniają.
- [ ] Czytnik ekranu: tabela ogłasza nagłówki kolumn i grup; `—` czytane jako „Not included”.

## Poza zakresem
- Zmiana cen, pakietów doładowań, treści `barLines`, logiki `usePricingGlow`, nawigacji, innych sekcji.
- Integracja z billingiem / Stripe.
