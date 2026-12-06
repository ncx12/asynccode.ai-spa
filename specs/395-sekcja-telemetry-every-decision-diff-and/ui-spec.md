# Kontrakt UI/UX: Sekcja Telemetry — tło z kropek jak w hero, gradient góra/dół, migotanie w grupkach

> **Charakter zadania:** zmiana czysto dekoracyjna (warstwa tła). Sekcja `#telemetry` (`src/components/ProductVisuals.tsx`, `.section-visuals`) dostaje pod treścią canvas z siatką kropek identyczną z hero, wygaszony maską u góry i u dołu, z kilkoma subtelnymi, losowymi rozbłyskami małych grupek kropek. **Treść, kolejność, semantyka, CTA i układ sekcji pozostają bez zmian.** Nie ma nowych kontrolek, tekstów ani stanów interakcji.

---

## 1. Wykorzystane wzorce i tokeny Design Systemu

| Element | Źródło (jedno źródło prawdy) | Zasada |
|---|---|---|
| Algorytm siatki (rozstaw `BASE_SPACING = 28`, `MAX_DOTS = 2200`, centrowanie `insetX/insetY`) | `src/lib/loginDotSimulation.ts` → `createGrid` (tylko dodanie `export`) | Zakaz kopiowania stałych. Telemetry woła ten sam `createGrid`. |
| Kolor kropki (rampa szaro-niebieska `rgb(138,144,160)` → `rgb(91,123,255)` → `rgb(157,176,255)`) | `loginDotSimulation.ts` → `dotColor(highlight, alpha)` (tylko dodanie `export`) | Zakaz nowych kolorów i zakaz tokenów spoza tej rampy. |
| Cykl życia canvasa (DPR 1–2, `ResizeObserver`, `visibilitychange`, `matchMedia` reduced-motion, `getContext` w `try/catch`) | `src/components/LoginDotField.tsx` | Wzorzec skopiowany bez obsługi pointera. Dodany `IntersectionObserver`. |
| Klasa canvasa | NOWA `.telemetry-dot-field` | Nie używać `.hero-dot-field`, bo reguła `.section-hero .hero-dot-field` jest scoped. Osobna klasa wyklucza regresję hero. |
| Wzorzec maski gradientowej | `.section-hero.has-gradient::before` (`sections.css`), `.section-quality .quality-backdrop` (`sections-flow.css`) | Ta sama technika `mask-image: linear-gradient(180deg, transparent → #000 → #000 → transparent)`. |
| Wzorzec kontenera tła | `.section-quality { position: relative; isolation: isolate; overflow: clip; }` | Użyć `overflow: clip`, nie `hidden`, żeby nie tworzyć kontenera przewijania. |
| Tło sekcji | `--color-bg-soft` (dark `#09090b`, light `#f8fafc`) i istniejący `border-top: 1px solid var(--color-border)` | Bez zmian. Kropki leżą NAD tłem sekcji, POD treścią. |

**Motywy:** paleta `dotColor` w hero nie zależy od motywu (stałe RGB z niskim alpha) i jest czytelna zarówno na `#09090b`, jak i na `#ffffff`. Telemetry używa **dokładnie tej samej** palety w dark i light, więc spójność z hero jest automatyczna. Nie wprowadzamy osobnych tokenów `--telemetry-dot-*` ani wariantu `[data-theme='light']` dla koloru kropek.

**Nowe tokeny CSS (lokalne, w nowym pliku):**

```css
.section-visuals {
  --telemetry-dots-fade: clamp(96px, 18%, 240px); /* wysokość wygaszenia góra/dół */
}
```

**Plik stylów:** NOWY `src/styles/telemetry-dots.css`, importowany w `src/main.tsx` po `sections.css` i `sections-flow.css` (kolejność kaskady). Zakaz stylów inline (`tests/landing-page-ui.test.tsx` sprawdza brak `[style]` w `#app`).

---

## 2. Układ, warstwy i hierarchia wizualna

### 2.1 Struktura DOM (kontrakt)

```text
<section id="telemetry" class="section-visuals section-pad section-fade" aria-labelledby="telemetry-heading" ref={sectionRef}>
  <canvas class="telemetry-dot-field" aria-hidden="true" />   ← NOWE: pierwsze dziecko, przed .container
  <div class="container"> … treść bez zmian … </div>
</section>
```

- Canvas nie ma `role`, `tabIndex`, etykiety ani `title`. Jest czysto dekoracyjny (`aria-hidden="true"`).
- Brak dodatkowych wrapperów ani elementów `blend`. Wygaszenie jest realizowane wyłącznie maską na samym canvasie.

