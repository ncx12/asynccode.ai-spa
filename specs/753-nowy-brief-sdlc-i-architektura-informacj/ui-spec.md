# UI Spec: Nowy brief SDLC i architektura informacji (docs + nawigacja)

**Feature branch:** `753-nowy-brief-sdlc-i-architektura-informacj`
**Etap:** `design_ui`. Kontrakt interfejsu dla T001 (nawigacja, kolejność sekcji) i T002 (brief).
**Charakter zmiany:** wyłącznie architektura informacji i copy nawigacji. **Nie powstają nowe komponenty, klasy CSS, tokeny ani zasoby graficzne.** Ten dokument ustala, co musi zostać wizualnie bez zmian, a co zmienia się w odbiorze strony.

---

## 1. Zasady nadrzędne (Design System First)

| Zasada | Obowiązek w tym feature |
|---|---|
| Zero nowych stylów | Nie zmieniamy `src/styles/*.css`. Nie dodajemy stylów inline, ikon, badge'y ani separatorów w nawigacji. Wyjątek: awaryjny fallback szerokości z §5.3, ale tylko gdy test w przeglądarce wykaże overflow. |
| Istniejące klasy | Topbar: `.topbar`, `.topbar-inner`, `.topbar-nav`, `.topbar-link` (+ `.is-active`, `::before` pigułka hover, `::after` wskaźnik 2px), `.topbar-actions`, `.topbar-login`, `.topbar-cta`, `.topbar-menu-toggle`. Stopka: `.footer-nav`, mapowana z tych samych `NAV_LINKS`. |
| Tokeny | Typografia linków `var(--text-small)` (14px, 500, sentence case, `letter-spacing: normal`). Kolory `--color-fg-muted` → `--color-fg` (hover/active). Tło hover `--color-bg-card-hover`. Wysokość kontrolek `--topbar-control-h: 44px`. Light i Dark Mode działają automatycznie przez `html[data-theme]`. |
| Jeden Primary CTA | W topbarze jedynym akcentem pierwszorzędnym zostaje `Start free` (`.topbar-cta`). `Log in` zostaje w stylu ghost. Nowe etykiety linków niczego nie wyróżniają kolorem. |

---

## 2. Architektura informacji: mapa narracji

### 2.1 Kolejność `main > section` (docelowa)

```
 ┌─ OBIETNICA ──────────────────────────────────────────────┐
 │ 1 #hero          Hero                 P1 P2             │
 │ 2 #shift         TheShift             P3                │
 ├─ INŻYNIER + AGENCI ──────────── nav: "Engineers & Agents"┤
 │ 3 #vscode        VsCodeWorkflow       P1 P2   ◄ PRZENIESIONA
 ├─ ZAMKNIĘTY SDLC ──────────────── nav: "Closed SDLC" ──────┤
 │ 4 #ai-assistant  AiAssistantShowcase  P4  (1 Intake)     │
 │ 5 #how           HowItWorks           P3 P4 P5 (2–3, Preview, Merge)
 ├─ JAKOŚĆ I KOSZT ──────────────── nav: "Quality & Cost" ───┤
 │ 6 #quality       QualityGate          P4 P5 (4 Quality Gate)
 │ 7 #cost-control  AdaptiveCostEngine   P3                │
 ├─ UTRZYMANIE I DOWÓD ──────────── nav: "Telemetry & Proof" ┤
 │ 8 #telemetry     ProductVisuals       P5 (7 Maintenance) │
 │ 9 #proof         RealProof            —                 │
 ├─ DECYZJA ─────────────────────────────────────────────────┤
 │10 #comparison    Comparison           —   nav: "Comparison"
 │11 #pricing       Pricing              P2  nav: "Pricing" │
 │12 #contact       FinalCta             —   nav: "Contact" │
 └───────────────────────────────────────────────────────────┘
```

Jedyna zmiana kolejności: `<VsCodeWorkflow />` przechodzi przed `<AiAssistantShowcase />`. Kolejność linków w nawigacji (1→7) pokrywa się teraz z kolejnością przewijania. Scroll-spy przesuwa się po topbarze wyłącznie w prawo, bez skoków wstecz.

### 2.2 Ciągłość wizualna po zamianie (bez zmian w CSS)

