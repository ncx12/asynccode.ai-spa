# Spec (delta): Paralaksa wszystkich kropek w hero i tła „kratek” w sekcji 3

## Problem
- Kropki na canvasie hero (`.hero-dot-field`) przesuwają się z paralaksą, ale na dole hero leży druga,
  statyczna warstwa kropek CSS (`.hero-section-blend::after`). Daje to wrażenie podwójnej warstwy.
- Canvas ma maskę tylko u góry, więc kropki nie wygasają płynnie przy dolnej krawędzi.
- Dekoracyjna kratka w sekcji 3 (`#capabilities`, `.section-audit::before`) jest nieruchoma.

## Wymagania
- **FR-001**: Przy aktywnym canvasie (`data-dot-field='active'`) każda widoczna kropka w hero należy do
  canvasu i porusza się z paralaksą. Żadna statyczna warstwa kropek CSS nie jest widoczna w hero.
- **FR-002**: Kropki w hero płynnie wygasają w dolnym pasie o wysokości `--section-blend-height`.
- **FR-003**: Styk hero i sekcji 2 nie ma twardej krawędzi: pas kropek u góry sekcji 2 narasta od zera.
- **FR-004**: Kratka w sekcji 3 reaguje paralaksą na mysz, dotyk i tilt urządzenia.
- **FR-005**: Maksymalne przesunięcie kratki to 16 px na oś (hero: 48 px), konfigurowalne stałą
  i parametrem hooka.
- **FR-006**: Reużycie `usePointerParallax` i `src/lib/parallax.ts`; bez nowego hooka i nowej pętli rAF.

## Niezmienniki i przypadki brzegowe
- Przesuwa się wyłącznie warstwa dekoracyjna (`aria-hidden`, `pointer-events: none`). Nagłówek,
  `AuditRail`, hover i focus pozostają bez zmian.
- `prefers-reduced-motion: reduce`: brak ruchu; statyczne tło działa jak dotąd.
- Brak canvasu (fallback bez `data-dot-field`): echo kropek `.hero-section-blend::after` pozostaje.
- Przesunięta kratka nie odsłania pustych krawędzi (zapas warstwy ≥ amplituda).
- Poza viewportem i przy ukrytej karcie nie działa pętla animacji (obecne zachowanie hooka).
- Zmienia się tylko `transform`; bez `will-change`, animowania `background-position` i maski.
- Paralaksa sekcji 2 i hero zachowuje dotychczasowe amplitudy i wygładzanie.
- Oba motywy (jasny i ciemny) wyglądają spójnie.

## Założenia
- „Sekcja 3” to `#capabilities` (komponent `USP`), jedyna z tłem w kratkę.
- „Tilt” oznacza orientację urządzenia obsługiwaną już przez `usePointerParallax`.

## Scenariusze QA (automatyczne)
1. Reguły CSS: maska canvasu ma wygaszenie góra i dół; echo kropek jest ukryte tylko przy `active`.
2. `usePointerParallax` z amplitudą 16 px: kursor w rogu sekcji daje najwyżej ±16 px.
3. Bez parametru hook nadal daje ±48 px (sekcja 2).
4. `#capabilities`: `--parallax-x/y` trafiają tylko na warstwę kratki, nie na sekcję ani treść.
5. Reduced motion: brak zmiennych `--parallax-*` na warstwie kratki.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- [ ] Ruch myszą po hero: wszystkie kropki płyną razem, dół wygasa bez „drugiej siatki”.
- [ ] Styk hero i sekcji 2 w obu motywach, desktop i mobile.
- [ ] Kratka w sekcji 3 porusza się subtelnie; treść stoi w miejscu; przewijanie na telefonie jest płynne.