### 2.2 Warstwy (z-order w obrębie `isolation: isolate`)

| Warstwa | Element | z-index |
|---|---|---|
| 0 (najniżej) | tło `.section-visuals` (`--color-bg-soft`) i `border-top` | kontekst sekcji |
| 1 | `canvas.telemetry-dot-field` | `-1` (wewnątrz izolowanego kontekstu, więc nad tłem sekcji) |
| 2 | `.container`: nagłówek, screenshot, karty metryk, chipy, callouty, Checkpoints, Analyst | auto |

### 2.3 CSS (kontrakt docelowy)

```css
.section-visuals {
  position: relative;
  isolation: isolate;
  overflow: clip;
  --telemetry-dots-fade: clamp(96px, 18%, 240px);
}

.telemetry-dot-field {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 var(--telemetry-dots-fade), #000 calc(100% - var(--telemetry-dots-fade)), transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 var(--telemetry-dots-fade), #000 calc(100% - var(--telemetry-dots-fade)), transparent 100%);
}
```

- **`background` ani `border-top` sekcji nie mogą zostać nadpisane** (nowy plik deklaruje tylko `position`, `isolation`, `overflow` i zmienną).
- Animacja wejścia `.section-fade` (`translateY` + `opacity`) obejmuje canvas razem z treścią. Akceptowalne, bez dodatkowej obsługi.

### 2.4 Hierarchia wizualna

- Tło jest najcichszą warstwą sekcji. Fokus pozostaje na screenshocie (`.visuals-frame`, `--shadow-visual`) i kartach.
- Wszystkie karty (`.telemetry-metric`, `.showcase-callout-card`, `.telemetry-breakdown-chip`, `.telemetry-checkpoints`, `.telemetry-analyst`, `.visuals-frame`) mają **nieprzezroczyste** `--color-bg-card`, więc kropki nie prześwitują przez treść kart. Bezpośrednio na kropkach leżą tylko: nagłówek sekcji (eyebrow, H2, lead), etykieta „Breakdowns” i odstępy między kartami.
- Górne wygaszenie (`--telemetry-dots-fade` ≥ 96px = `--space-96` paddingu sekcji) sprawia, że eyebrow i początek H2 leżą w strefie, w której kropki dopiero się wyłaniają, co dodatkowo chroni czytelność nagłówka.

---

## 3. Parametry wizualne kropek (kontrakt wartości)

### 3.1 Stan bazowy (każda kropka, także w reduced-motion)

Baza odpowiada **średniemu wyglądowi kropki hero** (crest fali = 0.5, `alphaBoost` 0.07 z trybu animowanego), bez fali i bez przemieszczenia:

| Parametr | Wartość | Wyprowadzenie z hero |
|---|---|---|
| promień | `1.375` px CSS | `1.3 + 0.15·0.5` |
| alpha | `0.30` | `0.18 + 0.1·0.5 + 0.07` |
| highlight → kolor | `dotColor(0.21, 0.30)` ≈ `rgba(118,135,200,0.30)` | `0.42·0.5` |
| pozycja | dokładnie `createGrid(width, height)`, bez przesunięć | brak fali, drift i pointera |

> Uzasadnienie: hero animuje falę, więc kropki „oddychają” wokół tej średniej. Telemetry ma być statyczna poza rozbłyskami, więc przyjmuje wartość średnią: wizualnie zgodną z hero, ale spokojniejszą. **Nie** stosujemy wzmocnienia z reduced-motion hero (`alphaBoost 0.22`, `radiusScale 1.45`), bo sekcja drugorzędna nie może być w reduced-motion jaśniejsza niż w trybie animowanym (brak skoku przy przełączaniu preferencji).

### 3.2 Rozbłysk grupki (tylko w trybie animowanym)

| Parametr | Wartość |
|---|---|
| Liczba aktywnych grupek | **4** naraz (dopuszczalne 3–5) |
| Skład grupki | losowa kropka-środek i sąsiedzi w promieniu `1.5 × spacing`, zwykle 5–9 kropek (krzyż / mały romb) |
| Waga członka `w` | `1` dla środka, liniowo malejąca do ok. `0.35` na krawędzi promienia (miękki, okrągły kształt, nie twardy kwadrat) |
| Obwiednia czasu `env` | `sin(π · age / duration)`, gładkie wejście i wygaszenie bez skoków |
| Czas trwania | losowo **2.5–4.0 s** na grupkę |
| Przerwa / odrodzenie | po wygaśnięciu grupka odradza się w nowym losowym miejscu. Startowe `age` są rozłożone równomiernie w cyklu, więc grupki nigdy nie błyskają synchronicznie |
| `h = env · w` | intensywność danej kropki (0–1) |
| promień | `1.375 + 0.45·h` → max **1.825** px (≤ limit hero 2.05) |
| alpha | `min(0.52, 0.30 + 0.20·h)` → max **0.50** (≤ limit hero 0.52) |
| kolor | `dotColor(0.21 + 0.54·h, alpha)` → max highlight **0.75**, czyli jasny niebieski akcent `≈ rgb(124,150,255)` z rampy hero |

