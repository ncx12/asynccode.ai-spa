# Spec (delta): Telemetry — wyraźniejsze, stopniowe zapalanie i gaśnięcie małych grup kropek

Branch: `398-telemetry-wyrazniejsze-stopniowe-zapalan` · Rozwija FR #73 (`TelemetryDotField` + `telemetryDotSparkles`).

## Problem
Tło sekcji `#telemetry` jest praktycznie statyczne w odbiorze: tylko 4 grupki (`SPARKLE_COUNT = 4`),
rozbłysk słaby (alpha ≤ 0.52, promień ≤ 1.8), kropki brzegowe grupki prawie się nie zmieniają (liniowy
falloff do 0), cała grupka rozbłyska synchronicznie (jedna obwiednia `sin` dla wszystkich członków),
a losowe originy często trafiają w pas wygaszony maską CSS (`--telemetry-dots-fade`, ~18% góra/dół).

## Wymagania funkcjonalne
- **FR-001** Grupka = 3–9 sąsiadujących kropek (najbliżsi sąsiedzi origin w promieniu ~1.5× spacing).
- **FR-002** Kropki w grupce zapalają się kolejno (opóźnienie rośnie z odległością od origin + mały jitter),
  osiągają szczyt, potem płynnie gasną — również kolejno. Żadne dwie kropki grupki o różnej odległości od
  origin nie mają szczytu w tej samej chwili.
- **FR-003** Rozbłysk wyraźny w dark i light: szczytowo jaśniejszy (alpha wyraźnie > 0.52) i lekko większy
  od bazy, kolor przesunięty w stronę akcentu (`dotColor` ~0.5 = `#5b7bff`), z twardymi limitami
  (alpha ≤ ~0.85, promień ≤ ~2.4 px), by nie konkurować z treścią. Kropki brzegowe grupki też widocznie świecą.
- **FR-004** Więcej grupek naraz (liczba skalowana z powierzchnią, ok. 6–14), rozłożonych równomiernie
  (min. odstęp między aktywnymi originami), z originami w pionowym „bezpiecznym” pasie nie zasłoniętym maską.
- **FR-005** Grupki nie startują jednocześnie: losowe przesunięcia faz na starcie i losowa przerwa po każdym cyklu;
  rytm spokojny (cykl kropki ~2.5–4 s).
- **FR-006** Wszystkie parametry (liczba grupek, jasność, promień, czasy, opóźnienie) w jednym eksportowanym
  obiekcie strojenia — Designer stroi je w etapie `visual_ui_review` bez zmian logiki.

## Niezmienniki (bez zmian względem FR #73)
- Klatka statyczna (`animate=false`, reduced motion, brak IO): identyczna jak dziś — wszystkie kropki
  promień 1.3, `dotColor(0, 0.25)`.
- Siatka = `createGrid` z `loginDotSimulation` (te same pozycje co login/hero).
- Bramkowanie: brak animacji poza viewportem, przy `document.hidden` i `prefers-reduced-motion`.
- Canvas `aria-hidden`, `pointer-events: none`, maska gradientowa, brak poziomego overflow, brak reakcji na kursor.
- Hero (`LoginDotField`, `loginDotSimulation`) i inne sekcje bez zmian.

## Edge cases
- Rozmiar 0×0 / bardzo mała sekcja (mobile): brak wyjątków; liczba grupek ≥ 1 gdy są kropki, nie więcej
  niż pozwala powierzchnia; jeśli pas bezpieczny jest pusty — fallback na całą wysokość.
- Kropka origin przy krawędzi: grupka może mieć < 9 członków, ale ≥ 3 gdy siatka na to pozwala.
- Nakładające się grupki: kropka przyjmuje maksimum wag (bez sumowania ponad limit).
- Resize: pełne odtworzenie siatki i grupek (jak dziś), bez „błysku” wszystkich grupek naraz.
- Duży `dt` (powrót z ukrytej karty): krok nadal ograniczony `MAX_DT`.

## Scenariusze QA (ręczne — dla człowieka / Designera, nie dla Developera)
1. Dark, desktop 1440 px: w ciągu ~3 s widać kilka grupek zapalających się „falą” od środka i gasnących.
2. Light, desktop: rozbłyski widoczne (niebieskawy akcent), nagłówek, screenshot i karty metryk czytelne jak przed zmianą.
3. Mobile 390 px, oba motywy: co najmniej 1–3 grupki widoczne jednocześnie, bez poziomego scrolla.
4. Grupki pojawiają się także w środkowej części sekcji, nie tylko przy wygaszonych krawędziach.
5. `prefers-reduced-motion: reduce`: tło statyczne, brak rozbłysków.
6. Przewinięcie poza sekcję / przełączenie karty: animacja zatrzymana, po powrocie wznawia się płynnie.
