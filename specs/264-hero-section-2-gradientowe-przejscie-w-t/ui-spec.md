# Kontrakt UI/UX: Hero → Section 2 — gradientowe przejście w tło i dynamiczny odblask pod boxami

- **Branch**: `264-hero-section-2-gradientowe-przejscie-w-t`
- **Powiązane artefakty**: `specs/264-hero-section-2-gradientowe-przejscie-w-t/spec.md`, `plan.md`, `tasks.md`
- **Zakres wizualny**: dolna krawędź `#hero` (`section.section-hero`), górna krawędź i siatka kart `#shift` (`section.section-shift`, `src/components/TheShift.tsx`)
- **Charakter zmiany**: czysto dekoracyjna (CSS + jeden pusty `<div aria-hidden>`). Bez nowej treści, bez nowych interakcji, bez JS.

---

## 1. Kierunek wizualny

Prompt nie narzuca nowej estetyki, więc obowiązuje **istniejący język Hero** (monochrom + oszczędny brandowy błękit `#2f5bff` / `#5b7bff`, siatka kropek 24 px, miękkie rozmycia) w stylu **simple & modern**:

| Element | Cel percepcyjny | Czego unikamy |
|---|---|---|
| Szew Hero → Shift | Strona czyta się jako jedna ciągła płaszczyzna. Kropki z Hero gasną i ich echo rozpływa się w tle sekcji 2. | Żadnej linii 1 px, widocznego pasa koloru, „schodka” jasności ani skoku gęstości kropek. |
| Odblask pod kartami | Miękka, „oddychająca” poświata, która kieruje wzrok na kartę **Asynchronous Software Factory** (jedyny akcent sekcji). | Neonowy efekt, wyraźny kontur blobu, szybki lub zauważalnie cykliczny ruch, kolor pod tekstem. |

Reguła `60-30-10` w `#shift`: 60% `--color-bg-soft` (tło), 30% powierzchnie kart (`--color-bg` / `--color-bg-card`), ≤10% akcent (sam odblask). Odblask **nie** dodaje drugiego akcentu: wzmacnia już istniejące wyróżnienie `shift-card--async` (odwrócona odznaka i markery).

---

## 2. Anatomia warstw (z-order)

### 2.1 `#hero` (kontekst `isolation: isolate`, wszystko poniżej treści)

```
z = -1 (kolejność drzewa DOM = kolejność malowania przy równym z-index)
 ├─ ::before                    noise + scrim + radial + conic (bez zmian)
 ├─ canvas.hero-dot-field       pierwsze dziecko (bez zmian, kontrakt firstElementChild)
 ├─ div.hero-section-blend      NOWE, dolny pas o wysokości --section-blend-height
 │   ├─ background: linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%)
 │   └─ ::after                 NOWE (poprawka do planu, §3.2): echo kropek pojawiające się ku dołowi
 └─ ::after                     statyczne kropki fallbacku (ostatni węzeł #hero, malowany nad .hero-section-blend;
                                ukryte gdy data-dot-field="active", maskowane u dołu na --section-blend-height)
z = auto  .hero-grid (treść, CTA, hero-board-frame z z-index 1)
```

### 2.2 `#shift` (kontekst `isolation: isolate`, `overflow: hidden`)

```
tło sekcji             background-color: var(--color-bg-soft)
z = -1  ::before       pas kropek-echo, opacity startowa = opacity końcowa echa z Hero, maska gaśnie w dół
.container
  .shift-grid          position: relative; isolation: isolate
    z = 0  ::before    blob odblasku (radial ×2, blur, animacja transform/opacity)
    z = 1  .shift-card ×2  nieprzezroczyste tła, czyli tekst nigdy nie leży na blobie
```

---

## 3. Specyfikacja przejścia (US1)

### 3.1 Wymiary

| Token | Wartość | 320 px | 390 px | 768 px | 1440 px |
|---|---|---|---|---|---|
| `--section-blend-height` | `clamp(96px, 14vw, 192px)` | 96 px | 96 px | ~108 px | 192 px |

