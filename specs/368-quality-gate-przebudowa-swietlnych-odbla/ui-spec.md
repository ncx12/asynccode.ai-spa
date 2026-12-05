# UI/UX Design Contract: Quality Gate — świetlne odblaski z kropkami i paralaksą

**Feature Branch**: `368-quality-gate-przebudowa-swietlnych-odbla`
**Spec**: `specs/368-quality-gate-przebudowa-swietlnych-odbla/spec.md` | **Plan**: `specs/368-quality-gate-przebudowa-swietlnych-odbla/plan.md`
**Zakres**: wyłącznie dekoracyjna warstwa tła sekcji `#quality`. Treść, karty 01–04, `Live Agent Stream`, copy i CTA się nie zmieniają.
**Referencja błędu**: `.sfaas-attachments/zrzut-ekranu-1.png`. Widać na nim wąski pasek kropek (88 px) wciśnięty między nagłówek a kartę 01. Urywa się w połowie szerokości kontenera.

> Kontrakt jest wiążący dla Developera. Wartości oznaczone **[MUST]** są obowiązkowe. Wartości oznaczone **[TUNE]** to punkt startowy, który można skorygować o ±20% po podglądzie w przeglądarce. Korekta nie może naruszyć reguł z §5.

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

### 1.1 Wzorce do reużycia (zero nowych bibliotek i komponentów)

| Wzorzec | Źródło | Co przejmujemy |
|---|---|---|
| Warstwa tła sekcji | `.section-how` / `.section-how .how-backdrop` w `src/styles/sections.css` | `position: relative; isolation: isolate; overflow: clip;` na sekcji, absolutny backdrop z `z-index: -1`, zapas `inset: calc(-1 * var(--space-128))` pod paralaksę |
| Plamy światła | `.section-shift .shift-grid::before` | wielowarstwowe `radial-gradient(ellipse W H at X Y, token, transparent 70%)` |
| Paralaksa | `useScrollParallax` (`src/hooks/useScrollParallax.ts`), **bez zmian** | zmienna `--scroll-parallax-y`, clamp, rAF, `onlyWhileVisible`, obsługa reduced motion |
| Amplituda | `src/lib/parallax.ts` | nowa stała `QUALITY_GLARE_SCROLL_PARALLAX_PX = 96` obok `SHIFT_GLOW_…` (128) i `HOW_GRID_…` (112) |
| Forced colors | istniejący blok `@media (forced-colors: active)` na końcu `src/styles/sections-flow.css` | `display: none` dekoracji |

**[MUST]** Nie dodajemy plików, komponentów, obrazów, SVG ani bibliotek. Nie dopisujemy niczego do `src/styles/sections.css`. Cały CSS trafia do `src/styles/sections-flow.css` w miejsce bloku `.section-quality .quality-glare*`.

### 1.2 Tokeny kolorów (wyłącznie z `src/styles/tokens.css`)

| Rola | Token | Dark | Light |
|---|---|---|---|
| Plama A (lewa, pod nagłówkiem) | `--color-accent-brand-soft` | `rgba(142,162,255,.14)` | `rgba(47,91,255,.10)` |
| Plama B (prawa, za `quality-live`) | `--color-accent-info-soft` | `rgba(56,189,248,.14)` | `rgba(3,105,161,.10)` |
| Plama C (opcjonalna, łącznik) | `--color-accent-brand-soft` | jw. | jw. |
| Kropki A | `--color-accent-brand` | token motywu | `#2f5bff` |
| Kropki B | `--color-accent-info` | token motywu | `#0369a1` |
| Tło sekcji | bez zmian (`--color-bg`) | `#000000` | `#ffffff` |
| Karty | bez zmian (`.review-card` → `--color-bg-card`, `--color-border`) | — | — |

**[MUST]** Nie wpisujemy w CSS dekoracji żadnych literałów `rgba()` ani hex. Intensywność regulujemy wyłącznie przez:
- zmienną `--quality-glare-opacity` na wrapperze,
- nakładanie dwóch gradientów tego samego tokenu, czyli „rdzeń” i „halo”. Tokeny `*-soft` mają tylko 10–14% alfy, więc pojedyncza warstwa na czarnym tle byłaby niewidoczna.

### 1.3 Spacing, wymiary, typografia

