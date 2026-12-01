# Spec #281: Sekcja 4 „How it works” — interaktywna oś „ticket → reviewed PR”

## Cel
Zastąpić statyczną siatkę 4 kart w `src/components/HowItWorks.tsx` narracją „co dzieje się po delegowaniu ticketu”: stepper 4 etapów z linią postępu i panelem artefaktów. Sekcja nie powiela sekcji 3 (`USP`/`AuditRail`): pokazuje przebieg jednego ticketu w czasie, nie katalog gwarancji audytu.

## User Stories
- **US1 (P1)**: Jako odwiedzający widzę 4 etapy drogi ticketu wraz z artefaktem każdego etapu, na każdej szerokości ekranu i bez JS-owych API (statyczna lista).
- **US2 (P1)**: Jako odwiedzający na desktopie przełączam etapy scrollem, kliknięciem i klawiaturą, a panel i linia postępu za tym podążają.
- **US3 (P2)**: Jako odwiedzający dostaję dopracowany ruch (crossfade, typing, parallaksa), który znika przy `prefers-reduced-motion: reduce`.

## Wymagania funkcjonalne
- **FR-001** Nagłówek bez zmian: eyebrow `WORKFLOW`, H2 „From plain-language ticket to reviewed Pull Request in four stages.”, dotychczasowy lead z `Architect → Designer → Developer → Reviewer`. `id="how"`, `section-fade`, `aria-labelledby="how-heading"`.
- **FR-002** Etapy 01–04 mają tytuły i opisy identyczne z obecnymi (zgodne z `docs/landing-page-brief.md`, Section 4), z tokenami `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md`, `git worktree`, `APPROVED`, `*.asyncode.dev` w `<code>`.
- **FR-003 Tryby** (jeden renderowany naraz):
  - `tabs`: szerokość ≥1024px **i** dostępne `matchMedia` **i** `IntersectionObserver`. Dwie kolumny: pionowy `tablist` + sticky panel artefaktów.
  - `list`: w pozostałych przypadkach (mobile/tablet, brak API). Pionowa lista `<ol>` 4 etapów, każdy z nagłówkiem H3, opisem i panelem artefaktu inline, wszystko rozwinięte; bez sticky, tablist i linii postępu.
  - Zmiana szerokości przez próg 1024px przełącza tryb bez przeładowania.
- **FR-004 Aktywacja** (tryb `tabs`): scroll (`IntersectionObserver`), klik oraz klawiatura: `ArrowDown`/`ArrowRight` następny, `ArrowUp`/`ArrowLeft` poprzedni (z zawijaniem), `Home`/`End`. Aktywacja automatyczna (fokus = wybór), roving `tabIndex`, `aria-selected`, `aria-controls`, `aria-orientation="vertical"`. Wybór klikiem/klawiaturą obowiązuje do chwili, gdy scroll wprowadzi inny etap w strefę aktywacji. Obserwator nigdy nie przenosi fokusu ani nie przewija strony.
- **FR-005** Linia postępu wypełnia się płynnie wraz z przewijaniem listy etapów (0–1). Klik nie przewija strony; wypełnienie odzwierciedla pozycję scrolla, a aktywny etap jest wyróżniony niezależnie na samym kroku.
- **FR-006 Mocki** (statyczne, ilustracyjne, bez metryk, czasów, kosztów, liczby testów, nazw klientów i nazw/wersji modeli):
  1. Ticket: tytuł i opis zgłoszenia po angielsku, załącznik `screenshot.png`, guardraile `minModel` / `maxModel` i budżet jako etykieta bez kwoty (np. „Budget guardrail: set per ticket”).
  2. Fragmenty `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md`.
  3. Log równoległych `git worktree`: `git worktree add`, typecheck, testy unit/integration, rozwiązanie konfliktu; bez liczb testów i czasów.
  4. Werdykt Reviewera „from a different LLM family”: `APPROVED`, URL `https://<project>--<branch>.asyncode.dev` (tekst, nie link) i wizualny przycisk „Merge Pull Request”.
- **FR-007** Mocki nie zawierają elementów interaktywnych ani formularzy (`form`, `input`, `button`, `a`); są prezentacją.
- **FR-008** Chipy ról `Architect → Designer → Developer → Reviewer`: podświetlenie zależne od etapu: 01 — żadna (ticket jeszcze przed rolami), 02 — Architect i Designer, 03 — Developer, 04 — Designer (visual audit) i Reviewer. W trybie `list` każdy etap pokazuje własny zestaw chipów. Podświetlenie nie może polegać tylko na kolorze (także obramowanie/waga) i ma tekstową informację dla czytników.
- **FR-009 Motion**: crossfade + lekki translate przy zmianie panelu; typing logu etapu 3 (tylko tryb `tabs`, restart po każdym wejściu na etap, CSS-only; pełny tekst zawsze w DOM); delikatna scroll-parallaksa tła.
- **FR-010** `prefers-reduced-motion: reduce`: brak crossfade, typing i parallaksy; treść zmienia się natychmiast. Przełączanie etapów działa dalej.

## Wymagania niefunkcjonalne
- Brak poziomego overflow od 375px do 1440px+; długie linie logu zawijają się.
- Jasny i ciemny motyw, kontrast tekstu ≥4.5:1 (także nieaktywne kroki i chipy: nie przygaszać przez `opacity`).
- Widoczne focus ringi (`:focus-visible`).
- Bez backendu, żądań sieciowych, nowych zależności i atrybutów `style` w renderze statycznym.
- Monochrom: żadnych nowych hexów ani gradientów.

## Poza zakresem
Backend, wywołania LLM, nowe sekcje, `NAV_LINKS`, `USP`/`AuditRail`, hero, `TheShift`, dodawanie ESLint.

## Kryteria akceptacji
1. `#how` renderuje 4 etapy i panel(e) artefaktów w obu trybach.
2. Scroll, klik i strzałki przełączają panel i `aria-selected`.
3. Fallback bez `IntersectionObserver` lub `matchMedia` to statyczna lista z pełną treścią.
4. Reduced motion: brak typing/parallax/crossfade.
5. `npm run typecheck`, `npm test`, `npm run build` przechodzą. Repozytorium **nie ma** skryptu `lint` ani lintera; wymaganie „lint” pokrywa `typecheck` (`strict`, `noUnused*`).

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- [ ] 375 / 768 / 1024 / 1440px, motyw jasny i ciemny: brak overflow, czytelny kontrast.
- [ ] Desktop: panel przykleja się pod topbarem i mieści w niskim oknie (np. 1280×650); etapy 01 i 04 da się aktywować scrollem.
- [ ] Klawiatura i czytnik ekranu: kolejność fokusu, ogłaszanie tabów.
- [ ] Systemowe „reduce motion”: brak animacji.