- Pas Hero (`.hero-section-blend`) przykrywa dolną część paddingu Hero (`--space-96` desktop / `--space-64` ≤ 639 px). Na desktopie sięga ~96 px w głąb strefy treści, ale leży **pod** treścią (z = -1). Wygasza się tylko tło (kropki, scrim i poświata), a CTA, `hero-arch-strip` i `hero-board-frame` zostają w 100% kryjące.
- Pas Shift (`.section-shift::before`) zajmuje górne `--section-blend-height` sekcji. Leży w obszarze paddingu `section-pad` nad nagłówkiem `THE PARADIGM SHIFT`. Na desktopie, przy 192 px > padding, ostatnie rzędy echa mają opacity ~0 i nie konkurują z eyebrow.

### 3.2 Ciągłość kropek przez szew (poprawka wymagana względem `plan.md` §4.2)

**Problem**: overlay Hero kończy się kryjącym `--color-bg-soft`, więc gęstość kropek na samym szwie = 0. Pas w `#shift` startuje od opacity 0.45. W efekcie powstałaby ostra górna krawędź rzędu kropek w miejscu usuniętej linii, czyli nowy, „kropkowy” szew.

**Kontrakt**: gęstość kropek musi być **ciągła** na granicy sekcji. Dlatego overlay Hero niesie własne echo kropek, które przenika się z gasnącym canvasem:

```css
.section-hero .hero-section-blend::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: var(--hero-dots);
  background-size: var(--hero-dots-size);
  background-repeat: repeat;
  background-position: left bottom;            /* pełny kafel 24 px kończy się dokładnie na szwie */
  mix-blend-mode: var(--hero-dots-blend);
  opacity: var(--section-blend-dots-opacity);   /* 0.45, ta sama wartość, od której startuje #shift */
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000000 100%);
}
```

- `.section-shift::before` używa `background-position: left top` (domyślnie), więc rytm siatki 24 px przechodzi przez szew bez przesunięcia fazy w pionie. W poziomie obie warstwy startują od `left: 0` sekcji pełnej szerokości.
- Profil gęstości kropek wzdłuż osi Y: canvas Hero (100%) → przenikanie (canvas ↓, echo ↑) → **szew: echo 0.45 = start pasa Shift 0.45** → wygaszenie do 0 na dole pasa Shift. Nigdzie nie ma skoku ani pustego „dołka”.
- Reguła zaczyna się od `.section-hero`, więc spełnia kontrakt gradientów z `tests/landing-page-ui.test.tsx`. Jedyny hex to `#000000` w masce, zgodny z paletą monochromatyczną.
- Echo jest **statyczne** (bez `heroDotsDrift`), tak samo jak pas w `#shift`. Ruch należy wyłącznie do canvasu Hero i blobu.
- Ponieważ `.section-hero.has-gradient::after` (statyczny fallback kropek dla `prefers-reduced-motion: reduce` oraz stanu sprzed aktywacji canvasu) jest w drzewie DOM ostatnim węzłem `#hero` na warstwie `z-index: -1` i maluje się **nad** `.hero-section-blend`, jego maska wygasza również dolny pas `var(--section-blend-height)` (`linear-gradient(180deg, transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%)`), tak aby do samego szwu dochodziło wyłącznie fazowo wyrównane echo z `.hero-section-blend::after`.

### 3.3 Motywy

| Motyw | Hero → szew → Shift | Kropki |
|---|---|---|
| Dark (domyślny) | `--hero-bg` `#09090b` + poświata → `--color-bg-soft` `#09090b` (tożsame tło, więc zlewa się tylko poświata i scrim) | białe 20% fill, `screen` |
| Light (`data-theme="light"`) | `--hero-bg` `#ffffff` → `--color-bg-soft` `#f8fafc` (różnica ~2.7% jasności rozłożona na cały pas) | czarne 20% fill, `multiply` |

