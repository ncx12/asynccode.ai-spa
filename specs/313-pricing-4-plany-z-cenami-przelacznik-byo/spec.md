# Feature Specification: Pricing — 4 plany z cenami, przełącznik BYOK / Managed AI i efekt odblasku na kartach

**Feature Branch**: `313-pricing-4-plany-z-cenami-przelacznik-byo`
**Status**: Ready for implementation
**Scope**: `src/components/Pricing.tsx`, `src/styles/sections.css`, nowy hook `src/hooks/usePricingGlow.ts`, testy `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`, nowy test `tests/pricing-glow.test.tsx`.

## Kontekst

Sekcja `#pricing` pokazuje dziś 3 plany z ceną „Price TBA” / „Custom”, osobną listę `ul.pricing-model` (Platform Fee / BYOK / Managed AI) oraz lead z dopiskiem „Final pricing will be announced”. Testy aktywnie pilnują braku kwot (`not.toMatch(/[$€£]\s?\d/)`). Feature wprowadza realny cennik, przełącznik sposobu rozliczania AI oraz efekt poświaty na kartach.

## User Scenarios

### US1 — Odwiedzający widzi 4 plany z cenami (P1)

Jako potencjalny klient chcę zobaczyć 4 plany z miesięczną ceną, żeby od razu ocenić koszt platformy.

**Acceptance**:
1. Sekcja renderuje dokładnie 4 karty w kolejności: Starter `$49`, Pro `$149`, Team `$399`, Enterprise `Custom`.
2. Plany z ceną liczbową pokazują okres `/ month`; Enterprise pokazuje wyłącznie `Custom` (bez okresu).
3. Karta Pro ma klasę `pricing-card--featured` oraz widoczną plakietkę „Most popular”.
4. Tekst „Price TBA” ani „Final pricing will be announced” nie występuje w sekcji.

### US2 — Przełącznik BYOK / Managed AI (P1)

Jako klient chcę przełączyć sposób rozliczania AI i zobaczyć, co to oznacza, bez zmiany ceny planu.

**Acceptance**:
1. Nad siatką kart jest przełącznik segmentowy z dwiema opcjami `BYOK` i `Managed AI`; domyślnie zaznaczony jest `BYOK`.
2. Przełączenie zmienia wyłącznie wiersz „AI Usage” w każdej karcie oraz pasek informacyjny pod siatką. Ceny, nazwy, opisy, punkty i CTA planów pozostają identyczne.
3. Przełącznik jest obsługiwalny klawiaturą (Tab wchodzi na zaznaczoną opcję; ←/→/↑/↓ zmieniają wybór i przenoszą fokus; Home/End skok na pierwszą/ostatnią; Space/Enter na sfokusowanej opcji ją wybiera) i ma semantykę ARIA `radiogroup` / `radio` z `aria-checked`.
4. Zmiana treści jest animowana (cross-fade) bez skoku układu: wysokość wiersza AI Usage i paska jest stała niezależnie od trybu.

### US3 — Efekt odblasku na kartach (P2)

Jako odwiedzający na desktopie z myszą widzę poświatę podążającą za kursorem po karcie planu, mocniejszą na karcie Pro.