**Rozmieszczenie:** środki grupek losowane z całej siatki z wyłączeniem kropek, które po masce byłyby niewidoczne (pas `--telemetry-dots-fade` u góry i u dołu). Implementacyjnie wystarczy losować `y` w przedziale `[15%, 85%]` wysokości sekcji. Dodatkowo kolejna grupka nie może zaczynać się w odległości `< 4 × spacing` od środka innej aktywnej grupki (różne miejsca, brak zlewania się w plamę). Jeśli po kilku próbach losowanie się nie powiedzie, akceptujemy dowolne miejsce.

**Test subtelności (bramka wizualna):** przy jednym spojrzeniu na sekcję (desktop 1440×900) użytkownik może zauważyć 1–2 delikatnie rozjaśnione miejsca, ale nic nie „miga” ani nie pulsuje rytmicznie. Rozbłysk nigdy nie przekracza jasności najjaśniejszej kropki hero.

### 3.3 Brak interakcji z kursorem

- Brak listenerów `pointermove`/`pointerleave`/`mousemove`/`deviceorientation`.
- Brak wybrzuszenia, fali, driftu i paralaksy (`useScrollParallax`/`useHeroTilt` NIE są używane).

---

## 4. Stany komponentu (odpowiednik 4-State Rule dla warstwy dekoracyjnej)

| Stan | Warunek | Zachowanie wizualne |
|---|---|---|
| **Inicjalizacja / brak rozmiaru** | `width` lub `height` = 0, przed pierwszym `ResizeObserver` | Brak kropek, brak błędów. Sekcja wygląda jak dziś (`--color-bg-soft`). |
| **Brak wsparcia** | `getContext('2d')` rzuca wyjątek lub zwraca `null` (jsdom, stare przeglądarki) | Cichy no-op: pusty, przezroczysty canvas, brak wyjątków w konsoli. Treść nienaruszona. |
| **Statyczny** | `prefers-reduced-motion: reduce` **lub** sekcja poza viewportem **lub** `document.hidden` **lub** brak `IntersectionObserver` | Jedna klatka bazowa (§3.1), **bez rozbłysków**, bez pętli `requestAnimationFrame`. |
| **Animowany** | `!reduced && inView && !document.hidden` | Pętla rAF: baza i 4 grupki (§3.2). |
| **Przejścia** | IO `isIntersecting` → false / karta ukryta | `cancelAnimationFrame`, ostatnia klatka pozostaje (niewidoczna, bo poza viewportem). Powrót wznawia animację bez skoku czasu (`previousTime = null`, dt clamp `0.05 s`). |
| | reduced-motion włączone w locie | stop pętli i natychmiastowy redraw klatki bazowej **bez rozbłysków** (żadna grupka nie może zostać „zamrożona” w połowie rozbłysku) |
| | reduced-motion wyłączone w locie | wznowienie pętli, jeśli sekcja jest w viewporcie i karta widoczna |
| **Resize / zmiana orientacji** | `ResizeObserver` na `<section>` | Przebudowa siatki (`createGrid`) i ponowne losowanie grupek. Canvas zawsze dokładnie pokrywa sekcję. DPR ograniczony do 1–2. |

`IntersectionObserver` używa `rootMargin` ok. `100px 0px`, żeby animacja ruszała tuż przed wejściem sekcji w kadr, a nie z widocznym opóźnieniem.

---

## 5. Responsywność (Desktop `1440x900` / Mobile `390x844`)

- Canvas: `position: absolute; inset: 0; width/height: 100%`. Bez sztywnych szerokości w px. Sekcja `overflow: clip`, więc **zero poziomego overflow** (sprawdzić `document.documentElement.scrollWidth === clientWidth` na 390 px).
- Rozstaw 28 px jest identyczny na mobile i desktopie, tak jak w hero. Na bardzo wysokiej sekcji mobilnej (wiele kart w kolumnie, kilka tysięcy px) limit `MAX_DOTS = 2200` automatycznie zwiększa `spacing`. Jest to akceptowalne (to samo zachowanie co w hero) i nie wymaga osobnego wariantu.
- Wygaszenie `clamp(96px, 18%, 240px)`: na mobile `section-pad` = 64 px, ale fade ma min. 96 px, więc nagłówek nadal startuje w miękkiej strefie. Na desktopie wygaszenie wynosi maks. 240 px i nie zjada środka sekcji.
- Liczba grupek (4) nie zależy od viewportu. Na mobile grupki mogą częściej trafiać za karty (karty są nieprzezroczyste). To akceptowalne i dodatkowo wycisza efekt na małym ekranie.