Zmiana motywu w locie przelicza wszystko przez `var(...)` bez JS i bez migotania.

### 3.4 Kryteria wizualne (akceptacja w `visual_ui_review`)

- **V-01**: Na zrzutach 390×844 i 1440×900, w obu motywach, nie istnieje pozioma linia ani pas o innej jasności na wysokości szwu (porównanie wierszy pikseli tła ±1 px wokół szwu: ΔL ≤ 1%, poza samymi kropkami).
- **V-02**: Na szwie nie ma rzędu kropek urwanego w połowie kafla ani podwojonego rzędu.
- **V-03**: Poświata Hero (conic/radial, odcień niebieski) jest w 100% wygaszona na szwie. Górny piksel `#shift` ma czysty kolor `--color-bg-soft`, bez niebieskiej domieszki.
- **V-04**: Treść Hero (przyciski, pasek architektury, ramka boardu) nie traci kontrastu ani kryjącości.

---

## 4. Specyfikacja odblasku (US2)

### 4.1 Geometria i pozycja

| Breakpoint | Układ kart | `inset` blobu (`top right bottom left`) | `--shift-glow-blur` | Ognisko |
|---|---|---|---|---|
| ≥ 1024 px | 2 kolumny | `-12% -8% -18% 30%` | 64 px | pod prawą kartą `--async`, z ogonem wpływającym w `gap` (24 px) |
| 640–1023 px | 1 kolumna | `35% -10% -12% -10%` | 64 px | pod dolną kartą `--async` |
| < 640 px | 1 kolumna | `40% -6% -8% -6%` | 40 px | j.w., mniejszy promień |

- Kształt: nieregularny (`border-radius: 42% 58% 63% 37% / 45% 40% 60% 55%`) plus dwa `radial-gradient` (primary ~62% 50%, secondary ~28% 72%) wygaszane do `transparent 70%`. Po rozmyciu nie ma żadnej widocznej krawędzi ani konturu.
- Ujemne `inset` i rozmycie mogą wyjść poza `.container`. Przycina je `overflow: hidden` na `.section-shift`, więc nie ma poziomego scrolla (SC-005). Odblask może dochodzić do krawędzi viewportu, ale musi tam być już praktycznie niewidoczny (alpha < 0.03).
- **Limit pionowy**: górny ogon blobu nie może podbarwiać nagłówka `#shift-heading` bardziej niż alpha ≈ 0.08. Jeśli wizualny przegląd 1440×900 pokaże niebieską domieszkę pod ostatnią linią H2, zmniejsz `top` z `-12%` do `-6%` (przy `--space-48` marginesu nagłówka jest na to zapas).

### 4.2 Kolor (tylko tokeny w `src/styles/tokens.css`)

| Token | Dark | Light |
|---|---|---|
| `--shift-glow-primary` | `rgba(47, 91, 255, 0.28)` | `rgba(47, 91, 255, 0.16)` |
| `--shift-glow-secondary` | `rgba(91, 123, 255, 0.18)` | `rgba(91, 123, 255, 0.1)` |
| `--shift-glow-blur` | `64px` (≤ 639 px: `40px`, nadpisane na `.section-shift`) | dziedziczy |
| `--shift-glow-speed` | `18s` | dziedziczy |

W `sections.css` nie ma nowych hexów ani literałów `rgba`. Kolor brandowy żyje wyłącznie w tokenach.

### 4.3 Ruch (`@keyframes shiftGlowDrift`)

- `var(--shift-glow-speed)` (18 s), `ease-in-out`, `infinite alternate`, czyli pełny cykl ≈ 36 s. Ruch ma być ledwie uchwytny: ma „żyć”, a nie „pulsować”.
- Animowane są **wyłącznie** `transform` (`translate3d` ≤ 6%, `scale` 0.92–1.08, `rotate` ≤ 12°) i `opacity` (0.75–1). Bez `filter`, `background-position`, `inset` ani wymiarów, więc animacja działa na kompozytorze i nie powoduje reflow.
- Bez `will-change` (kontrakt `tests/hero-parallax-tilt.test.tsx`).
- Trzy klatki o różnych wektorach (0% → 50% → 100%) i `alternate` dają nieregularny tor bez widocznego „skoku” na końcu cyklu.

