# UI Spec #323: Pricing — widoczny odblask tła sekcji (poprawka po FR #322)

Kontrakt wizualny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Ten dokument **zastępuje
wyłącznie** geometrię, stopnie gradientu i wartości `--pricing-ambient-strength` z
`specs/322-pricing-swietlny-odblask-w-tle-sekcji-wy/ui-spec.md`. Pozostałe reguły #322 obowiązują
dalej: warstwy, wygaszanie na hover, dotyk, reduced-motion i forced-colors. Odblask kart z #313
pozostaje bez zmian. Wartości w tym dokumencie są zgodne z `plan.md`. Jedyne doprecyzowania są
wypisane w §9.

## 1. Kierunek i diagnoza

- **Dlaczego #322 nie działa.** Środek elipsy (`at 50% 600px`) leży za siatką kart. Karty mają
  nieprzezroczyste tło `--color-bg-card`, więc zasłaniają najjaśniejszą część gradientu. Zostaje
  tylko ogon w szczelinach 24px. Do tego efektywna alfa szczytu wynosi zaledwie ≈ 0.10 (dark) i
  ≈ 0.07 (light), co na `--color-bg-soft` jest poniżej progu percepcji.
- **Nowy układ światła.** Źródło przechodzi nad siatkę i leży za nagłówkiem sekcji oraz
  przełącznikiem BYOK/Managed AI. To jedyny duży obszar sekcji niezasłonięty kartami. Elipsa jest
  szersza niż kontener, więc światło „spływa” w dół po bokach siatki i w jej szczeliny. Przy
  górnej krawędzi kart wciąż jest wyraźnie widoczne.
- **Charakter: wyraźny ambient, nie neon.** Użytkownik bez szukania widzi, że sekcja jest
  podświetlona na kolor akcentu. Plama nie ma krawędzi, pierścienia ani widocznego środka-kropki.
  Tekst nadal czyta się jak na neutralnym tle (§5).
