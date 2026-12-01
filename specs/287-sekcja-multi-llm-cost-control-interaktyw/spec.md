# Spec #287: Sekcja Multi-LLM Cost Control — interaktywny AI Cost & Routing Control Plane z Intake AI Assistant

## Cel
Przebudować sekcję `#multi-llm` (`src/components/MultiLlmCostControl.tsx`, eyebrow `MULTI-LLM & COST CONTROL`, H2 „Right model for every role. Built to cut AI spend—not burn it.”) ze statycznej siatki 4 kart w interaktywny panel kontrolny. Odwiedzający wybiera Complexity Tier 1–10 i od razu widzi, jak SFaaS dopasowuje proces: ścieżkę specyfikacji, model dla każdej roli, efektywność KV cache i podgląd Full Agents Report. Pierwszym etapem kontroli kosztów jest Intake AI Assistant: doprecyzowuje wymagania przed startem pipeline'u, więc nie płacimy za rework.

Źródło prawdy dla copy: `docs/landing-page-brief.md` (Section 4B, Section 3 pkt 5, 7 i 8, Section 4 krok `01`). Brakujące copy (ścieżki Fast Track / Lite / Full Spec, KV cache 85–90%, Full Agents Report, Intake jako etap kontroli kosztów) najpierw dopisujemy do briefu, a dopiero potem odwzorowujemy w kodzie 1:1.

## User Stories
- **US1 (P1) — Intake jako pierwszy etap kontroli kosztów**: Jako PO/CTO rozumiem, że Intake AI Assistant przed startem pipeline'u doprecyzowuje wymagania, wykrywa luki i zadaje kluczowe pytania, a także nadaje ticketowi Complexity Tier. Dzięki temu nie płacę za kosztowny rework.
- **US2 (P1) — Interaktywny Complexity Tier**: Jako odwiedzający zmieniam Complexity Tier (1–10) myszą, dotykiem lub klawiaturą. Ścieżka specyfikacji, routing modeli per rola, KV cache i podgląd raportu aktualizują się natychmiast i spójnie.
- **US3 (P1) — Decyzje oparte na danych**: Jako decydent widzę podgląd Full Agents Report (tier, ścieżka, artefakty, model per rola, KV cache, limit pętli naprawczych, ledger kosztów, wskazówka decyzyjna). Rozumiem z niego, na jakich danych opieram decyzje produktowe i kosztowe.
- **US4 (P2) — Spójność, responsywność, dostępność, ruch**: Sekcja wygląda jak reszta strony (w tym sekcja 4 `#how`) w motywie light i dark, działa na desktopie i mobile, jest w pełni obsługiwana klawiaturą i respektuje `prefers-reduced-motion: reduce`.

## Wymagania funkcjonalne

### Nagłówek i kotwica
- **FR-001** Bez zmian zostają: `id="multi-llm"`, klasy `section-multi-llm section-pad section-fade`, `aria-labelledby="multi-llm-heading"`, eyebrow `MULTI-LLM & COST CONTROL` i treść H2. Lead nie zawiera „60–75%” (pozostaje obecny tekst albo wersja z briefu bez tej liczby). Sekcja nie dodaje nowych H2; najniższy poziom nagłówka to H3 (globalny zakaz `h4–h6`).

### Intake AI Assistant (US1)
- **FR-002** Przed kontrolką tieru jest blok „Intake AI Assistant” oznaczony jako etap `00` / „Before the pipeline starts”. Zawiera 3 punkty: **Clarify requirements**, **Detect gaps** (luki i sprzeczności w zgłoszeniu) oraz **Ask key questions** (pytania zadawane przed startem, a nie w trakcie implementacji). Do tego krótka teza: rework wyeliminowany przed wydaniem pierwszego tokena na implementację.
- **FR-003** Blok Intake zawiera statyczny, ilustracyjny mock wymiany: jedno pytanie asystenta i jedna odpowiedź użytkownika (EN, bez nazw klientów). Na końcu linia „Complexity Tier assigned: N/10”, gdzie N to aktualnie wybrany tier, co spina Intake z kontrolką. Mock nie zawiera `form`, `button` ani `a`.

### Complexity Tier control (US2)
- **FR-004** Kontrolka to natywny `<input type="range" min="1" max="10" step="1">` z widoczną etykietą `<label>` („Complexity Tier”). Domyślna wartość to `5`. Pod suwakiem są widoczne podziałki 1–10 (`aria-hidden`) i etykiety pasm ścieżek. Atrybut `aria-valuetext` ma postać „Tier N of 10 — <Track>”.
- **FR-005** Obsługa klawiatury jest natywna: strzałki ±1, `PageUp`/`PageDown`, `Home` → 1, `End` → 10. Widoczny `:focus-visible` korzysta z globalnego pierścienia fokusu.
- **FR-006** Każda zmiana wartości (zdarzenie `input`/`change`) aktualizuje jednym stanem React wszystkie wskaźniki z FR-007–FR-010 w tym samym renderze. Wartości spoza 1–10 lub niecałkowite są zaokrąglane i przycinane do zakresu 1–10.