| Przejście | Tła | Ocena |
|---|---|---|
| `#shift` → `#vscode` | `--color-bg-soft` → `--color-bg` (`.section-vscode`) | Jedna zmiana tonu, tak jak dotąd na granicy `shift`→`ai-assistant`. Pole kropek `.vscode-dot-field` ma maskę zanikania u góry i u dołu, więc nie ma twardej krawędzi. |
| `#vscode` → `#ai-assistant` | `--color-bg` → domyślne tło strony | Ciągła powierzchnia. Rytm wyznaczają `.section-pad` i nagłówki sekcji. |
| `#ai-assistant` → `#how` | domyślne → `--color-bg` (`.section-how`, maska `.how-backdrop-fade`) | Bez zmian względem stanu obecnego. Blok SDLC czyta się jako jedna, nieprzerwana powierzchnia. |

Nie dodajemy separatorów, eyebrow „SDLC 1/2/…” ani nowych nagłówków. Narracja SDLC jest zapisana w briefie (T002). Ewentualne zmiany copy sekcji to osobne feature'y.

---

## 3. Kontrakt nawigacji (`NAV_LINKS`)

| # | Etykieta (UI) | `href` | `sectionIds` (scroll-spy) | Znaki |
|---|---|---|---|---|
| 1 | `Engineers & Agents` | `#vscode` | `vscode` | 18 |
| 2 | `Closed SDLC` | `#ai-assistant` | `ai-assistant`, `how` | 11 |
| 3 | `Quality & Cost` | `#quality` | `quality`, `cost-control` | 14 |
| 4 | `Telemetry & Proof` | `#telemetry` | `telemetry`, `proof` | 17 |
| 5 | `Comparison` | `#comparison` | `comparison` | 10 |
| 6 | `Pricing` | `#pricing` | `pricing` | 7 |
| 7 | `Contact` | `#contact` | `contact` | 7 |

**Micro-copy:**
- Sentence/Title case dokładnie jak w tabeli. Używamy znaku `&` (spójnie z istniejącymi `Quality & Cost` i `Telemetry & Proof`), nie `and`.
- `SDLC` to akronim i zostaje wersalikami. Nie dodajemy wyjaśnienia w tooltipie, bo nagłówek sekcji `#ai-assistant` i brief tłumaczą kontekst.
- W React `&` w stringu JS nie wymaga encji. Czytniki ekranu odczytują „Engineers and Agents”.
- Stopka renderuje te same 7 pozycji w tej samej kolejności, bez zmian w `Footer.tsx`.

### 3.1 Linki wewnętrzne poza nawigacją (nie zmieniać)

| Źródło | `href` | Status |
|---|---|---|
| Skip-link / logo topbara | `#hero` | OK |
| CTA w Hero | `#vscode`, `#contact` | OK. `#vscode` podświetla teraz `Engineers & Agents`, co jest semantycznie spójne. |
| Linki w treści | `#how` | OK. Aktywuje `Closed SDLC`. |

Żadne `id` sekcji się nie zmienia. Nie ma uszkodzonych kotwic, a historyczne linki zewnętrzne (`/#how`, `/#vscode`) dalej działają.

---

## 4. Stany interakcji linku nawigacji (4-State + interakcje)

Wszystkie stany pochodzą z istniejącego CSS. Ta tabela jest kontraktem regresji: wizualnie nic się nie zmienia, zmieniają się tylko etykiety i mapowanie aktywności.

| Stan | Desktop ≥1024px | Panel mobilny <1024px |
|---|---|---|
| Spoczynek | `--color-fg-muted`, 14px/500, `white-space: nowrap` | 16px (`--text-body`), wyrównanie do lewej, `padding: 12px 16px` |
| Hover / active (wskaźnik) | `--color-fg` + pigułka `::before` 32px `--color-bg-card-hover` | tło `--color-bg-card-hover` |
| **Aktywna sekcja** (`.is-active`, `aria-current="location"`) | `--color-fg` + pasek `::after` 2px pod tekstem | tło `--color-bg-card-hover` + pasek 2px po lewej |
| Focus-visible | globalny outline `2px solid var(--color-accent)`, nic go nie przycina | jw. |
| Kliknięcie w panelu mobilnym | przewinięcie do kotwicy, panel się zamyka (`setIsMobileNavOpen(false)`) | jw. |