- Zapas paralaksy: `var(--space-128)` (128 px) przy amplitudzie 96 px, czyli 32 px marginesu bezpieczeństwa. **[MUST]**
- Raster kropek: `16px 16px`, promień kropki `1px`, miękka krawędź do `1.5px` (siatka 8 px). **[TUNE]**: dopuszczalne `12px`.
- Typografia, promienie (`--radius-lg` kart) i odstępy treści sekcji pozostają bez zmian.

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### 2.1 CTA

Sekcja nie ma i **nie dostaje** żadnych akcji (Primary, Secondary ani Destructive). Dekoracja jest nieinteraktywna. Hierarchia wizualna sekcji się nie zmienia: eyebrow, potem H2, potem lead, potem karty. Odblaski są warstwą tła (*60% tła* w zasadzie 60-30-10) i nie mogą konkurować z H2.

### 2.2 Drzewo DOM [MUST]

```tsx
<section id="quality" ref={sectionRef} className="section-quality section-pad section-fade" aria-labelledby="quality-heading">
  <div className="quality-backdrop" aria-hidden="true">          {/* statyczny wrapper: pozycja, maska pionowa, motyw */}
    <div className="quality-backdrop-motion" ref={backdropRef} /> {/* cel paralaksy: plamy + ::before/::after kropki */}
  </div>
  <div className="container">
    <header className="section-header">…eyebrow, H2, lead — BEZ dekoracji…</header>
    <div className="quality-layout">
      <ol className="quality-gate">…01–04…</ol>
      <div className="quality-live">…Live Agent Stream…</div>
    </div>
  </div>
</section>
```

- `.quality-backdrop` jest **pierwszym** dzieckiem sekcji. Nie ma w nim tekstu ani węzłów potomnych poza `.quality-backdrop-motion`, a ten nie ma żadnych dzieci (`childNodes.length === 0`).
- Wywołanie: `useScrollParallax(sectionRef, backdropRef, QUALITY_GLARE_SCROLL_PARALLAX_PX, { onlyWhileVisible: true })`.

### 2.3 Wireframe kompozycji (desktop ≥ 1024 px)

```
section#quality ──────────────────────────────────────────────────────────── (overflow: clip)
│ ░ maska: 0% → wygaszenie od góry (border-top sekcji pozostaje czysty)
│   QUALITY GATE & LIVE CONTROL
│   Deterministic tests first. A second       ◌◌◌ C (łącznik, nad leadem, słaby)
│   model next. You stay in control…
│   lead…                    
│      ◍◍◍◍◍◍ A (brand)  ◍◍◍                       ◍◍◍◍◍◍◍ B (info) ◍◍◍◍
│   ┌──01 Deterministic──────┐ ◍◍          ┌──Live Agent Stream──────────────┐
│   │ karta (własne tło)     │             │ (własne tło, sticky ≥1024)      │
│   └────────────────────────┘             │                                 │
│   ┌──02 Cross-Model────────┐             │                                 │
│ ░ maska: wygaszenie do 0 w okolicy kart 02–03 (≤ 1200 px od góry sekcji)
│   03, 04 …  (brak dekoracji)
```

Kropki widać **w szczelinach** między kartami, w gutterze kolumn i pod leadem. Karty mają nieprzezroczyste tło, więc zasłaniają tło w swoim obrysie.

### 2.4 Geometria warstw [MUST, chyba że oznaczono TUNE]

**Sekcja** (`.section-quality`, wydzielona z grupy z `.section-proof`; `border-top` zostaje w grupie):
```css
position: relative; isolation: isolate; overflow: clip;
```
Usuń `position: relative` z `.section-quality .section-header`.

**Wrapper** `.section-quality .quality-backdrop`:
```css
position: absolute;
inset: 0 0 auto;
height: min(100%, 1200px);
z-index: -1;
pointer-events: none;
--quality-glare-opacity: 0.85;                /* [TUNE] dark */
-webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 12%, #000 55%, transparent 100%);
mask-image: linear-gradient(to bottom, transparent 0, #000 12%, #000 55%, transparent 100%);
/* ZAKAZ: overflow, height w px, transform */
```
`:root[data-theme='light'] .section-quality .quality-backdrop { --quality-glare-opacity: 0.65; }` **[TUNE]**