### Wskaźniki zależne od tieru
- **FR-007 Ścieżka specyfikacji**: tiery 1–3 → **Fast Track**, 4–6 → **Lite**, 7–10 → **Full Spec**. Wskaźnik pokazuje wszystkie 3 ścieżki i wyróżnia aktywną: `data-active="true"`, wyróżnienie obramowaniem i grubością, nie tylko kolorem, oraz tekst dla czytników „(active)”. Artefakty ścieżki:
  - Fast Track: `tasks.md` (inline task list, bez pełnej specyfikacji),
  - Lite: `spec.md`, `tasks.md`,
  - Full Spec: `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md`.
- **FR-008 Routing modeli per rola**: lista 5 ról w kolejności **Intake**, **Architect**, **Designer**, **Developer**, **Reviewer**. Każda rola ma klasę modelu `Lightweight` | `Mid-tier` | `Flagship` albo status `Skipped` według tabeli:

  | Rola | Tier 1–3 | 4–6 | 7–8 | 9–10 |
  | :--- | :--- | :--- | :--- | :--- |
  | Intake | Lightweight | Lightweight | Lightweight | Lightweight |
  | Architect | Skipped | Mid-tier | Flagship | Flagship |
  | Designer | Skipped | Mid-tier (UI scope only) | Mid-tier | Flagship |
  | Developer | Lightweight | Mid-tier | Mid-tier | Flagship |
  | Reviewer | Mid-tier | Flagship | Flagship | Flagship |

  Reviewer zawsze ma adnotację „different LLM family than Developer” i „first-pass fixes on Lightweight, cap 2 loops → `awaiting_user_input`”. Nazwy rodzin pojawiają się wyłącznie w copy ogólnym (Claude, OpenAI, Gemini), bez nazw i wersji konkretnych modeli.
- **FR-009 KV cache**: wskaźnik „KV cache hit rate” pokazuje wartość z zakresu **85–90%**: `kv(t) = 85 + round((t − 1) · 5 / 9)`, czyli tier 1 → 85, tier 10 → 90, funkcja niemalejąca. Obok wartości jest pasek wypełnienia (bez inline `style`, wartość przez atrybut `data-kv`) i wpływ na koszt tokenów wejściowych: „≈ −X% input token cost vs. uncached”, gdzie `X = round(kv · (1 − 0.1))`, przy założeniu cached read ≈ 10% ceny bazowej. Założenie jest jawnie opisane jako ilustracyjne. Zakres „85–90%” jest też widoczny jako stały opis pasma.
- **FR-010 Podgląd Full Agents Report**: okno w stylistyce `.how-window` z sekcji 4 (pasek z kropkami, tytuł `full-agents-report.md`, notka „Illustrative example”). Zawartość zależy od tieru:
  1. `Complexity tier`: `N/10 · scored by Intake`,
  2. `Spec track`: nazwa ścieżki + artefakty w `<code>`,
  3. `Model routing`: skrót klas modeli dla aktywnych ról,
  4. `KV cache hit rate`: ta sama wartość co w FR-009,
  5. `Fix-loop cap`: `2 → awaiting_user_input`,
  6. `Cost ledger`: „input / cached / output tokens and USD per role and step” (bez kwot),
  7. `Decision cue` według pasma: Fast Track — „Ship fast: low risk, minimal spec overhead.”; Lite — „Balanced: a compact spec prevents rework at moderate cost.”; Full Spec (7–8) — „Invest in the spec: rework costs more than tokens.”; tier 9–10 — dodatkowo „Epic split evaluated for multi-module scope.”

  Pod oknem znajduje się zdanie, że Full Agents Report wspiera świadome decyzje produktowe i kosztowe.
- **FR-011 Ogłaszanie zmian**: jedno podsumowanie `<output>` z `aria-live="polite"` (np. „Tier 7: Full Spec · KV cache 88% · Architect on Flagship”). Pozostałe wskaźniki nie mają `aria-live`, żeby nie zasypywać czytnika ekranu komunikatami.

### Mechanizmy (zachowanie dotychczasowej treści)
- **FR-012** Pod panelem zostają 4 dotychczasowe karty `.multi-llm-card` z etykietami `NO VENDOR LOCK-IN`, `10-LEVEL COMPLEXITY SCALE`, `TIERED ESCALATION & LOOP CAPS`, `KV-CACHE + CLI-FIRST HYBRID` oraz tokenami `minModel`, `maxModel`, `awaiting_user_input`, `cli:openai`, `cli:anthropic` w `<code>`. Treść jest zgodna z briefem; dozwolona jest kosmetyka układu.

