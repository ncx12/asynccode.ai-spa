# UI Spec: Adaptive Cost Engine — odblaski z ciemnymi kropkami w tle sekcji

**Branch**: 382-adaptive-cost-engine-odblaski-z-ciemnymi
**Typ zmiany**: czysto dekoracyjna warstwa tła (bez nowej treści, bez nowych interakcji)
**Wzorzec bazowy**: `.section-quality .quality-backdrop` / `.quality-backdrop-motion` w `src/styles/sections-flow.css`
**Pliki dotknięte**: `src/components/AdaptiveCostEngine.tsx`, `src/lib/parallax.ts`, `src/styles/tokens.css`,
`src/styles/sections-flow.css` (+ testy). `src/styles/cost-engine.css` i `TierControl` — **bez zmian**.

> Ten kontrakt doprecyzowuje `plan.md`. Tam, gdzie wartości różnią się od szkicu z planu (tokeny motywu),
> **wiążące są wartości z tego dokumentu** — szkic planu dawał w ciemnym motywie odblask zbyt słaby
> (~4% bieli), na którym ciemne kropki byłyby niewidoczne, a w jasnym motywie biały odblask na białym tle sekcji.

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

### 1.1 Wzorce do ponownego użycia (zero obcych stylów)
| Element | Źródło | Sposób użycia |
|---|---|---|
| Struktura wrapper + motion | `.section-quality .quality-backdrop` / `-motion` | 1:1 ta sama geometria: wrapper `absolute` z liniową maską pionową, wewnętrzny motion z `inset: calc(-1 * var(--space-128)) 0` |
| Siatka kropek | `.quality-backdrop-motion::before/::after` | `radial-gradient(circle, var(--cost-glare-dot) 0.8px, transparent 1.2px) 0 0 / 12px 12px` — identyczny rozmiar i krok jak w Quality Gate |
| Maska kropek per odblask | `--quality-dot-mask` | radialna elipsa w pozycji odblasku (`#000 10%, transparent 68%`) |
| Kontekst warstw sekcji | `.section-quality { position: relative; isolation: isolate; overflow: clip; }` | te same 3 deklaracje na `.section-cost-engine` |
| Parallax scroll | `useScrollParallax` + zmienna `--scroll-parallax-y` | nowa stała `COST_GLARE_SCROLL_PARALLAX_PX = 72` (subtelniej niż Quality 96) |
| Forced colors | istniejący blok `@media (forced-colors: active)` (ok. L602 w `sections-flow.css`) | dopisanie selektora `.section-cost-engine .cost-backdrop { display: none; }` |

### 1.2 Nowe tokeny motywu (`src/styles/tokens.css`)
Dodać w `:root` (ciemny, domyślny) oraz `:root[data-theme='light']`, w sąsiedztwie tokenów akcentów `*-soft`:

| Token | Ciemny (`:root`) | Jasny (`:root[data-theme='light']`) | Rola |
|---|---|---|---|
| `--cost-glare-tint` | `rgba(255, 255, 255, 0.16)` | `rgba(148, 163, 184, 0.22)` | jasna plama światła (w jasnym motywie: chłodna, jasnoszara aureola — biel na `#fff` byłaby niewidoczna) |
| `--cost-glare-dot` | `rgba(0, 0, 0, 0.85)` | `rgba(15, 23, 42, 0.55)` (odcień `--color-fg`) | ciemne kropki |
| `--cost-glare-opacity` | `0.7` | `0.5` | globalna intensywność warstwy |

Drugi odblask dostaje dodatkowo istniejący `--color-accent-brand-soft` (oszczędny akcent, reguła 60-30-10).
**Zakaz**: hexów/gradientów w `src/styles/cost-engine.css` (test „uses theme tokens”), nowych bibliotek, stylów inline w JSX.

### 1.3 Odstępy / typografia / promienie
Brak zmian. Jedyny token przestrzeni: `--space-128` (zapas parallaxu). Typografia, `--radius-lg`, cienie kart — nietknięte.

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### 2.1 Drzewo komponentu (po zmianie)
```
<section id="cost-control" ref={sectionRef}
         class="section-cost-engine section-pad section-fade">   ← className BEZ ZMIAN
  <div class="cost-backdrop" aria-hidden="true">                  ← NOWE, pierwsze dziecko
    <div class="cost-backdrop-motion" ref={backdropRef} />         ← pusty; ::before/::after = kropki
  </div>
  <div class="container">                                         ← bez zmian
    <header class="section-header"> eyebrow · h2 · lead </header>
    <div class="cost-plane"> TierControl(.cost-control-dots) · cost-results … </div>
  </div>
</section>
```