> [!NOTE]
> Plan sugeruje 0.7 / 0.5. Kontrakt podnosi start do 0.85 / 0.65, bo tokeny `*-soft` mają tylko 0.14 / 0.10 alfy. Przy 0.7 plamy na `#000` byłyby praktycznie niewidoczne. Testy nie sprawdzają tej liczby, sprawdzają tylko istnienie zmiennej i override light. Ostateczną wartość ustala podgląd w przeglądarce w granicach §5.

**Warstwa ruchu** `.section-quality .quality-backdrop-motion`:
```css
position: absolute;
inset: calc(-1 * var(--space-128)) 0;
opacity: var(--quality-glare-opacity);
background-image:
  /* A — rdzeń + halo (brand), pod nagłówkiem po lewej */
  radial-gradient(ellipse 22% 14% at 22% 32%, var(--color-accent-brand-soft) 0%, transparent 70%),
  radial-gradient(ellipse 40% 26% at 22% 32%, var(--color-accent-brand-soft) 0%, transparent 70%),
  /* B — rdzeń + halo (info), za górą prawej kolumny */
  radial-gradient(ellipse 20% 14% at 76% 42%, var(--color-accent-info-soft) 0%, transparent 70%),
  radial-gradient(ellipse 36% 28% at 76% 42%, var(--color-accent-info-soft) 0%, transparent 70%),
  /* C — łącznik (opcjonalny, pojedyncza warstwa) */
  radial-gradient(ellipse 30% 14% at 50% 22%, var(--color-accent-brand-soft) 0%, transparent 70%);
background-repeat: no-repeat;
/* ZAKAZ w regule bazowej: transform, transition, will-change, filter */
```
Pozycje `at X% Y%` liczymy względem warstwy ruchu, która jest o 128 px wyższa u góry i u dołu. 32% to mniej więcej dolna krawędź leadu i górna krawędź karty 01. 42% to okolica nagłówka `Live Agent Stream`. **[TUNE]** dla procentów elips i pozycji ±6 p.p.

**Kropki** `.section-quality .quality-backdrop-motion::before, ::after`:
```css
content: '';
position: absolute;
inset: 0;
pointer-events: none;
opacity: 0.55;                                 /* [TUNE] 0.45–0.65 */
background: radial-gradient(circle, var(--glare-dot) 1px, transparent 1.5px) 0 0 / 16px 16px;
-webkit-mask-image: var(--glare-mask);
mask-image: var(--glare-mask);
```
- `::before`: `--glare-dot: var(--color-accent-brand); --glare-mask: radial-gradient(ellipse 34% 22% at 22% 32%, #000 0%, rgba(0,0,0,.6) 45%, transparent 100%);`
- `::after`: `--glare-dot: var(--color-accent-info); --glare-mask: radial-gradient(ellipse 30% 24% at 76% 42%, #000 0%, rgba(0,0,0,.6) 45%, transparent 100%);`

Środki masek kropek **muszą** pokrywać się ze środkami plam A i B. Kropki mają być „na powierzchni” światła, a nie obok. Literały `#000` i `rgba(0,0,0,…)` w maskach są dozwolone, bo maska bierze pod uwagę tylko alfę, a nie kolor.

**Ruch**, wyłącznie:
```css
@media (prefers-reduced-motion: no-preference) {
  .section-quality .quality-backdrop-motion { transform: translate3d(0, var(--scroll-parallax-y, 0px), 0); }
}
```

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Dekoracja jest statycznym zasobem graficznym bez danych, więc stany mapujemy na warunki renderowania.