### 4.1 Mapowanie scroll-spy (Loading/Empty/Error tej funkcji)

| Sytuacja | Oczekiwany stan topbara |
|---|---|
| Widoczne `#hero` lub `#shift` (spoza `sectionIds`) | **Stan pusty:** żaden link nie jest aktywny, brak `aria-current`. Celowe, bo hero i shift to wprowadzenie. |
| Widoczne `#vscode` | `Engineers & Agents` aktywny |
| Widoczne `#ai-assistant` **lub** `#how` | `Closed SDLC` aktywny. Jeden link pokrywa cały blok Intake → Merge, więc wskaźnik nie miga między dwiema sekcjami. |
| `#how` i `#cost-control` przecinają się jednocześnie | Wygrywa wcześniejsza w kolejności → `Closed SDLC` (logika `resolveActiveSection` bez zmian) |
| `#quality` / `#cost-control` | `Quality & Cost` |
| `#telemetry` / `#proof` | `Telemetry & Proof` |
| Brak `IntersectionObserver` (**fallback / error**) | Render bez błędu, zero `.is-active`. Nawigacja działa jak zwykłe kotwice. |
| Obserwowanych elementów | 10: `vscode, ai-assistant, how, quality, cost-control, telemetry, proof, comparison, pricing, contact` |

---

## 5. Responsywność i overflow (Populated / Overflow)

### 5.1 Bilans szerokości

Suma znaków etykiet: dotąd `How it works` (12) + `VS Code & MCP` (13) = 25, teraz `Engineers & Agents` (18) + `Closed SDLC` (11) = 29. To **+4 znaki ≈ +25–30px** przy 14px/500. Liczba linków zostaje 7.

Szacunek najwęższego desktopu (1024px, `.topbar-inner` z `padding-inline: var(--space-24)`, sygnet zamiast pełnego logo w przedziale 1024–1439px, linki `padding-inline: 6px`, `gap: 0`):
- sygnet 44 + gapy 2×12 + 7 linków ≈ 690 + akcje (ThemeToggle 44 + `Log in` + `Start free` + gapy) ≈ 215, razem **≈ 970px na ≈ 976px dostępnych**.
- Mieści się, ale z bardzo małym zapasem. **Obowiązkowa weryfikacja w przeglądarce** przy 1024, 1100, 1199, 1280 i 1440px w obu motywach.

### 5.2 Kryteria akceptacji układu

| Viewport | Wymaganie |
|---|---|
| `1440x900` | Pełne logo, 7 linków w jednej linii, wycentrowane między logo a akcjami. Brak zawijania i obcinania. |
| `1024–1439px` | Sygnet, 7 linków w jednej linii, `Start free` w całości widoczny. Brak `scrollWidth > clientWidth` na `.topbar-inner` i `document.documentElement`. Pigułka focus nie jest przycięta. |
| `<1024px` (`390x844`) | Hamburger. Panel z 7 pozycjami w kolumnie, `Engineers & Agents` w jednej linii (16px mieści się w ~326px panelu). Panel przewija się (`overflow-y: auto`), gdy brakuje wysokości. Esc zamyka i przywraca focus na przycisk menu. |
| Stopka | `.footer-nav` zawija pozycje według istniejących reguł. Dłuższa etykieta nie powoduje poziomego scrolla przy 390px. |

### 5.3 Fallback (tylko gdy 5.2 nie przejdzie przy 1024–1199px)

Bez zmiany etykiet i bez zmniejszania fontu (zakaz powrotu do `--text-xs` / `--text-eyebrow` według kontraktu feature 321). Dopuszczalne w **istniejącym** bloku `@media (min-width: 1024px) and (max-width: 1199px)` w `src/styles/sections.css`:
1. `.topbar-inner { padding-inline: var(--space-16); }` (+16px),
2. jeśli nadal brakuje miejsca, `.topbar-cta { padding-inline: var(--space-12); }`.

Nie wolno: dodawać `overflow` na `.topbar-nav` (przycina focus), zmieniać progu 1023px ani skracać etykiet poza kontraktem §3.

