# Spec: Sekcja Tiered SpecKit — ikony trybów i tło kart w stylu hero

**Complexity**: LOW | **UI Scope**: YES | **Branch**: `294-sekcja-tiered-speckit-ikony-trybow-i-tlo`

## Cel
W sekcji `#speckit` (`TieredSpecKit`) dodać dekoracyjne ikony trybów do 3 kart (`Fast-Track`, `Spec Lite`, `Full Spec`) oraz statyczne tło kart nawiązujące do motywu hero (siatka kropek z łagodną falą i subtelną poświatą akcentu).

## Wymagania funkcjonalne (FR)
- **FR-001 (Ikony trybów)**: Każda karta `.speckit-card` wyświetla w `.speckit-card-head` obok tytułu `h3` dekoracyjną ikonę (`aria-hidden="true"`) rysowaną przez `StrokeIcon` (3 odrębne motywy: szybkość dla `fast-track`, warstwy/delta dla `lite`, złożony zakres wielu modułów dla `full-spec`). Ikona dziedziczy kolor akcentu trybu (`success` / `info` / `brand`), spójnie z `.speckit-scope`.
- **FR-002 (Statyczne tło kart)**: Każda `.speckit-card` ma statyczne tło złożone z siatki kropek z tokenu `--hero-dots` (`--hero-dots-size`, `--hero-dots-blend`) z jedną łagodną falą (pasmo jaśniejszych kropek o miękkich krawędziach przez CSS `mask-image`) oraz subtelną poświatą w kolorze akcentu trybu (`--color-accent-*-soft`). Brak animacji, parallaxu i canvasa (również na `:hover` — zostaje wyłącznie zmiana `background-color`).
- **FR-003 (Motywy, RWD, dostępność)**: Poprawny wygląd i czytelność treści (WCAG AA) w ciemnym i jasnym motywie (czarne kropki przez `--hero-dots`) na mobile i desktopie bez poziomego scrolla i bez zmiany układu `.speckit-grid`. W `@media (forced-colors: active)` dekoracyjne tło (`::before`/`::after`) jest wyłączone.
- **FR-004 (Niezmienność danych i struktury)**: Dane w `SPEC_TRACKS` i teksty kart pozostają bez zmian; zachowane selektory `h3` (z samym `track.label`), `.speckit-scope`, `.speckit-examples`, `code`, `.speckit-summary`; brak `h4–h6` oraz inline `style`.

## Kryteria akceptacji
1. Każda z 3 kart ma unikalną dekoracyjną ikonę `StrokeIcon` w kolorze akcentu trybu.
2. Karty mają statyczne tło z siatki kropek z falą i akcentową poświatą w ciemnym i jasnym motywie, wyłączane w `forced-colors: active`.
3. Testy `tests/sales-sections.test.tsx` (w tym nowy test ikon i reguł tła) oraz `tests/landing-page-ui.test.tsx` przechodzą.

## Checklista ręcznego QA (poza zadaniami Developera)
- Sprawdzić w przeglądarce (dark/light, mobile/desktop) czytelność tekstu, spójność ikon `StrokeIcon` i brak poziomego scrolla.