### Wygląd, motywy, responsywność, ruch (US4)
- **FR-013** Wyłącznie tokeny z `src/styles/tokens.css` (`--color-*`, `--space-*`, `--radius-*`, `--font-mono`, `--transition-*`). Bez nowych hexów, gradientów, kolorowych badge'y i inline `style`. Działa w `data-theme="dark"` i `"light"` przy kontraście tekstu ≥ 4.5:1 (te same pary tokenów co w sekcji 4).
- **FR-014 Układ**: desktop (≥1024px) ma dwie kolumny: lewa to Intake + kontrolka tieru, prawa to panel wskaźników (ścieżka, routing, KV) + podgląd raportu. Poniżej 1024px jest jedna kolumna w kolejności Intake → kontrolka → ścieżka → routing → KV → raport → karty mechanizmów. Brak poziomego scrolla od 320px (`min-width: 0`, `overflow-wrap: anywhere`). Pole dotyku suwaka ma ≥ 44px wysokości.
- **FR-015 Ruch**: przy `prefers-reduced-motion: no-preference` dozwolone są krótkie przejścia (≤ 200ms, `--transition-mid`) dla tła/obramowania aktywnej ścieżki i ról oraz szerokości paska KV. Przy `reduce` brak transition i animation, a zmiany są natychmiastowe. Wszystkie `transition` dla nowych klas są zdefiniowane wyłącznie w bloku `@media (prefers-reduced-motion: no-preference)`.
- **FR-016** W `forced-colors: active` aktywne stany (ścieżka, role, pasek KV) pozostają rozróżnialne dzięki obramowaniu.

## Wymagania niefunkcjonalne
- **NFR-001** Bez nowych zależności npm. React 18 `useState`, natywny `input[type=range]`, `<output>`.
- **NFR-002** Logika mapowania tieru to czyste, deterministyczne funkcje testowane jednostkowo dla wszystkich 10 wartości.
- **NFR-003** Bez wywołań sieciowych, `form`, `a` wewnątrz mocków i inline `style`. Globalne asercje `tests/landing-page-ui.test.tsx` (`[style]`, `form`, `h4–h6`, paleta hex, liczba H2) pozostają w mocy.
- **NFR-004** `npm run typecheck`, `npm test`, `npm run build` przechodzą.

## Kryteria akceptacji
1. Zmiana tieru 1→10 (suwak lub klawiatura) aktualizuje spójnie: ścieżkę (granice 3/4 i 6/7), routing 5 ról, KV cache 85→90%, wpływ na koszt oraz podgląd raportu i podsumowanie `aria-live`.
2. Sekcja komunikuje rolę Intake AI Assistant (etap `00`, 3 punkty, tier przypisany przez Intake) oraz podejmowanie decyzji na podstawie Full Agents Report (decision cue + zdanie o raporcie).
3. Pełna responsywność desktop/mobile, obsługa z klawiatury (natywny range, fokus), `prefers-reduced-motion: reduce` = brak przejść.
4. Light/dark wyłącznie na tokenach, bez nowych hexów i gradientów.

## Edge cases
- Wartość suwaka spoza zakresu lub NaN (np. manipulacja DOM): clamp do 1–10, przy NaN fallback do domyślnej `5`.
- Brak JS: sekcja nie jest SSR-owana (SPA), więc nie dotyczy. Render początkowy z tierem 5 jest kompletny bez interakcji.
- Bardzo wąski ekran (320px): długie tokeny (`awaiting_user_input`, `full-agents-report.md`) łamią się bez poziomego scrolla.

## Poza zakresem
- Rzeczywiste dane telemetryczne, kwoty USD i backend.
- Zmiany w innych sekcjach (poza ewentualnym reużyciem klas `.how-window*`).
- Nazwy/wersje konkretnych modeli.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- [ ] Desktop ≥1024px, dark i light: dwie kolumny, przesunięcie suwaka 1→10 zmienia wszystkie wskaźniki bez skoków layoutu.
- [ ] Mobile 360px: jedna kolumna, suwak wygodny dotykiem, brak poziomego scrolla.
- [ ] Tylko klawiatura: Tab do suwaka, strzałki/Home/End, widoczny focus ring.
- [ ] VoiceOver/NVDA: odczyt „Tier N of 10 — Track” i jednego podsumowania po zmianie.
- [ ] System z `reduce motion`: brak animacji przejść.
- [ ] Windows High Contrast: aktywna ścieżka/role rozróżnialne.