### 4.4 Czytelność

- Karty mają nieprzezroczyste tła (`--color-bg` / `--color-bg-card`) i `z-index: 1`, więc **kontrast tekstu w kartach jest bajt-w-bajt taki sam jak przed zmianą**. Odblask widać tylko jako halo wokół obramowań i w szczelinie `gap`.
- `border` kart (`--color-border` / `--color-border-hover` dla `--async`) pozostaje czytelny na tle odblasku. Halo nie może „zjeść” krawędzi karty: kontrast obrysu karty względem najjaśniejszego punktu halo musi być ≥ 1.2:1 w dark i ≥ 1.1:1 w light (kontrola na zrzucie).
- Odblask nie zmienia hierarchii: Primary w sekcji to dalej karta `--async`, a karta synchroniczna pozostaje wizualnie drugorzędna (halo po jej stronie jest wyraźnie słabsze).

### 4.5 Kryteria wizualne (akceptacja w `visual_ui_review`)

- **V-05**: Na 1440×900 halo jest wyraźnie skupione po prawej (pod `--async`). Na 390×844 skupia się pod dolną kartą.
- **V-06**: Brak widocznej krawędzi blobu, pasm (banding) i „neonowego” nasycenia. W light mode odblask to ledwie błękitna mgiełka.
- **V-07**: `document.documentElement.scrollWidth === clientWidth` przy 320, 390, 768 i 1440 px.
- **V-08**: Wymiary i położenie kart są identyczne przed i po zmianie (brak przesunięć layoutu).

---

## 5. Macierz 4 stanów (dla elementów dekoracyjnych)

Sekcje nie pobierają danych, więc stany mapujemy na warunki renderowania:

| Stan | Warunek | Oczekiwany wygląd |
|---|---|---|
| **Loading / Pending** | Przed hydracją, przed aktywacją canvasu (`data-dot-field` ≠ `active`), `#shift` z `.section-fade.will-animate` przed `is-visible` | Hero pokazuje statyczny `::after` z kropkami (wygaszany u dołu maską `calc(100% - var(--section-blend-height))`), a overlay i echo działają tak samo (czysty CSS, bez zależności od JS). `.section-shift.section-fade.will-animate` ma `transform: none` (bez 24 px przerwy i przesunięcia fazy kropek na szwie), a pseudo-elementy `#shift` wjeżdżają razem z sekcją przez wspólny `opacity`, bez osobnego „mrugnięcia” blobu. |
| **Empty / Fallback** | `prefers-reduced-motion: reduce` (canvas ma `display: none`, `heroDotsDrift` jest wyłączony) | Szew wygląda identycznie (statyczne kropki → overlay → echo → pas Shift). Blob jest **statyczny** (`animation: none`) i widoczny w pozycji klatki bazowej. |
| **Error / Degradacja** | Brak `mask-image` / `-webkit-mask-image` | Echo w Hero i pas w `#shift` mają stałe 0.45 opacity na wysokości `--section-blend-height`: łagodny pas kropek bez twardej linii. Akceptowalne. |
| | Brak `filter: blur` | Blob staje się ostrzejszym radialnym gradientem o niskiej alfie (≤ 0.28) i wciąż leży pod kartami. Akceptowalne. |
| | `forced-colors: active` (Windows High Contrast) | **Wymagane**: `.section-hero .hero-section-blend` oraz `.section-shift .shift-grid::before` mają `display: none`, a `.section-shift::before` ma `display: none`. Dekoracje nie mogą zakłócać systemowej palety. |
| **Populated / Overflow** | Długie treści punktów, 320 px, zoom tekstu 200% | Blob jest wymiarowany w `%` siatki, więc rośnie razem z kartami. Pas przejścia jest w `clamp()`, więc nie zależy od długości treści. `overflow: hidden` sekcji przycina rozmycie, a karty i focus ringi treści mieszczą się w `--container-pad-x`. |