| # | Stan | Warunek | Oczekiwane zachowanie |
|---|---|---|---|
| 1 | **Loading / Pending** | Pierwszy render, przed pierwszą klatką rAF i przed IO | Plamy i kropki są widoczne od razu w pozycji `--scroll-parallax-y: 0px`. Nie ma fade-in ani przeskoku (CLS = 0). Wejście przez kotwicę `#quality` lub odtworzony scroll: hook od razu ustawia offset bieżącej pozycji |
| 2 | **Empty / Fallback** | Brak `IntersectionObserver` lub `matchMedia`, wyłączony JS, `prefers-reduced-motion: reduce` (także po zmianie w trakcie sesji) | Pełna kompozycja statyczna, bez `transform`. Nie ma błędów w konsoli ani pustej dziury |
| 3 | **Error / Degradacja** | `forced-colors: active`; przeglądarka bez `mask-image` | Forced colors: `.quality-backdrop { display: none }`, a obramowania kart pozostają widoczne (istniejące reguły). Bez masek (bardzo stare silniki): treść nienaruszona, dekoracja może być ostrzej przycięta tylko przez `overflow: clip` sekcji. To akceptowalne |
| 4 | **Populated / Overflow** | Skrajne offsety ±96 px; bardzo długa sekcja (mobile, karty w jednej kolumnie); szerokie viewporty ≥ 1920 px | Krawędzie warstwy ruchu nigdy nie są widoczne (zapas 128 > 96). `height: min(100%, 1200px)` zapobiega rozciąganiu plam na całą długą sekcję. Nie ma poziomego scrolla (`overflow: clip`). Plamy w `%` skalują się z szerokością bez pikselowych szerokości |

Warianty motywu:
- **Dark**: plamy na `#000`, kropki brand i info wyraźnie widoczne w rdzeniu i wygasające ku krawędziom.
- **Light**: te same kształty, niższa intensywność (`0.65`). Kropki `#2f5bff` i `#0369a1` subtelne, bez efektu „brudnego” rastra na białym tle.
- **Monochrome / kompakt**: nie dotyczy. Forced colors ukrywa dekorację.

---

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

| Breakpoint | Wrapper | Plamy | Intensywność |
|---|---|---|---|
| ≥ 1024 px (dwie kolumny, 1440x900, 1280) | `height: min(100%, 1200px)` | A lewo 22%/32%, B prawo 76%/42%, C 50%/22% | `--quality-glare-opacity` bazowe |
| 768–1023 px (jedna kolumna, szeroki) | jw. | jw. (B leży wtedy nad kartą 01 po prawej) | bazowe |
| < 768 px (390x844, 375, 360) | `height: min(100%, 900px)` | ułożenie pionowe: A `at 30% 26%` (pod nagłówkiem), B `at 72% 48%` (nad kartą 01–02), C ukryte (pomiń warstwę) | dark `0.6`, light `0.45` **[TUNE]** |

Reguły **[MUST]**:
- W `@media (width < 768px)` nadpisujemy `background-image` warstwy ruchu (elipsy szersze w osi X: rdzeń ok. `50% 10%`, halo ok. `80% 18%`) oraz `--glare-mask` obu pseudo-elementów, dopasowując środki do nowych pozycji. Znika stary `::after { display: none }`, bo obie siatki zostają, tylko słabsze.
- Zero stałych szerokości w px. Geometria jest wyłącznie w `%`, a wysokość ograniczona przez `min()`.
- `overflow: clip` (nie `hidden`) na sekcji. `position: sticky` w `.quality-live` od 1024 px musi dalej działać, co trzeba zweryfikować przy scrollu.
- Na 360 px nie ma poziomego scrolla (`document.documentElement.scrollWidth === clientWidth`).
- Skalowalność wektorowa 16x16 nie dotyczy: to nie jest logo ani ikona, tylko gradienty CSS.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- `.quality-backdrop` ma `aria-hidden="true"` i brak `tabindex`. Nie dodaje przystanku Tab ani węzła w drzewie dostępności. **[MUST]**
- `pointer-events: none` na wrapperze i pseudo-elementach. Kliknięcia i zaznaczanie tekstu kart działają bez zmian. **[MUST]**
- Nie ma `role="img"`, `<title>` ani `alt`, bo dekoracja jest czysto ozdobna.
- **Kontrast**: karty mają nieprzezroczyste `--color-bg-card`, więc ich tekst ma niezmieniony kontrast. Dla H2 i leadu nad plamą A sprawdzamy ręcznie najjaśniejszy punkt rdzenia z kropkami:
  - zwykły tekst (`--color-fg-muted`) ≥ 4,5:1,
  - H2 ≥ 3:1 (duży tekst), w praktyce ≥ 7:1.
  
  Jeśli po podglądzie rdzeń A pod leadem obniża czytelność, przesuń A w dół (Y +4 p.p.) lub obniż `opacity` kropek. **Nie wolno** podbijać alfy tokenów.
