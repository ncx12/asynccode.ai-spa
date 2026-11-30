# Kontrakt UI/UX: Hero — symetryczna siatka kropek + grupowy ruch falowy (traveling wave)

**Gałąź funkcjonalna**: `255-hero-symetryczna-siatka-kropek-grupowy-r`
**Rola**: UI/UX Designer (`design_ui`)
**Status**: Kontrakt dla etapu implementacji i `visual_ui_review`
**Powiązane artefakty**: [spec.md](./spec.md), [plan.md](./plan.md), [tasks.md](./tasks.md), [ui-spec.md dla #250](../250-hero-animowana-siatka-kropek-nad-gradien/ui-spec.md), [ui-spec.md dla #251](../251-hero-paralaksa-i-subtelne-3d-dla-siatki/ui-spec.md), [ui-spec.md dla #252](../252-hero-asynchroniczna-mikrodynamika-kropek/ui-spec.md)

---

## 1. Intencja wizualna

Zastępujemy „szum” (losowy jitter startowy, mikroruch OU, impulsy pojedynczych kropek, globalny dryf) **jednym, czytelnym gestem**: idealnie regularna siatka, przez którą przepływa powolna, ukośna fala zagęszczeń. Komunikat marki „asynchroniczność” ma być odczytany jako *uporządkowany przepływ pracy*, a nie chaos — spokojnie, precyzyjnie, premium.

Zasada nadrzędna: **tło pozostaje tłem**. Fala ma być zauważalna dopiero po ~1–2 s patrzenia na pustą przestrzeń Hero; nie może konkurować z nagłówkiem, CTA `See it on your backlog` ani planszą marki.

## 2. Design System — co reużywamy (zero obcych stylów)

| Element | Źródło | Decyzja |
| --- | --- | --- |
| Kolor kropek | `--hero-dot-field-color` (`#ffffff` dark / `#000` light) — `src/styles/tokens.css` | Bez zmian. Fala **nie** zmienia koloru. |
| Krycie | `--hero-dot-field-alpha` (`0.2` dark / `0.14` light) | Bez zmian. Fala **nie** moduluje alfy (zachowuje jeden batch `fill()`). |
| Promień | `--hero-dot-field-radius` (`1.25`) | Bez zmian. Fala **nie** moduluje promienia. |
| Rozstaw | `--hero-dot-field-gap` → `--hero-dots-size` (`24px`) | Bez zmian tokenu; w trybie `grid` przyciągany do siatki pikseli urządzenia (`round(gap·dpr)/dpr`). |
| Maska górna | `mask-image: linear-gradient(180deg, transparent 0%, #000 96px)` na `.hero-dot-field` — `src/styles/sections.css` | Bez zmian — fala „wynurza się” spod górnej krawędzi. |
| Reguły RMW / fallback | `.section-hero .hero-dot-field { display:none }` przy `reduce`; `::after` ze statycznym `--hero-dots` | Bez zmian CSS. |
| Paralaksa | `HERO_TILT_MAX_DEG = 3`, `PARALLAX_PX_PER_DEG = 1.5`, wygładzanie ~180 ms | Bez zmian (`src/hooks/useHeroTilt.ts` nietknięty). |

**Zakazy**: brak nowych custom properties, kolorów, gradientów, `will-change`, inline `style`, zależności npm, widocznych kontrolek (przełącznik fali tylko jako stała `ENABLE_WAVE` w kodzie).

## 3. Kompozycja warstw (bez zmian struktury DOM)

```text
section#hero.section-hero.has-gradient (isolation: isolate; overflow: hidden)
├── ::before                 gradient + szum; bez zmian
├── canvas.hero-dot-field    siatka `grid` + fala; aria-hidden, pointer-events:none
├── ::after                  fallback CSS (opacity 0 gdy data-dot-field="active")
└── .container.hero-grid     copy, CTA, board marki; bez zmian
```

Brak zmian klas, atrybutów i kolejności — `tests/landing-page-ui.test.tsx` nie wymaga nowego snapshotu (jeden `canvas.hero-dot-field[aria-hidden="true"]`, brak `style`).

## 4. Geometria siatki (US1)

1. **Siatka kwadratowa**, stały rozstaw `gap` (domyślnie 24 CSS px), bez przesunięcia co drugiego wiersza (nie heksagonalna) — zgodnie z istniejącym kaflem `--hero-dots`, więc fallback i canvas mają ten sam „rytm”.
2. **Centrowanie względem sekcji**: środek siatki = środek bounds `#hero` (tolerancja ≤ `0.5/dpr` px). Siatka jest lustrzanie symetryczna względem osi pionowej i poziomej przez środek sekcji → kolumna/wiersz kropek wypada symetrycznie po obu stronach, a lewy i prawy margines wizualny są identyczne na każdej szerokości.
3. **Zapas krawędzi**: `ceil(size/gap) + 3` kolumn/wierszy (≥ 1 pełna komórka poza obrysem z każdej strony). Pokrywa maks. amplitudę fali (10 px) + maks. paralaksę (4,5 px) = 14,5 px < 24 px → **nigdy nie widać pustego pasa przy krawędzi** ani „wjeżdżających” kropek.
4. **Ostrość / DPR**: rozstaw i początek siatki przyciągnięte do `1/dpr` → identyczne odległości w pikselach urządzenia przy DPR 1 / 1,5 / 2; brak moiré i „pływającego” antyaliasingu w spoczynku.
5. **Determinizm**: identyczny układ przy każdym mountcie i przeładowaniu dla tych samych wymiarów/DPR; zero losowości.
6. **Duże ekrany**: limit `MAX_DOTS = 4000` może zwiększyć rozstaw (np. 2560×1440 → ~32 px). Akceptowalne — siatka pozostaje regularna i wycentrowana; gęstość nie rośnie ponad obecny poziom.

| Viewport (CSS px) | Kolumny × wiersze (gap 24, wys. sekcji ≈ viewport) | Kropek |
| --- | --- | --- |
| 1440×900 | 63 × 41 | ≈ 2 580 |
| 1920×1080 | 83 × 48 | ≈ 3 980 (< 4000) |

## 5. Ruch: fala biegnąca (US2)

### 5.1 Charakter

- **Fala podłużna** (przemieszczenie kropki równoległe do kierunku propagacji). Wizualnie: przez siatkę przesuwają się delikatne, ukośne **pasma zagęszczenia i rozrzedzenia**; każda kropka kołysze się wyłącznie po krótkim odcinku wzdłuż osi 35°. Wybrana zamiast poprzecznej, bo przy amplitudzie 8 px daje czytelniejszy kierunek i nie tworzy efektu „falującej tkaniny”.
- **Kierunek propagacji: NE → SW** (z prawego-górnego do lewego-dolnego rogu ekranu). Pasma (fronty) są prostopadłe do osi 35° — biegną ukośnie, „spływając” w stronę treści Hero po lewej.
- **Koherencja**: wszystkie kropki na tym samym froncie poruszają się identycznie; brak jakiejkolwiek per-kropkowej losowości, impulsów, dryfu globalnego.
- **Brak zmian jasności/rozmiaru** — fala wyrażana wyłącznie pozycją.

### 5.2 Parametry domyślne (`DEFAULT_WAVE`) i uzasadnienie

| Parametr | Wartość | Clamp | Efekt wizualny |
| --- | --- | --- | --- |
| `amplitudePx` | **8** | [0, 10] | Maks. wychylenie 8 px = 1/3 rozstawu → kropki nigdy się nie mijają ani nie nakładają (A < gap/2). Modulacja lokalnej gęstości `A·k ≈ ±18%` — zauważalna, ale subtelna. |
| `wavelengthPx` | **280** | [160, 480] | ≈ 11,7 komórki między grzbietami; na 1440 px szerokości widać ~4–5 pasm po przekątnej — wystarczająco dużo, by odczytać kierunek, za mało, by tworzyć „prążki”. |
| `speedRadPerSec` | **1.5** | [0, 3] | Okres oscylacji kropki ≈ 4,2 s; prędkość frontu `ω/k ≈ 67 px/s`; maks. prędkość pojedynczej kropki `A·ω = 12 px/s` — tempo „oddechu”, bez nerwowości. |
| `directionDeg` | **35** | mod 360 | Ukos NE→SW, łagodniejszy niż 45°; nie pokrywa się z osiami siatki (unika efektu „przesuwających się kolumn”). |
| `phaseOffset` | **0** | skończony | Neutralny. |

**Granice bezpieczeństwa** (nie przekraczać w strojeniu w review): `A·k < 0,5` (dla clampów maks. 10·2π/160 ≈ 0,39 → brak „zawijania” siatki), `A ≤ gap/2 − 2` px, prędkość frontu ≤ 120 px/s. Strojenie wyłącznie przez `DEFAULT_WAVE` w `src/lib/heroDotSimulation.ts`.

### 5.3 Ciągłość

- **Start**: pierwsza klatka rysowana z offsetami dla fazy 0 — brak skoku, brak „rozjeżdżania się” siatki po aktywacji.
- **Resize / zmiana DPR**: faza fali przenoszona do nowego pola → fala płynie dalej bez cofnięcia ani szarpnięcia; siatka natychmiast re-centrowana (dopuszczalny jednorazowy przeskok pozycji bazowych ≤ gap/2 — jest to korekta centrowania, nie migotanie).
- **Zmiana motywu (light/dark)**: przerysowanie tym samym offsetem; fala nie resetuje się.
- **Powrót z ukrytej karty / poza viewportem**: pauza rAF jak dotąd; `dt ≤ 0,1 s` → fala wznawia się płynnie, bez „przewinięcia”.

## 6. Paralaksa + fala (kompozycja ruchów)

- Pozycja rysowania kropki: `base + offsetFali + paralaksa`, gdzie paralaksa to **jeden wspólny wektor** dla całej siatki (≤ 4,5 px, wygładzony ~180 ms, w kierunku kursora — zgodnie z #251).
- Kursor **nie** wpływa na fazę, kierunek ani amplitudę fali. Użytkownik ma widzieć dwie niezależne warstwy ruchu: stałą falę + subtelne „przechylenie” całego pola.
- `mouseleave`: paralaksa wraca płynnie do 0; fala płynie bez zmian.
- Paralaksa pola nie dubluje tiltu mockupu 3D (oba używają `HERO_TILT_MAX_DEG`, pole wyłącznie translacją).

## 7. Kontrakt czterech stanów

| Stan | Oczekiwane zachowanie |
| --- | --- |
| **Loading / pierwsze malowanie** | Treść Hero i fallback CSS `::after` widoczne natychmiast; canvas bez rezerwacji przestrzeni (`position:absolute; inset:0`), zero CLS, zero żądań sieciowych. Po aktywacji `data-dot-field="active"` wygasza `::after`, a canvas rysuje od razu kompletną, wycentrowaną siatkę w fazie 0 — bez podwójnego wzoru i bez rozbłysku. Dopuszczalna różnica fazy wzoru fallback vs canvas (fallback nie jest centrowany) — przy alfie 0.2 niezauważalna. |
| **Empty / reduced motion** | `prefers-reduced-motion: reduce` → canvas nie jest aktywowany (MQ `HERO_TILT_MEDIA_QUERY`) i ma `display:none`; widoczna jest **statyczna, regularna siatka** CSS `::after` (`animation:none`, `opacity:0.4`). Brak fali, brak paralaksy pola, brak rAF. Żadnego komunikatu — efekt jest dekoracją. Zmiana preferencji w trakcie sesji → natychmiastowa dezaktywacja i czyszczenie canvasu. |
| **Error / fallback** | Brak Canvas 2D, `matchMedia`, `IntersectionObserver` lub niespełnione MQ (mobile, tablet, coarse pointer, < 1024 px) → canvas nieaktywny, działa dotychczasowy fallback `::after`. Treść i CTA w pełni interaktywne; layout identyczny; brak błędów w konsoli. |
| **Populated / overflow** | Desktop: pełna siatka + fala NE→SW + paralaksa. Bardzo duże ekrany: limit `MAX_DOTS` zwiększa rozstaw zamiast zagęszczać. Wąskie/niskie sekcje: siatka nadal wycentrowana, krawędzie zawsze wypełnione (zapas ≥ 1 komórka). Długi czas działania: faza zawijana modulo 2π — brak dryfu precyzji, brak degradacji po godzinach. |

## 8. Responsywność

| Viewport | Zachowanie |
| --- | --- |
| **Desktop `1440×900`** (fine pointer, no-preference) | Canvas aktywny: symetryczna siatka, fala, paralaksa. Kropki nie przenikają nad treść (z-index −1), nie przechwytują kursora. |
| **Mobile `390×844`** | Canvas nieaktywny (MQ), widoczny fallback `::after` — bez zmian względem obecnej produkcji. Brak dodatkowego kosztu CPU/baterii. |
| Tablet / `< 1024px` / touch | Jak mobile. |

## 9. Dostępność (A11y)

- `canvas` pozostaje `aria-hidden="true"`, bez fokusu, bez roli, `pointer-events:none` — nie zmienia kolejności tabulacji ani czytników ekranu.
- Kontrast tekstu Hero nie może się pogorszyć: fala nie zmienia alfy/koloru/promienia; maksymalne „zagęszczenie” to przesunięcie kropek, nie ich rozjaśnienie.
- Ruch respektuje `prefers-reduced-motion` (WCAG 2.3.3); fala jest wolna (≤ 0,25 Hz oscylacji kropki), bez błysków (WCAG 2.3.1 — brak zmian luminancji).
- Pauza animacji poza viewportem i przy ukrytej karcie (istniejące IO/visibility).

## 10. Wydajność i brak migotania (kryteria wizualne)

- ≤ 1 `Math.sin` na kropkę na klatkę; brak alokacji w `tick` / `draw` / `stepDots`; jeden `beginPath` + jeden `fill` na klatkę (pula impulsów pusta).
- Cap 60 FPS; w DevTools Performance (1920×1080, DPR 1 i 2) brak spadków poniżej ~60 FPS i brak long tasks z pętli canvasu.
- Brak migotania w spoczynku (snapping DPR), przy resize (ciągłość fazy) i przy zmianie motywu.

## 11. Mikro-copy

Brak nowych tekstów. Nie dodawać etykiet, legend, tooltipów ani przełącznika animacji w UI. Copy Hero, CTA i podpisy — bez zmian.

## 12. Checklista `visual_ui_review`

1. **Symetria**: na `1440×900` lewy i prawy margines od krawędzi sekcji do najbliższej kolumny kropek są równe (±1 px); analogicznie góra/dół (pod maską). Powtórzyć na 1280×720 i 1920×1080 oraz przy zoomie przeglądarki 150% (DPR 1,5).
2. **Regularność**: brak losowego przesunięcia którejkolwiek kropki w stanie początkowym; identyczny układ po przeładowaniu.
3. **Kierunek fali**: obserwator bez podpowiedzi wskazuje kierunek przepływu jako „z prawego-górnego w lewy-dolny” w ≤ 3 s obserwacji.
4. **Koherencja**: brak pojedynczych „mrugających” lub pulsujących kropek; ruch wyłącznie pasmami.
5. **Subtelność**: fala nie odciąga wzroku od nagłówka i Primary CTA; brak wrażenia „falującej tkaniny” lub choroby lokomocyjnej.
6. **Paralaksa**: przesunięcie kursora z lewego-górnego do prawego-dolnego rogu Hero daje płynny, jednolity offset pola ≤ 4,5 px; fala nie zwalnia, nie zmienia kierunku i nie szarpie.
7. **Krawędzie**: przy maks. paralaksie i amplitudzie żadna krawędź sekcji nie pokazuje pustego pasa.
8. **Motywy**: Dark (białe, 0.2) i Light (czarne, 0.14) — fala identyczna, kontrast tekstu bez zmian.
9. **Reduced motion**: emulacja `prefers-reduced-motion: reduce` → statyczna regularna siatka, zero ruchu.
10. **Mobile `390×844`**: wygląd identyczny jak przed zmianą (fallback CSS), brak poziomego scrolla, brak nakładania na treść.
11. **Resize**: przeciąganie okna — siatka re-centruje się, fala płynie dalej bez migotania i bez „restartu”.
12. **Flaga**: `ENABLE_WAVE = false` przywraca poprzednie zachowanie (do porównania A/B w review).