- **Jedno źródło światła, które się przenosi** (bez zmian względem #322). Po najechaniu na plan
  tło gaśnie, a światło „ląduje” na karcie (`usePricingGlow`).
- **Zakazy** (dziedziczone z #322 i nadal obowiązujące): nowe hexy i tokeny w `tokens.css`, nowy
  JS, stan lub atrybut `style`, zmiany w `Pricing.tsx`, `usePricingGlow` i `.pricing-card::before`,
  `overflow: hidden` na sekcji, `filter`/`backdrop-filter`, `mix-blend-mode`, animowanie czegoś
  innego niż `opacity`, dodatkowe pseudo-elementy lub warstwy.

## 2. Mapa sekcji a położenie źródła

Wartości przybliżone, liczone od górnej krawędzi `section#pricing`:

| Strefa | Desktop 1440×900 | Mobile 390×844 | Zasłonięta? |
| :--- | :--- | :--- | :--- |
| padding-top (`.section-pad`) | 0–96px | 0–64px | nie |
| eyebrow + H2 + lead (`.pricing-header`) | ~96–300px | ~64–360px | nie (tekst) |
| przełącznik + hint (`.pricing-ai-controls`) | ~330–380px | ~390–480px | przełącznik ma własne tło `--color-bg` |
| siatka kart (`.pricing-grid`) | od ~410px | od ~510px | **tak**, poza `gap` i bokami |

**Kotwica `at 50% 200px`** leży w strefie nagłówka na obu breakpointach. Na mobile wypada w
okolicy H2, a na desktopie między H2 a leadem. W żadnym viewporcie nie trafia za kartę.

## 3. Kontrakt CSS (`src/styles/sections.css`, blok „Section 8: Pricing”)

### 3.1 Tokeny lokalne

| Token | Dark (`.section-pricing`) | Light (`:root[data-theme='light'] .section-pricing`) |
| :--- | :--- | :--- |
| `--pricing-ambient-strength` | `0.55` → **`0.9`** | `0.4` → **`0.5`** |

### 3.2 `.section-pricing::before` — zmieniane wyłącznie `background-image`

```css
/* Źródło nad siatką (strefa nagłówka), elipsa szersza niż kontener → światło
   spływa po bokach i w szczeliny kart. Light: 28% × 0.5 = 0.14 ≤ budżet AA 0.15. */
background-image: radial-gradient(
  ellipse min(1100px, 130%) 720px at 50% 200px,
  color-mix(in srgb, var(--color-accent-brand) 28%, transparent) 0%,
  var(--color-accent-brand-soft) 50%,
  transparent 100%
);
```

| Parametr | #322 | #323 | Efekt |
| :--- | :--- | :--- | :--- |
| promień poziomy | `min(720px, 70%)` | `min(1100px, 130%)` | desktop: krawędzie kontenera (±640px) na ~58% promienia → boki siatki jasne. Mobile: 130% × 390 ≈ 507px → cała szerokość w jasnym rdzeniu |
| promień pionowy | `480px` | `720px` | wygaszenie do zera na ~920px. Pokrywa górną połowę kart i ich szczeliny, a nie sięga tabeli porównania |
| kotwica Y | `600px` | `200px` | szczyt poza kartami |
| stop 0% | accent 18% | accent **28%** | wyraźny rdzeń |
| stop środkowy | soft @45% | soft @**50%** | dłuższe, miękkie plateau bez „kropki” w środku |

Bez zmian: `content`, `position: absolute`, `inset: 0`, `z-index: -1`, `pointer-events: none`,
`background-repeat: no-repeat`, `opacity: var(--pricing-ambient-strength)` oraz `position:
relative; isolation: isolate` na hoście.

### 3.3 Efektywna alfa akcentu w szczycie

| Motyw | Wzór | Szczyt | Na stopie 50% (soft) |
| :--- | :--- | :--- | :--- |
| Dark | 0.28 × 0.9 | **≈ 0.25** | 0.14 × 0.9 ≈ 0.13 |
| Light | 0.28 × 0.5 | **≈ 0.14** | 0.10 × 0.5 = 0.05 |

Light jest celowo słabszy. Niebieski `#2f5bff` na `#f8fafc` jest percepcyjnie mocniejszy niż
`#8ea2ff` na `#09090b`, a budżet AA w light jest ciasny (§5).

## 4. Stany i interakcja (bez zmian logiki z #322, tylko weryfikacja)

| Stan | Kontekst | Zachowanie tła |
| :--- | :--- | :--- |
| Spoczynek | wszystkie | `opacity = --pricing-ambient-strength`, poświata widoczna (§6) |
| Wejście na dowolną kartę | `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` | `opacity: 0`, `240ms ease-out 0s`. Karta zapala własny odblask |
| Przejazd karta → szczelina → karta | j.w. | brak mignięcia: powrót startuje z opóźnieniem `120ms`, a szczelina 24px pokonywana jest szybciej |
| Zjazd z siatki | j.w. | powrót `400ms ease-out 120ms`, bez skoku. Animowana jest tylko `opacity` |
| Dotyk / coarse pointer | — | tło statyczne, bez `transition` |
| `prefers-reduced-motion: reduce` | — | tło statyczne, bez `transition`/`animation` |
| `forced-colors: active` | — | `display: none` |
| Przełączanie BYOK ↔ Managed AI | — | tło bez zmian (nie zależy od `data-ai-mode`) |
| Zmiana motywu dark ↔ light | — | natychmiastowa podmiana tokenu, bez animacji |

Stany Loading, Empty i Error nie dotyczą tej zmiany. To czysto dekoracyjna warstwa CSS bez danych
i bez asynchroniczności. Overflow: pseudo-element ma `inset: 0`, więc gradient maluje się tylko w obrysie
sekcji (część elipsy poza boxem nie jest renderowana). Nie zmienia wymiarów sekcji i nie powoduje
poziomego scrolla.

## 5. Kontrast (WCAG AA, wyliczone na kompozycie w szczycie)

Tło sekcji: dark `#09090b`, light `#f8fafc`. Nakładka akcentu z alfą ze §3.3.

| Tekst w strefie poświaty | Token | Dark @0.25 | Light @0.14 | Próg |
| :--- | :--- | :--- | :--- | :--- |
| H2, `strong` w leadzie | `--color-fg` | 12.5:1 | 14.0:1 | 3:1 (large) / 4.5:1 |
| lead | `--color-fg-muted` | 10.3:1 | 8.2:1 | 4.5:1 |
| eyebrow (12px mono), `.pricing-ai-hint` | `--color-fg-subtle` (α 0.78) | 6.9:1 | **4.65:1** | 4.5:1 |

- **Budżet light (twardy):** `alfa stopu 0% × light strength ≤ 0.15` (wtedy 4.61:1). Przy 0.16
  kontrast spada do 4.57:1, a przy 0.20 do 4.39:1 (FAIL). Developer **nie może** podnieść
  light powyżej `0.5` przy stopie 28%.
- **Dark ma zapas** (0.30 → 6.28:1). Minimum widoczności to szczyt ≥ 0.20.
- Przełącznik BYOK/Managed AI ma nieprzezroczyste tło `--color-bg`, a karty `--color-bg-card`.
  Poświata nie wpływa na kontrast ich treści.
- Focus ring przełącznika (`outline 2px --color-accent`) leży na zewnątrz pigułki. W dark jest
  biały na niebieskawym tle, w light granatowy na jasnoniebieskim, więc pozostaje widoczny.

## 6. Kryteria wizualne (do `visual_ui_review`)

1. **Dark 1440×900, spoczynek:** za nagłówkiem wyraźna, miękka, niebieskawa łuna. Jest widoczna
   po lewej i prawej stronie siatki oraz w szczelinach między kartami na górnej połowie ich
   wysokości. Brak twardej krawędzi i brak widocznego „pierścienia” na stopie 50%.
2. **Light 1440×900:** łuna subtelniejsza, ale jednoznacznie rozpoznawalna jako kolor (nie szum).
   Eyebrow i hint czytelne.
3. **Mobile 390×844 (dark i light):** łuna za H2/leadem, pełna szerokość ekranu, bez ucięcia przy
   krawędziach viewportu. Pierwsza karta nie jest „wycięta” z poświaty prostokątem.
4. **Tabela porównania / pasek AI poniżej siatki:** brak podświetlenia (gradient wygasa do ~920px).
5. **Hover:** tło gaśnie płynnie. Na karcie pojawia się odblask za kursorem. Nigdy nie widać dwóch
   równie mocnych świateł jednocześnie.
6. **Brak regresji layoutu:** brak poziomego scrolla, przesunięć treści i zmiany wysokości sekcji.

**Blokery P0/P1 dla tego FR:** poświata niewidoczna w którymkolwiek motywie lub breakpoincie,
szczyt zasłonięty kartą, kontrast `--color-fg-subtle` < 4.5:1, mignięcie przy przejeździe między
kartami, skok przy powrocie, animacja na dotyku lub przy reduced-motion, poświata widoczna w
forced-colors. Delikatny banding gradientu w dark jest P2 (§8).

## 7. Testy (kontrakt dla `tests/pricing-glow.test.tsx`)

- Wartości tokenu: dark `0.9`, light `0.5` (zastępują `0.55` / `0.4`).
- Kotwica: `at 50% (\d+)px` z wartością `< 400`. Regresja do `600px` ma failować.
- Zasięg: `ellipse min\((\d+)px, (\d+)%\) (\d+)px` z px ≥ 1000 i % ≥ 100.
- Budżet: alfa stopu 0% z `var(--color-accent-brand) (\d+)%` → `alfa/100 × light ≤ 0.15` oraz
  `alfa/100 × dark ≥ 0.2`.
- Asercje #322 dotyczące hover, asymetrii czasów, forced-colors i braku `overflow` pozostają.
  `landing-page-ui` (allowlista gradientów `.section-pricing*`) i `sales-sections` mają przejść bez
  edycji.

## 8. Uwagi P2 (nie blokują)

- Przy 8-bitowym renderowaniu dużego, niskokontrastowego gradientu w dark może pojawić się
  lekki banding. Nie dodawać ziarna ani `filter`. Ewentualna korekta to wyłącznie przesunięcie
  stopu środkowego w zakresie 45–55%.
- W dark szczyt ambientu (≈ 0.25) jest mocniejszy niż hover zwykłej karty (0.28 × 0.55 × 0.9 ≈
  0.14) i równy wyróżnionej karcie. Jest to akceptowalne, bo ambient gaśnie w chwili wejścia na
  kartę, więc oba światła nie konkurują.

## 9. Doprecyzowania względem `plan.md`

- §5: budżet AA w light jest twardym limitem `≤ 0.15`. Dotyczy to również przyszłych korekt
  „na oko”.
- §6 pkt 4: gradient nie może podświetlać tabeli porównania. Jeżeli implementacja zwiększy
  promień pionowy ponad `720px`, wymagana jest ponowna akceptacja.