---

## 6. Dostępność (A11y)

- `.hero-section-blend` to pusty `<div aria-hidden="true">` bez `role`, tekstu i focusu. Pseudo-elementy mają `content: ''`. Czytniki ekranu nie widzą zmian, a kolejność tabulacji zostaje bez zmian.
- `pointer-events: none` na każdej nowej warstwie. Interakcje z canvasem Hero (fala kursora) oraz zaznaczanie tekstu w kartach działają bez zmian.
- WCAG 2.3.3 / 2.2.2: ruch jest wolny (≥ 18 s), nie miga (zmiana opacity ≤ 0.25 w ciągu ≥ 9 s) i jest w pełni wyłączany przez `prefers-reduced-motion: reduce`.
- Kontrast tekstu: bez regresji (karty nieprzezroczyste; nagłówek sekcji objęty limitem alpha z §4.1).
- `forced-colors`: patrz §5 (wymagane ukrycie dekoracji).

---

## 7. Responsywność: checklist viewportów

| Viewport | Sprawdź |
|---|---|
| **320×568** | Pas przejścia 96 px. Brak poziomego scrolla. Blob pod dolną kartą z blur 40 px. |
| **390×844** (Mobile, ref.) | Szew niewidoczny w obu motywach. Echo kropek ciągłe. Halo pod kartą `--async` nie wchodzi pod H2. |
| **768×1024** | Pas ~108 px. Układ jednokolumnowy, blob z `inset: 35% -10% -12% -10%`. |
| **1440×900** (Desktop, ref.) | Pas 192 px pod treścią Hero, a CTA i board w pełni czytelne. Halo po prawej, ogon w `gap`. Brak niebieskiej domieszki pod H2. |
| **1920×1080** | `clamp` na maksimum 192 px, blob proporcjonalny do `.container` (nie do viewportu). |

---

## 8. Zgodność z Design Systemem i kontraktami

- Wyłącznie istniejące tokeny (`--color-bg-soft`, `--hero-dots`, `--hero-dots-size`, `--hero-dots-blend`) plus nowe tokeny z `plan.md` §4.1. Kolor brandowy tylko jako `rgba` w `tokens.css`.
- Reguły `.section-hero.has-gradient`, `::before`, `heroDotsDrift` i blok parallax pozostają niezmienione; w `.section-hero.has-gradient::after` rozszerzona zostaje wyłącznie dolna maska wygaszająca (`calc(100% - var(--section-blend-height))` → `transparent 100%`).
- `canvas.hero-dot-field` pozostaje `firstElementChild` `#hero`, a `div.hero-section-blend` jest drugim dzieckiem.
- Brak `will-change`, `perspective` i `background-attachment` w nowych regułach.
- Każda nowa reguła z `linear-gradient(` / `radial-gradient(` zaczyna się selektorem `.section-hero` lub `.section-shift` (rozszerzony kontrakt T005).
- **Uzupełnienie testów (do T005)**: asercje dla `.section-hero .hero-section-blend::after` (`background-image: var(--hero-dots);`, `background-position: left bottom;`, `opacity: var(--section-blend-dots-opacity);`, maska `transparent 0%, #000000 100%`) oraz bloku `@media (forced-colors: active)` ukrywającego trzy warstwy dekoracyjne.

---

## 9. Poza zakresem

- Sekcja `#usp` (trzecia) i pozostałe obramowania sekcji (`#use-cases` itd.) pozostają bez zmian.
- Brak interaktywności odblasku (np. podążania za kursorem): ruch jest wyłącznie autonomiczny i wolny.
- Brak zmian w treści, mikrocopy i komponencie `TheShift.tsx`.