- Kropki pod tekstem nie mogą tworzyć wzoru moiré ani „szumu” na literach. Dlatego raster ma 16 px, a kropki 1 px.
- Ruch: przesunięcie tylko przy `prefers-reduced-motion: no-preference`. Nie ma animacji autonomicznej (żadnych `@keyframes`), więc ruch wynika wyłącznie ze scrolla użytkownika.
- Escape, Enter i `:focus-visible` nie dotyczą dekoracji. Istniejące style focus elementów sekcji się nie zmieniają.

---

## 6. Kontrakt Micro-copy

Funkcja nie wprowadza, nie zmienia i nie usuwa żadnego tekstu interfejsu.

| Element | Copy (EN, bez zmian) |
|---|---|
| Eyebrow | `QUALITY GATE & LIVE CONTROL` |
| H2 `#quality-heading` | `Deterministic tests first. A second model next. You stay in control throughout.` |
| Lead | bez zmian |
| Dekoracja | brak tekstu, brak `aria-label`, brak `title`, brak `alt` |

Nazwy w kodzie: klasy `quality-backdrop`, `quality-backdrop-motion`, ref `backdropRef`, stała `QUALITY_GLARE_SCROLL_PARALLAX_PX`. Komentarz kalibracji w `src/lib/parallax.ts` (PL, w stylu istniejących):
`// - QUALITY_GLARE_SCROLL_PARALLAX_PX: pionowa paralaksa odblasków Quality Gate, zapas 128 px z inset: calc(-1 * var(--space-128)).`

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

### 7.1 Kierunek z promptu

Prompt jawnie wymaga trzech rzeczy:
- „miękkie, wielowarstwowe plamy światła” spójne z `TheShift` i `HowItWorks`,
- „siatka kropek na powierzchni odblasków”,
- „wyraźna, płynna paralaksa”.

Język wizualny to **atmosferyczne, przestrzenne światło za treścią**, a nie ozdobny pasek. Efekt ma przypominać rozproszoną poświatę ekranu, na której przebija drobny raster.

### 7.2 Reguły rzemiosła [MUST]

1. **Brak twardych krawędzi**: każda granica warstwy (góra, dół, boki) wygasa przez maskę lub `transparent 70%` gradientu. Test wzrokowy: na żadnym zrzucie nie widać linii prostej ani prostokąta.
2. **Kropki = światło**: kropki istnieją tylko tam, gdzie jest plama. Maski kropek są współśrodkowe z plamami i nieco węższe niż halo, żeby rdzeń był „zaludniony” rastrem, a halo było gładkie.
3. **Rytm 8 px**: raster 16 px, zapas 128 px, amplituda 96 px. Wszystkie wartości są wielokrotnościami 8.
4. **60-30-10**: tło `--color-bg` jako 60%, karty i powierzchnie jako 30%, a akcent (plamy i kropki łącznie) do ok. 10% percepcyjnego ciężaru. Plamy nie mogą być bardziej nasycone niż poświata `TheShift`. Poświata ma być wyczuwalna, nie krzykliwa.
5. **Dwa akcenty, jedna rodzina**: brand (lewo) i info (prawo) tworzą chłodny gradient przestrzenny, który podkreśla dwie kolumny. Nie używamy success, warning ani żadnego nowego koloru.
6. **Bez blur**: miękkość daje sam gradient. `filter: blur` jest zakazany, bo rozmywałby kropki i kosztowałby wydajność przy paralaksie.
7. **Paralaksa czytelna, ale spokojna**: ±96 px na całym przejściu sekcji przez viewport, liniowo z hooka, bez easing-u w CSS (`transition` zakazany, bo dublowałby wygładzanie rAF i dawał „gumowy” lag).

### 7.3 Checklista akceptacji wizualnej (dla `visual_ui_review`)

- [ ] 1440 i 1280, dark i light: odblaski pod nagłówkiem i za górą obu kolumn, brak paska, brak krawędzi, kropki widoczne na plamach.
- [ ] 768, 390, 375, 360: plamy słabsze, ułożone pionowo, brak poziomego scrolla, karty czytelne.
- [ ] Scroll przez całą sekcję: wyraźny, płynny ruch, krawędzie warstwy nigdy niewidoczne, sticky `quality-live` działa.
- [ ] Reduced motion: nieruchome. Forced colors: dekoracji brak, obramowania kart widoczne.
- [ ] Tab przez sekcję: brak dodatkowych przystanków. Drzewo a11y bez węzła dekoracji.