---

## 6. Dostępność

- `nav#primary-navigation` z `aria-label="Primary navigation"` bez zmian. Linki to natywne `<a href="#…">`, a aktywny ma `aria-current="location"`.
- Kolejność tabulacji w nawigacji odpowiada kolejności wizualnej i kolejności sekcji w dokumencie, więc użytkownik klawiatury przechodzi narrację liniowo.
- Hierarchia nagłówków: H2 sekcji VS Code występuje przed H2 sekcji AI Assistant. Żaden poziom nie jest pomijany (H1 tylko w Hero).
- Kontrast: bez zmian, bo etykiety używają istniejących par `--color-fg-muted` / `--color-fg` na tle topbara, które spełniają ≥ 4.5:1 w obu motywach.
- `prefers-reduced-motion`: przejścia linków wyłączone przez istniejący blok. Zamiana sekcji nie dodaje animacji.

---

## 7. Kontrakt dokumentu `docs/landing-page-brief.md` (T002)

Brief jest artefaktem dla agentów, ale definiuje UI kolejnych feature'ów, dlatego jego struktura ma być przewidywalna:

| # | Sekcja briefu | Wymagania formy |
|---|---|---|
| 1 | Brand & Positioning | Kategoria „closed-loop SDLC platform”. Tabela 5 filarów P1–P5 (filar / mechanizmy / kotwice). Diagram cyklu w bloku kodu: `Intake → Spec/UI → Implementation → Quality Gate → Preview → Merge → Maintenance` z mapowaniem kroków na `#id`. |
| 2 | Visual & UX Direction | Usunąć „Livechat Placeholder”, opisać Chatwoot ładowany dopiero po akceptacji cookies (`CookieConsentBanner`). Wspomnieć `ThemeToggle` (Dark/Light). Paleta monochromatyczna i wyjątki brandowe bez zmian. |
| 3 | Information Architecture | Tabela 12 sekcji (`#`, `id`, komponent, rola, filar) identyczna z §2.1. Tabela `NAV_LINKS` (label / href / sectionIds) identyczna z §3. Etykiety i `href` w backtickach (`` `Engineers & Agents` ``, `` `#vscode` ``), bo test spójności wyszukuje te literały. |
| 4 | Copy sekcja po sekcji | W kolejności §2.1. Section 0: 7 linków + `Log in` + `Start free` (`PANEL_REGISTER_FREE_URL`). Cytaty UI (eyebrow, H1/H2, lead, CTA) kopiowane 1:1 ze źródeł. Brak sekcji USP i osobnej sekcji Use cases (use cases jako podsekcja `#comparison`). |
| 5 | Factual Guardrails | Ceny wyłącznie z `src/constants/pricing.ts`. „Maintenance / Code Health” tylko przez Code Graph, Code Wiki, Factory Constitutions, Deterministic Code Test Gate, Cross-Model Review, Time Points i AI Telemetry Analyst. Zakaz wymyślonych metryk, logotypów i testimoniali. |
| 6 | Roadmap | Poprawione kotwice. |

Język briefu: angielski (US). Blok PL copy porównania może zostać.

---

## 8. Checklista dla `visual_ui_review`

- [ ] `main > section` w kolejności §2.1. `#vscode` jest bezpośrednio po `#shift`.
- [ ] Topbar i stopka pokazują 7 etykiet z §3 w tej kolejności.
- [ ] Przewijanie z góry na dół przesuwa wskaźnik aktywności tylko w prawo: brak → Engineers & Agents → Closed SDLC (przez `#ai-assistant` i `#how`) → Quality & Cost → Telemetry & Proof → Comparison → Pricing → Contact.
- [ ] CTA Hero `#vscode` przewija do sekcji VS Code i aktywuje `Engineers & Agents`.
- [ ] 1024px i 1440px: brak zawijania i overflow topbara w Light i Dark Mode. 390px: panel mobilny poprawny, Esc działa.
- [ ] Brak nowych klas, stylów inline i kolorów spoza tokenów. Ewentualny fallback tylko według §5.3.
- [ ] Granice sekcji `shift → vscode → ai-assistant → how` bez twardych krawędzi i podwójnych odstępów.
