# UI Spec — 262 HeroDotField: oryginalna modulacja koloru, ciemniejsze niziny, smooth touch

**Branch**: `262-herodotfield-przywrocenie-oryginalnej-mo` · **Rola**: Designer (`claude-opus-5-5`) · **Powiązane**: `spec.md`, `plan.md`, `tasks.md`
**Komponent**: `src/components/HeroDotField.tsx` (canvas, `aria-hidden="true"`, warstwa dekoracyjna tła hero) · **Tokeny**: `src/styles/tokens.css`

---

## 1. Kierunek wizualny (Design Intent)

Hero ma wrócić do **spokojnego, jednolitego pola kropek** sprzed #260: jeden kolor i jedna przezroczystość dla całej siatki. Fala ma być widoczna **ruchem i delikatnym „zanurzeniem” kropek w nizinach**, a nie rozjaśnianiem grzbietów. Kursor lub palec **lekko przyciąga** falę: reakcja jest wyraźnie opóźniona, miękka i bez napięcia.

| Aspekt | Przed #260 (oryginał) | Po #260 (dziś, odrzucone) | Docelowo (262) |
|---|---|---|---|
| Kolor kropek | jeden `--hero-dot-field-color` @ `--hero-dot-field-alpha` | interpolacja base→crest w 24 kubełkach (grzbiet jaśniejszy / w light szary `#71717a`) | **jak oryginał** — jeden kolor RGB, bez crest |
| Grzbiety (crest) | kolor bazowy | jaśniejsze / inny odcień | **identyczne z bazą** |
| Niziny (trough) | kolor bazowy | kolor bazowy (wizualnie „za jasne” tło) | **ciemniejsze** — tylko alpha, płynnie (smoothstep) |
| Reakcja na kursor/dotyk | — | szybka, „naprężona” (spring 90/120 ms, mocny pull/swell) | **miękka, subtelna** (spring 170/240 ms, słabszy pull/swell) |

> **Decyzja projektowa (bazowe alpha light)**: #260 podniósł też `--hero-dot-field-alpha` w light z `0.14` na `0.26`. To była osobna, zaakceptowana poprawka czytelności („ciemniejsze kropki w jasnym motywie”), a nie część modulacji koloru. Zostaje bez zmian. „Przywrócenie oryginału” dotyczy **algorytmu** (jeden kolor dla całej siatki), a nie tej wartości. Dzięki temu nie wraca problem zbyt jasnego tła, który zgłasza użytkownik.

---

## 2. Kontrakt tokenów (`src/styles/tokens.css`)

| Token | Dark (`:root`) | Light (`[data-theme="light"]`) | Status |
|---|---|---|---|
| `--hero-dot-field-color` | `#ffffff` | `#000` | bez zmian |
| `--hero-dot-field-alpha` | `0.2` | `0.26` | bez zmian |
| `--hero-dot-field-trough-alpha` | **`0.08`** | **`0.36`** | **NOWY** |
| `--hero-dot-field-crest-color` | — | — | **USUNIĘTY** |
| `--hero-dot-field-crest-alpha` | — | — | **USUNIĘTY** |
| `--hero-dot-field-radius`, `--hero-dot-field-gap`, `--hero-dots*` | — | — | bez zmian |

**Semantyka „ciemniej” zależy od motywu** (kolor RGB się nie zmienia, zmienia się tylko krycie):
- **Dark** (białe kropki na `#09090b`): ciemniej oznacza **niższe** alpha. `0.08 < 0.2`: kropka na dnie niziny daje ≈ `rgb(29,29,30)` zamiast ≈ `rgb(58,58,60)`, czyli zapada się w tło, ale nie znika całkowicie.
- **Light** (czarne kropki na `#ffffff`): ciemniej oznacza **wyższe** alpha. `0.36 > 0.26`: kropka na dnie ≈ `rgb(163,163,163)` zamiast ≈ `rgb(189,189,189)`, czyli niziny są wyraźniej „wgłębione”, a tło nie wygląda na wyblakłe.

**Fallback** (brak tokenu, wartość niepoprawna lub spoza zakresu): motyw rozpoznawany jest po luminancji `--hero-dot-field-color`:
- jasny kolor kropek (dark theme) → `troughAlpha = alpha × 0.4`,
- ciemny kolor kropek (light theme) → `troughAlpha = min(1, alpha × 1.4)`.
Wynik zawsze clamp `[0, 1]`.