### 2.2 Warstwy (oś Z)
```
z:-1  .cost-backdrop  ── odblaski + ciemne kropki (pointer-events: none)
z:auto .container      ── nagłówek, suwak, karty (.cost-plane = nieprzezroczyste --color-bg-card)
```
Kropki tła są widoczne wyłącznie w wolnej przestrzeni sekcji (wokół nagłówka, po bokach i między krawędzią a `.cost-plane`).
Karta `.cost-plane` ma nieprzezroczyste tło, więc tło **nie przenika** pod `.cost-control-dots` — brak kolizji dwóch wzorów.

### 2.3 Geometria odblasków (`.cost-backdrop-motion`)
| Parametr | Desktop (≥ 768px) | Mobile (< 768px) |
|---|---|---|
| Odblask A (`--cost-glare-a`) | `18% 26%`, elipsa `52% 46%`, `--cost-glare-tint` | `30% 22%` |
| Odblask B (`--cost-glare-b`) | `80% 64%`, elipsa `50% 44%`, `--cost-glare-tint` + `--color-accent-brand-soft` | `70% 70%` |
| Zanik gradientu | `transparent 70%` | j.w. |
| `opacity` motion | `var(--cost-glare-opacity)` | `calc(var(--cost-glare-opacity) * 0.75)` |
| Opacity kropek (`::before/::after`) | `0.45` (Quality: 0.55 → subtelniej) | dziedziczy redukcję rodzica |
| Maska pionowa wrappera | `linear-gradient(to bottom, transparent 0, #000 14%, #000 80%, transparent 100%)` | j.w. |

Odblask A celowo leży w lewej górnej strefie (obok nagłówka, nie bezpośrednio pod jego środkiem), B — w prawej dolnej, częściowo za kartą, wychodząc na prawy margines.

### 2.4 CTA
Zmiana nie wprowadza żadnych akcji. Istniejąca hierarchia (suwak `.cost-range` jako główny element sterujący) pozostaje nienaruszona; warstwa nie może przyciągać uwagi silniej niż suwak — stąd niska intensywność i brak reakcji na tier/pointer.

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Warstwa jest statyczną grafiką dekoracyjną — 4 stany mapujemy na stany renderowania/środowiska:

| Stan | Zachowanie wymagane |
|---|---|
| **1. Loading / Pending** | Warstwa jest czystym CSS — renderuje się razem z sekcją, bez skeletonu. Przed pierwszym pomiarem parallaxu `--scroll-parallax-y` = `0px` (fallback w `var()`), więc brak „skoku” przy montowaniu. Animacja wejścia `.section-fade` obejmuje warstwę razem z sekcją. |
| **2. Empty** | Brak środowiska: bez `IntersectionObserver`/`matchMedia` (jsdom) hook jest no-opem — brak atrybutu `style` na `.cost-backdrop-motion`, warstwa statyczna. Przy `forced-colors: active` warstwa `display: none` (czyste tło systemowe). |
| **3. Error / Fallback** | Przeglądarka bez `mask-image`: kropki wypełniają cały motion z opacity 0.45 × `--cost-glare-opacity` — nadal subtelne i za treścią (akceptowalna degradacja). Brak wsparcia dla `width < 768px` (stara składnia media) → wersja desktopowa, bez wpływu na układ. Przy `prefers-reduced-motion: reduce` — brak `transform`, warstwa statyczna. |
| **4. Populated / Overflow** | Motion jest większy od sekcji (`inset: -128px 0`) — sekcja ma `overflow: clip`, więc **zero poziomego/pionowego scrolla** i brak wycieku na sąsiednie sekcje. Długie treści w kartach nie wpływają na warstwę (absolutna, `inset: 0` sekcji). |

**Motyw jasny / ciemny**: oba obsługiwane tokenami (sekcja 1.2); przełączenie ThemeToggle zmienia wygląd natychmiast, bez przejść animowanych.

---

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