---

## 6. Dostępność (A11y) i ergonomia

- `aria-hidden="true"` na canvasie. Brak wpływu na drzewo dostępności, kolejność tabulacji, fokus i landmarki. `aria-labelledby="telemetry-heading"` sekcji bez zmian.
- `pointer-events: none`: wszystkie kliknięcia (przycisk Play/Pause wideo, linki, tekst do zaznaczenia) działają jak dotąd.
- **Kontrast tekstu:** tekst na kropkach (H2 `--color-fg`, lead `--color-fg-muted`, eyebrow `--color-accent-brand`, etykieta „Breakdowns”) musi zachować WCAG AA. Kropki mają średnicę ≤ 3.65 px, alpha ≤ 0.50 i pokrywają < 2% powierzchni, więc nie zmieniają efektywnego tła liter. Weryfikacja wizualna: żadna kropka rozbłysku nie może wizualnie „przebijać” glifów nagłówka. Jeśli tak się dzieje, zwiększyć dolną granicę losowania `y` (§3.2).
- `prefers-reduced-motion: reduce`: zero animacji (§4). Wymóg twardy (P0).
- Bez efektu stroboskopowego: żadna kropka nie zmienia jasności częściej niż raz na 2.5 s, a zmiany są gładkie (sinus), więc wymóg WCAG 2.3.1 jest spełniony z dużym zapasem.
- `forced-colors: active`: canvas nie jest kontrolowany przez system kolorów. Dopuszczalne, bo kropki są dekoracyjne (P2, nie blokuje).

---

## 7. Mikro-copy

Brak nowych ani zmienionych tekstów. Wszystkie etykiety, `aria-label` i treść `ProductVisuals.tsx` pozostają bajt w bajt identyczne.

---

## 8. Wydajność (wpływ na UX)

- Rysowanie jednego `fillStyle` + `arc` na kropkę (≤ 2200) na klatkę, jak w hero. Bez `shadowBlur` i bez filtrów.
- Pętla działa **wyłącznie** w stanie „Animowany” (§4). Poza viewportem i w ukrytej karcie licznik wywołań rAF = 0.
- Zakaz pracy na każdym scrollu (`scroll` listener). Widoczność sterowana tylko przez `IntersectionObserver`.

---

## 9. Poza zakresem (gwarancja braku regresji)

- `src/components/Hero.tsx`, `LoginDotField.tsx`, `HeroDotField.tsx`: bez zmian. W `loginDotSimulation.ts` dozwolone jest **tylko** dodanie `export` do `createGrid` i `dotColor`, a wynik `drawLoginDots` musi pozostać identyczny.
- Inne sekcje (`TheShift`, `AdaptiveCostEngine` nad, `RealProof` pod): bez zmian. Styk z nimi wygląda dokładnie jak dziś (płaskie `--color-bg-soft` i `border-top`), bo maska zeruje kropki na samych krawędziach sekcji.
- Treść i układ sekcji Telemetry bez zmian.

---

## 10. Checklista dla `visual_ui_review`

**Blokery P0/P1:**
1. Kropki widoczne w `#telemetry` w **dark i light**, z rozstawem i kolorem zgodnym z hero (porównanie side-by-side ze zrzutem hero).
2. Brak twardej krawędzi kropek przy górnym `border-top` i przy dolnym styku z `#proof`.
3. Widoczne pojedyncze, miękkie rozbłyski małych grupek (nie całych rzędów, nie pulsowanie całej siatki).
4. Kropki nie prześwitują przez karty ani screenshot. Nagłówek sekcji pozostaje w pełni czytelny.
5. Reduced-motion: statyczne kropki, zero rozbłysków.
6. Mobile 390×844: brak poziomego scrolla, canvas pokrywa całą wysokość sekcji.
7. Przycisk Play/Pause wideo Checkpoints jest klikalny (`pointer-events: none` na canvasie).
8. Hero i pozostałe sekcje wyglądają identycznie jak przed zmianą.

**P2 (nie blokują):** dokładna wysokość fade (±40 px), dokładna liczba grupek (3–5), `forced-colors`, niewielkie różnice odcienia rozbłysku.