Nazwa tokenu zgodna z istniejącą konwencją `--hero-dot-field-*`. Żadnych nowych kolorów spoza palety (Filar 1).

---

## 3. Mapowanie wysokości fali → wygląd kropki

`waveElevation` przechodzi na semantykę **neutralnie-centrowaną**: `elev ∈ [0,1]`, gdzie `0.5` to poziom spoczynku, `0` to dno niziny, a `1` szczyt grzbietu.

```
t   = bucket / 23                       (24 kubełki, HERO_DOT_ELEVATION_BUCKETS)
BAND = HERO_DOT_TROUGH_BAND_END = 0.3

t ≥ BAND  →  color = base, alpha = baseAlpha          (≈ 70% kubełków, cała strefa od zbocza po grzbiet)
t < BAND  →  u = smoothstep(0, BAND, t)
             color = base, alpha = troughAlpha + u · (baseAlpha − troughAlpha)
```

Wymagania wizualne:
- **Brak skoków**: smoothstep ma zerową pochodną na obu końcach pasma, więc nie ma widocznej „linii” na granicy `t = 0.3` ani przy dnie. Sąsiednie kubełki różnią się o ≤ ~0.025 alpha (niewidoczne jako stopień).
- **Udział przyciemnienia**: przy pełnej amplitudzie pasmo `elev < 0.3` obejmuje ok. 37% fazy fali, a mocno przyciemnione (`elev < 0.1`) ok. 15%. Efekt ma czytać się jako **cień w dolinach**, a nie ciemne pasy.
- **Grzbiety bez zmian**: 100% kropek z `elev ≥ 0.3` ma piksel-w-piksel ten sam `fillStyle` / `globalAlpha` co przed #260.
- **Pulsy** (INV-4): `fillStyle = base`, `globalAlpha = min(1, baseAlpha · (1 + PULSE_ALPHA_BOOST · env))`. Pulsy nie są modulowane przez niziny, więc „rozbłysk” pozostaje czytelny w każdym miejscu fali.

### Oczekiwana paleta (do inline snapshot, QA 1–2)
Wartości referencyjne. Implementacja zaokrągla wyłącznie w snapshocie (np. `toFixed(4)`).

| Kubełek `b` | `t` | Dark alpha | Light alpha |
|---|---|---|---|
| 0 | 0.000 | **0.0800** | **0.3600** |
| 1 | 0.043 | ≈ 0.0868 | ≈ 0.3543 |
| 2 | 0.087 | ≈ 0.1044 | ≈ 0.3397 |
| 3 | 0.130 | ≈ 0.1283 | ≈ 0.3197 |
| 4 | 0.174 | ≈ 0.1542 | ≈ 0.2981 |
| 5 | 0.217 | ≈ 0.1777 | ≈ 0.2786 |
| 6 | 0.261 | ≈ 0.1944 | ≈ 0.2647 |
| 7–23 | ≥ 0.304 | **0.2000** | **0.2600** |

Dark: monotonicznie rosnąco do bazy. Light: monotonicznie malejąco do bazy. `fillStyle` jest identyczny we wszystkich 24 kubełkach.

---

## 4. Stany komponentu (Filar 2 — adaptacja dla warstwy dekoracyjnej)

HeroDotField nie ma danych, formularzy ani CTA. Cztery stany interakcji mapują się na stany renderu:

| Stan | Zachowanie wizualne |
|---|---|
| **Loading / pre-mount** | Canvas jeszcze nie narysowany, więc widoczny jest statyczny fallback CSS `--hero-dots` (ta sama gęstość i krycie co baza). Zmiana palety nie może wprowadzić „mignięcia” jaśniejszych kropek przy pierwszej klatce. |
| **Empty / reduced motion / brak fali** | `prefers-reduced-motion: reduce`, `waveAmplitude ≤ 0` lub `ENABLE_WAVE = false` → wszystkie `elev = 0.5`, więc **100% kropek w kolorze bazowym**, zero przyciemnionych, brak reakcji na kursor (INV-3). Wygląd identyczny z oryginałem sprzed #260. |
| **Error / degradacja** | Brak kontekstu 2D lub niepoprawne tokeny → fallback alpha (sekcja 2) albo pozostaje tło CSS. Nigdy nie pojawia się czarny lub biały prostokąt ani wyjątek w UI. |
| **Populated / overflow** | Duże viewporty: limit `MAX_DOTS`, ≤ 24 batchowane ścieżki + ≤ 8 pulsów na klatkę, zero alokacji w rAF (INV-6). Resize i zmiana motywu przeliczają LUT bez przeskoku `elev` (zachowana semantyka w `transferDotFieldState`). |