**Acceptance**:
1. Na urządzeniach `(hover: hover) and (pointer: fine)` bez `prefers-reduced-motion: reduce` ruch kursora nad kartą przesuwa poświatę (zmienne CSS `--pricing-glow-x` / `--pricing-glow-y`).
2. Na dotyku i przy `prefers-reduced-motion: reduce` efekt jest statyczny: brak nasłuchu ruchu, poświata nie podąża za kursorem (karta Pro ma statyczną, subtelną poświatę u góry).
3. Kolor poświaty pochodzi z tokenów `--color-accent-brand` / `--color-accent-brand-soft`, więc działa w trybie ciemnym i jasnym (FR #254).
4. Przy `forced-colors: active` poświata jest ukryta.
5. Brak atrybutu `style` w DOM w stanie początkowym (zmienne ustawiane tylko w trakcie interakcji i czyszczone po opuszczeniu karty).

### US4 — Narracja „zero ukrytych kredytów” (P1)

**Acceptance**:
1. Lead sekcji brzmi dokładnie: „Flat monthly Platform Fee. Zero hidden credits: pay your AI provider directly with BYOK, or top up a transparent Managed AI wallet.”
2. Nagłówek H2 pozostaje: „Plans for every stage of your backlog.”

## Functional Requirements

- **FR-001**: `PRICING_PLANS` zawiera 4 plany (`starter`, `pro`, `team`, `enterprise`) z polami `price` (`'$49' | '$149' | '$399' | 'Custom'`) i opcjonalnym `pricePeriod` (`'/ month'` dla planów z kwotą).
- **FR-002**: Plan `pro` ma `featured: true` i plakietkę `Most popular` (`.pricing-badge`).
- **FR-003**: Treść planu Team:
  - description: „For teams running several repositories in parallel. Adds shared governance and higher throughput.”
  - points: „Everything in Pro”, „Higher parallel ticket capacity”, „Multiple projects under one organization”, „Role-based access control for your team”, „Priority support during onboarding”.
  - CTA: „Book a live demo” → `#contact` (primary).
  - Treść planów Starter / Pro / Enterprise (opisy, punkty, CTA) pozostaje bez zmian.
- **FR-004**: Usunięta zostaje lista `ul.pricing-model` i stała `PRICING_MODEL` / typ `PricingModelItem` / `PricingModelId` oraz CSS `.pricing-model*` (zastąpione przez przełącznik i pasek informacyjny).
- **FR-005**: Stała `PRICING_AI_MODES` (typ `PricingAiModeId = 'byok' | 'managed-ai'`) opisuje tryby:
  - `byok`: label `BYOK`; card line: „Your own API keys · 0% markup · billed directly by Anthropic / OpenAI / Google”.
  - `managed-ai`: label `Managed AI`; card line: „Prepaid AI Wallet (USD) · 1 consolidated invoice · No API keys needed”; rate: „Provider API rates + 25%”.
- **FR-006**: Każda karta ma wiersz `.pricing-ai-usage` z etykietą „AI Usage” i treścią aktywnego trybu (dla Managed AI dodatkowo linia stawki „Provider API rates + 25%”).
- **FR-007**: Pasek `.pricing-ai-bar` pod siatką pokazuje dla aktywnego trybu:
  - BYOK: „Your own API keys · 0% markup · billed directly by Anthropic / OpenAI / Google”.
  - Managed AI: „Provider API rates + 25%”; „Typical PR cost: ~$2–$4 small fix · ~$6–$10 medium feature”; „Top-up packs: $50 / $100 / $250 · Funds never expire · Optional Auto-Topup”; „$20 in AI credits included with your first month”.
- **FR-008**: Przełącznik: kontener `role="radiogroup"` z `aria-label="AI billing"`, opcje `<button type="button" role="radio" aria-checked>` z roving `tabIndex` (0 dla zaznaczonej, -1 dla pozostałej). Sekcja ma atrybut `data-ai-mode` równy aktywnemu trybowi.
- **FR-009**: Bez skoku układu: obie warianty treści (BYOK i Managed AI) są renderowane w tej samej komórce CSS grid (`grid-area: 1 / 1`), nieaktywny ma `aria-hidden="true"` i `data-active="false"` (CSS: `visibility: hidden; opacity: 0`). Przejście `opacity` + `transform` tylko w `@media (prefers-reduced-motion: no-preference)`. Pasek `.pricing-ai-bar` ma `aria-live="polite"`.
- **FR-010**: Poświata: pseudo-element `.section-pricing .pricing-card::before` z `radial-gradient` w pozycji `var(--pricing-glow-x, 50%) var(--pricing-glow-y, 0%)`, opacity 0 domyślnie, widoczna na `:hover` tylko w media `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`. Karta wyróżniona ma wyższą intensywność (`--pricing-glow-strength`) oraz statyczną poświatę poza tym media query. `@media (forced-colors: active)` → `display: none`.
- **FR-011**: Hook `usePricingGlow(gridRef)` (nowy plik `src/hooks/usePricingGlow.ts`) podpina pojedyncze delegowane nasłuchy `pointermove` / `pointerleave` na siatce wyłącznie gdy `matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')` jest spełnione, reaguje na zmianę media query, ignoruje `pointerType !== 'mouse'`, aktualizuje zmienne w `requestAnimationFrame` i usuwa je (`removeProperty`) po opuszczeniu karty oraz przy unmount. Pozycja liczona czystą funkcją `computePricingGlowPosition()` reużywającą `normalizePointerAxis()` z `src/lib/parallax.ts`.
- **FR-012**: Siatka responsywna: 4 kolumny ≥1200px, 2 kolumny 640–1199px, 1 kolumna <640px; przełącznik zawsze nad siatką; brak poziomego scrolla (`min-width: 0`, `overflow-wrap: anywhere`, pasek zawija się).
- **FR-013**: Brak nowych zależności npm; brak atrybutów `style` w SSR/initial render; brak nagłówków h4–h6.

## Non-Functional

- Dostępność: fokus widoczny (`:focus-visible`) na opcjach przełącznika; kontrast tekstu z istniejących tokenów.
- Wydajność: jeden listener na siatkę, aktualizacja w rAF, `pointer-events: none` na pseudo-elemencie.

## Out of Scope

- Rozliczenia roczne, waluty inne niż USD, realna integracja z portfelem/Stripe.
- Zmiany nawigacji, sekcji `#contact` i pozostałych sekcji.

## Manual QA Checklist (dla człowieka / etap `visual_ui_review`, NIE dla Developera)

- [ ] Desktop dark + light: poświata podąża za kursorem, na Pro jest wyraźniejsza.
- [ ] Emulacja `prefers-reduced-motion: reduce`: brak podążania i brak animacji cross-fade.
- [ ] Mobile 360px: karty w jednej kolumnie, przełącznik nad nimi, brak poziomego scrolla.
- [ ] Przełączanie BYOK ↔ Managed AI nie powoduje skoku układu.
- [ ] Nawigacja klawiaturą po przełączniku (Tab, strzałki, Home/End) i odczyt czytnikiem ekranu.