- **Desktop 1440x900**: dwa odblaski widoczne po bokach kontenera; kropki wyraźne w strefie odblasku, wygasające do zera ku górnej/dolnej krawędzi sekcji i na zewnątrz elipsy.
- **Mobile 390x844**: odblaski przesunięte ku środkowi (pozycje z tabeli 2.3), intensywność × 0.75. Kropki pozostają w siatce 12 px (nie skalować — zachowanie rytmu z Quality Gate). Brak poziomego scrolla (`overflow: clip`), suwak `.cost-range` w pełni działa dotykiem (`pointer-events: none` na warstwie).
- Zakaz sztywnych szerokości w px dla warstwy; jedyne wymiary to `%` (pozycje/elipsy) i `--space-128` (zapas parallaxu).
- Amplituda parallaxu 72 px < zapas 128 px → krawędź motion nigdy nie wjeżdża w widoczny obszar sekcji.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- Wrapper `aria-hidden="true"`, warstwa pusta, bez elementów fokusowalnych — niewidoczna dla czytników i nawigacji Tab. Kolejność fokusu w sekcji bez zmian.
- **Kontrast tekstu (niezmiennik)**:
  - Ciemny: maksymalne rozjaśnienie tła pod odblaskiem ≈ 0.16 × 0.7 ≈ 11% bieli (~`#1c1c1c`); `--color-fg` `#fff` i `--color-fg-muted` `#e4e4e7` zachowują kontrast > 12:1.
  - Jasny: tło pod odblaskiem ≈ `#f1f3f6`; `--color-fg-muted` `#334155` zachowuje > 9:1.
  - Kropki o średnicy ~1.6 px z efektywną opacity ≤ 0.27 (ciemny) / ≤ 0.12 (jasny) nie tworzą szumu pod glifami.
- **Kontrast kropek względem odblasku (ciemny motyw)**: kropki `rgba(0,0,0,0.85)` są widoczne jako ciemne „perforacje” w rozjaśnionej plamie — poza plamą (czarne tło) naturalnie znikają, co realizuje wymaganie „kropki widoczne głównie w obszarze odblasku”.
- `prefers-reduced-motion: reduce` → statycznie. `forced-colors: active` → warstwa ukryta.
- Fokus `:focus-visible` suwaka i kart — bez zmian (warstwa jest pod `.container`, nie przykrywa obrysów fokusu).

---

## 6. Kontrakt Micro-copy

Zmiana **nie dodaje żadnego tekstu** widocznego ani dostępnego (brak `aria-label`, `title`, `alt` — warstwa jest dekoracyjna i ukryta `aria-hidden`).
Istniejący copy sekcji pozostaje dosłownie bez zmian, m.in.:
- eyebrow: `ADAPTIVE COST ENGINE`
- nagłówek: „One complexity slider sizes the process, the models, and the spend.”

---

## 7. Kierunek Estetyczny oraz Guidelines Graficzne

- **Kierunek**: zgodnie z promptem — spójność z Quality Gate, ale „negatyw” wzoru: zamiast akcentowych kropek świecących na ciemnym tle, **ciemne kropki widoczne w jasnej plamie światła** (efekt perforowanej, podświetlonej powierzchni). Styl prosty i nowoczesny: bez ostrych krawędzi, bez krzykliwych gradientów, wyłącznie miękkie radialne zaniki.
- **Hierarchia subtelności** (od najmocniejszej): kropki `.cost-control-dots` w karcie (reagują na tier/pointer) → kropki Quality Gate (0.55, akcentowe) → **kropki tła #cost-control (0.45, neutralne, statyczne poza parallaxem)**.
- **Siatka 4/8 px**: krok kropek 12 px (wielokrotność 4), zapas parallaxu 128 px, amplituda 72 px (wielokrotność 8).
- **Kolor 60-30-10**: tło sekcji (60) → neutralne jasne plamy `--cost-glare-tint` (30) → śladowy `--color-accent-brand-soft` tylko w odblasku B (10). Żadnych nowych barw spoza tokenów.
- **Głębia**: wyłącznie gradacją jasności (odblask), bez obrysów i cieni.
- **Ruch**: tylko pionowy `translate3d(0, var(--scroll-parallax-y, 0px), 0)` w `@media (prefers-reduced-motion: no-preference)`; brak animacji pulsowania/obrotu.

### Checklist dla Developera (akceptacja wizualna)
- [ ] `section.firstElementChild` = `.cost-backdrop[aria-hidden="true"]` z pustym `.cost-backdrop-motion`; `className` sekcji niezmieniony.
- [ ] Reguły w `sections-flow.css` bezpośrednio po bloku `.section-quality .quality-backdrop*`; `cost-engine.css` nietknięty.
- [ ] Tokeny z tabeli 1.2 w `tokens.css` dla obu motywów.
- [ ] `z-index: -1`, `pointer-events: none` na wrapperze; `isolation: isolate; overflow: clip` na sekcji.
- [ ] `transform` wyłącznie w `prefers-reduced-motion: no-preference`; `display: none` w `forced-colors: active`; wariant `< 768px`.
- [ ] Ciemny motyw: kropki widoczne w plamach; jasny motyw: plamy jako chłodna aureola z ciemnymi kropkami; oba subtelniejsze niż kropki w karcie suwaka.