---

## 5. Kontrakt „smooth touch” (desktop mouse + mobile touch)

### 5.1 Charakter ruchu
- Fala **podąża** za kursorem lub palcem z wyczuwalnym opóźnieniem (pilot, nie magnes). Brak overshootu (krytyczne tłumienie, `criticallyDampedStep` bez zmian).
- Deformacja pod kursorem jest **subtelna**: szersza, łagodniejsza soczewka, mniejsze przyciągnięcie i mniejsze lokalne wzmocnienie amplitudy.
- **Wejście** (najechanie / `touchstart`) narasta miękko w ~0.4 s, **wyjście** (`mouseleave` / `touchend`) wygasa w ~1.1 s. Nie ma „szarpnięcia” ani nagłego zatrzymania.
- Touch jest łagodniejszy niż mysz: palec zasłania obszar i porusza się skokowo, dlatego ma dłuższy czas wygładzania.

### 5.2 Parametry (zgodne z `plan.md`)

| Parametr | Było | Jest | Odbiór |
|---|---|---|---|
| `smoothTimeMouseMs` | 90 | **170** | wyraźne, płynne opóźnienie za kursorem |
| `smoothTimeTouchMs` | 120 | **240** | miękkie podążanie za palcem |
| `engageTauMs` | 220 | **420** | łagodne „wejście” efektu |
| `releaseTauMs` | 700 | **1100** | spokojny powrót po puszczeniu |
| `maxEngagement` | 0.85 | **0.70** | efekt nigdy nie dominuje nad tekstem hero |
| `steerGain` / `steerRefSpeedPxPerSec` / `steerTauMs` | 0.9 / 900 / 600 | **0.55 / 1200 / 950** | kierunek fali skręca leniwie, nie „szarpie” przy szybkich ruchach |
| `lensRadiusPx` | 140 | **180** | szersza, bardziej rozmyta strefa wpływu |
| `pullPx` | 6 | **3.5** | delikatne przyciągnięcie kropek |
| `amplitudeSwell` | 0.25 | **0.12** | lekkie, a nie „nadmuchane” uniesienie fali |
| `maxPhaseSlewRadPerSec` | 6 | **3** | faza dogania kursor spokojnie |
| `softeningPx` | 12 | **20** | brak ostrego szczytu deformacji w centrum soczewki |

### 5.3 Referencyjna odpowiedź skokowa (QA 5)
Krytycznie tłumiony follower, `ω = 2 / smoothTime`, udział pokonanej drogi `1 − (1 + ωt)·e^(−ωt)` przy skoku celu 200 px. Wartości analityczne; symulacja krokami 1/60 s może się różnić o ±0.02.

| t | mouse (było 90 ms) | **mouse 170 ms** | touch (było 120 ms) | **touch 240 ms** |
|---|---|---|---|---|
| 50 ms | 31% | **≈ 12%** (24 px) | 20% | **≈ 7%** (13 px) |
| 100 ms | 65% | **≈ 33%** (66 px) | 50% | **≈ 20%** (41 px) |
| 200 ms | 94% | **≈ 68%** (136 px) | 85% | **≈ 50%** (99 px) |
| 400 ms | ~100% | **≈ 95%** (190 px) | ~99% | **≈ 85%** (169 px) |

Kryteria akceptacji:
- pozycja focus jest monotoniczna i **nigdy nie przekracza celu** (overshoot = 0),
- `engagement(220 ms) < 0.5 · maxEngagement` (oczekiwane ≈ 0.41 · 0.70 ≈ 0.29),
- po `release` engagement < 5% max dopiero po ≥ 1 s.

### 5.4 Ergonomia dotyku (bez zmian, regresja)
- Listenery `touchstart`/`touchmove` pozostają `passive: true`: **zero blokady przewijania** strony na mobile.
- Obsługiwany jest wyłącznie pierwszy dotyk; multi-touch nie powoduje skoków.
- Brak `touch-action: none` na hero; pinch-zoom i scroll działają natywnie.

---

## 6. Dostępność, kontrast, czytelność (Filar 5)

- Canvas pozostaje `aria-hidden="true"`. Nie dodajemy fokusowalnych elementów ani treści dla czytników ekranu.
- Kropki są **tłem dekoracyjnym**. Najwyższe krycie (light, dno niziny `0.36`) leży pod scrimem hero (`--hero-scrim-start 0.9` → `--hero-scrim-mid 0.68`), więc kontrast tekstu nagłówka i CTA (WCAG AA) się nie zmienia. Weryfikacja na zrzutach: w obszarze tekstu kropki nie mogą konkurować z treścią.
- `prefers-reduced-motion: reduce`: brak fali i reakcji na kursor, brak przyciemnień (sekcja 4).
- Brak migotania: zmiana alpha kropki wynika wyłącznie z ruchu fali (okres wielosekundowy). Nie ma efektów stroboskopowych > 3 Hz.

---

## 7. Responsywność (Filar 4)

| Viewport | Oczekiwanie |
|---|---|
| **Desktop 1440×900** | Pełna siatka. Niziny widoczne jako miękkie, ukośne doliny cienia wzdłuż kierunku fali. Soczewka kursora (~180 px) obejmuje ok. 7×7 kropek przy `gap 24px`, co daje subtelne przyciągnięcie. |
| **Mobile 390×844** | Ta sama paleta i ten sam udział nizin, bez zagęszczania. Dotyk z opóźnieniem ~240 ms, brak skoku przy `touchstart`, scroll strony płynny. |
| DPR 1 / 2 / 3 | Wygląd kropek (radius `1.25`) i alpha identyczne, bo canvas jest skalowany przez DPR (bez zmian). |

---

## 8. Plan weryfikacji wizualnej

### Automatyczna (vitest, snapshot)
1. Inline snapshot 24 par `(fillStyle, globalAlpha)`, osobno dla dark i light (sekcja 3, tabela).
2. Asercja: żaden `fillStyle` w klatce nie jest interpolowanym `rgb(...)`, a `tokens.css` nie zawiera `--hero-dot-field-crest-`.
3. Neutralność: `waveAmplitude = 0` → wszystkie `waveElevation === 0.5`, jedna ścieżka w bazowym alpha.
4. Snapshot odpowiedzi skokowej followera (mouse + touch: 50/100/200/400 ms), brak overshootu, próg engagement (sekcja 5.3).
5. Pulsy: `fillStyle` bazowy, alpha wg INV-4 niezależnie od kubełka.

### Manualna (checklista QA, oba motywy)
- [ ] **Dark, 1440×900**: grzbiety wyglądają dokładnie jak w `git show 1664a52` (jednolite białe kropki @ 0.2). Doliny wyraźnie ciemniejsze, bez widocznych granic pasma.
- [ ] **Light, 1440×900**: grzbiety jednolicie czarne @ 0.26, **brak szarych `#71717a`**. Doliny ciemniejsze, tło nie wygląda na wyblakłe.
- [ ] **Mysz**: fala płynie za kursorem z wyraźnym opóźnieniem, bez drgań i bez „naciągnięcia”. Po zjechaniu kursora spokojny powrót w ~1 s.
- [ ] **Mobile (iOS Safari, Chrome Android) 390×844**: tap nie powoduje skoku, przeciąganie jest miękkie, scroll strony nie jest blokowany.
- [ ] **Przełączenie motywu w trakcie animacji**: paleta zmienia się w kolejnej klatce, bez mignięcia.
- [ ] **Reduced motion**: statyczne, jednolite pole kropek, zero przyciemnień.
- [ ] **Tekst hero**: kontrast nagłówka i CTA bez regresji w obu motywach.

---

## 9. Poza zakresem
- Zmiana publicznego API `HeroDotField({ areaRef })`, liczby kubełków, geometrii siatki, kierunku, długości i prędkości fali.
- Zmiana `--hero-dot-field-color`, `--hero-dot-field-alpha`, `--hero-dots*` oraz scrimów hero.
- Nowe biblioteki animacji lub UI.
