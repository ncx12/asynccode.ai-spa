# Kontrakt UI/UX: Telemetry — wyraźniejsze, stopniowe zapalanie i gaśnięcie małych grup kropek

> **Charakter zadania:** zmiana wyłącznie dekoracyjna. Strojenie warstwy tła z FR #73 (`canvas.telemetry-dot-field` w `#telemetry`). Zmienia się **tylko** to, jak animowane grupki kropek zapalają się i gasną: kolejność, jasność, rozmiar, liczba, rozmieszczenie i rytm.
> **Bez zmian:** DOM, CSS (`src/styles/telemetry-dots.css`), maska gradientowa, siatka, klatka statyczna, bramkowanie (reduced motion / viewport / ukryta karta), treść sekcji, hero i pozostałe sekcje.
> Jedyny plik produkcyjny: `src/lib/telemetryDotSparkles.ts`. Publiczne API (`createSparkleField`, `resizeSparkleField`, `stepSparkles`, `drawSparkleField`) zostaje bez zmian, więc `src/components/telemetry/TelemetryDotField.tsx` też się nie zmienia.

Tryb weryfikacji parametrów: `STRUCTURAL_CODE_INSPECTION` (w worktree brak `node_modules` i podglądu). Wartości poniżej wynikają z rampy `dotColor`, tokenów tła obu motywów i geometrii `createGrid`. Ostateczne dostrojenie odbywa się w `visual_ui_review` na zrzutach. Zmieniamy wtedy **tylko** wartości w `SPARKLE_TUNING`, bez ruszania logiki.

---

## 1. Design System: źródła prawdy (bez nowych tokenów)

| Element | Źródło | Zasada |
|---|---|---|
| Pozycje kropek | `createGrid` (`src/lib/loginDotSimulation.ts`) | Bez zmian. Ta sama siatka co hero/login. |
| Kolor kropki | `dotColor(highlight, alpha)`: szary `rgb(138,144,160)` → **`#5b7bff` (`--brand-accent`) przy `highlight = 0.5`** → `rgb(157,176,255)` przy 1.0 | Rozbłysk dochodzi **dokładnie do `highlight = 0.5`, czyli `#5b7bff`**. Zakaz nowych kolorów, gradientów, `shadowBlur` i `globalCompositeOperation`. |
| Kropka bazowa | promień `1.3`, `dotColor(0, 0.25)` | **Musi być identyczna jak dziś** (test klatki statycznej). |
| Tło sekcji | `--color-bg-soft`: dark `#09090b`, light `#f8fafc` | Bez zmian. Canvas nie zależy od motywu. Jedna paleta działa w obu (uzasadnienie w §4). |
| Maska krawędzi | `--telemetry-dots-fade: clamp(96px, 18%, 240px)` w `telemetry-dots.css` | Bez zmian w CSS. Biblioteka **odwzorowuje** tę formułę w JS przy wyborze originów (§3.4) i musi mieć komentarz „sync z telemetry-dots.css”. |

Zakazy: nie zmieniamy plików CSS, nie dodajemy wariantu `[data-theme='light']`, nie odczytujemy `getComputedStyle` w pętli i nie dodajemy styli inline.

---

## 2. Model wizualny: „fala od środka”, kropka po kropce

Grupka to origin i jego najbliżsi sąsiedzi. Przy promieniu `1.5 × spacing` daje to maksymalnie 9 kropek: origin, 4 sąsiadów ortogonalnych i 4 przekątnych.

```text
  · · · · ·        rank (kolejność zapłonu):  ·  ·  ·  ·  ·
  · o o o ·                                   ·  6  2  7  ·
  · o O o ·        O = origin                 ·  3  0  1  ·
  · o o o ·                                   ·  8  4  5  ·
  · · · · ·        (ortogonalne przed przekątnymi; remisy w losowej kolejności)
```

### 2.1 Kolejność (kontrakt)
1. `findMembers` zwraca członków **posortowanych rosnąco po odległości** od origin. Remisy w tej samej odległości są **tasowane losowo** (`rnd`), żeby fala nie biegła zawsze zgodnie z ruchem wskazówek zegara.
2. Rozmiar grupki: losowo `minMembers..maxMembers`, czyli `4..9`, z prefiksu posortowanej listy. Przy krawędzi siatki może wyjść mniej, ale nie mniej niż 3, jeśli siatka na to pozwala.
3. **Opóźnienie liczone od pozycji w kolejce (rank), nie od odległości:**
   `delay[k] = k × stepDelay + rnd() × delayJitter` (`k` = 0 dla origin).
   *Dlaczego rank:* przy opóźnieniu od odległości 4 sąsiedzi ortogonalni (i osobno 4 przekątni) mają identyczny dystans i zapalają się razem. Grupka nadal wygląda wtedy jak synchroniczny „błysk krzyża”, co narusza kryterium akceptacji. Opóźnienie od ranku jest nadal monotoniczne względem odległości (FR-002 spełnione), a kolejne kropki zapalają się pojedynczo.
4. **Gaśnięcie w tej samej kolejności co zapłon (FIFO).** Każda kropka ma taką samą obwiednię przesuniętą o swój `delay`. Origin gaśnie pierwszy, ostatnia zapalona kropka gaśnie ostatnia. Efekt: „fala” przechodzi przez grupkę i z niej schodzi.

### 2.2 Obwiednia jednej kropki (`t = age − delay[k]`)

```text
 h
 1 ┤        ┌──hold──┐
   │      ╱           ╲
   │    ╱               ╲            smoothstep w górę (rise), plateau (hold),
   │  ╱                   ╲          smoothstep w dół (fall, dłuższe niż rise)
 0 ┼─┴─rise─┴──────┴──fall──┴──────▶ t
```

- `t < 0` lub `t > rise + hold + fall` → `env = 0`
- wznoszenie: `env = smoothstep(t / rise)`
- plateau: `env = 1`
- opadanie: `env = 1 − smoothstep((t − rise − hold) / fall)`
- `smoothstep(x) = x²(3 − 2x)` dla `x ∈ [0,1]`
- Waga kropki: `h = env × peak[k]`, gdzie `peak[k] = 1 − (1 − edgeFloor) × (dist[k] / (memberRadiusFactor × spacing))`. Origin ma 1.0, najdalsza przekątna ok. `edgeFloor`. **Kropki brzegowe świecą wyraźnie, a nie „prawie wcale”.**
- Nakładające się grupki: na kropce bierzemy `max(h)`, nie sumę.
- Fall jest dłuższy niż rise: szybkie, miękkie „zapalenie” i spokojne wygasanie. Odbiór ma być „oddychający”, a nie „migający”.

### 2.3 Rysowanie (mapowanie `h → wygląd`)

```text
radius    = 1.3  + (peakRadius − 1.3)  × h
alpha     = 0.25 + (peakAlpha  − 0.25) × h
fillStyle = dotColor(peakHighlight × h, alpha)
```
`h = 0` daje dokładnie `1.3` i `dotColor(0, 0.25)`, czyli klatkę identyczną jak dziś.

---

## 3. Parametry: `export const SPARKLE_TUNING` (jedno źródło prawdy, `as const` / `Readonly`)

### 3.1 Wygląd szczytu

| Klucz | Wartość | Limit twardy | Uzasadnienie |
|---|---|---|---|
| `peakAlpha` | **0.75** | ≤ 0.85 | 3× alpha bazy (0.25). Wyraźne w obu motywach i wciąż półprzezroczyste, więc nie „ostrzy się” jak element UI. |
| `peakRadius` | **2.2** px | ≤ 2.4 | Ok. 2.9× powierzchni bazy (średnica 4.4 px). „Lekko większy”: mniejszy niż kropki statusu/ikon w kartach, więc nie udaje kontrolki. |
| `peakHighlight` | **0.5** | ≤ 0.6 | Daje dokładnie `#5b7bff` (`--brand-accent`). Wyższe wartości rozjaśniają w stronę `rgb(157,176,255)`, co w light mode traci kontrast z `#f8fafc`. |
| `edgeFloor` | **0.6** | 0.5–0.8 | Najdalsze kropki grupki mają przy szczycie alpha ok. 0.55 i promień ok. 1.84, czyli wyraźnie ponad bazą. |

### 3.2 Czas i rytm

| Klucz | Wartość | Uzasadnienie |
|---|---|---|
| `stepDelay` | **0.12** s / rank | 9 kropek rozłożonych na ok. 1 s. Opóźnienie mieści się w rise, więc fala jest płynna, a nie „tykająca”. |
| `delayJitter` | **0.05** s | Lekko organiczne, nierówne tempo. |
| `rise` | **0.7** s | Miękkie zapalenie, bez efektu stroboskopu. |
| `hold` | **0.45** s | Wystarczy, żeby oko zarejestrowało grupkę „bez wpatrywania się”. |
| `fall` | **1.4** s | Spokojne gaśnięcie, ok. 2× rise. |
| `restMin` / `restMax` | **1.2** / **4.0** s | Losowa cisza po cyklu przed respawnem. Rozbija rytm, żeby grupki nie pulsowały w takt. |

Cykl grupki: `duration = maxDelay + rise + hold + fall` ≈ **3.0–3.6 s**, potem `rest` 1.2–4.0 s. Przy jednym miejscu jest to < 0.3 Hz, czyli daleko od progu 3 błysków/s (WCAG 2.3.1).

### 3.3 Liczba i rozkład grupek

| Klucz | Wartość | Uzasadnienie |
|---|---|---|
| `areaPerGroup` | **120 000** px² | Ok. 1 grupka na pole 350 × 350 px. |
| `minGroups` | **3** | Mobile/mała sekcja (gdy `dots.length > 0`; przy braku kropek 0). |
| `maxGroups` | **28** | Limit kosztu: 28 × 9 wag na klatkę to pomijalny koszt. |
| `minMembers` / `maxMembers` | **4** / **9** | Mieści się w „ok. 3–9”. Grupka 3-kropkowa jest zbyt drobna, by wyglądała na „grupkę”. |
| `memberRadiusFactor` | **1.5** | Bez zmian (test członkostwa ≤ 1.5 × spacing). |
| `minOriginGap` | **6** × spacing | Aktywne grupki nie zlewają się w plamę i są rozłożone równomiernie. |
| `originAttempts` | **12** | Liczba prób wyboru originu z odrzuceniem. Po wyczerpaniu prób bierzemy ostatniego kandydata (bez pętli nieskończonej). |

`groupCount = clamp(round(width × height / areaPerGroup), minGroups, maxGroups)`, ograniczone też przez `dots.length`.

**Dlaczego więcej niż 6–14 ze `spec.md`:** sekcja `#telemetry` jest wysoka (na desktopie około 2.5–3k px, na mobile około 4–5k px), a duża jej część jest przykryta nieprzezroczystym screenshotem, kartami i panelem Analyst. Przy 14 grupkach na desktopie w viewporcie 1440×900 byłaby średnio ok. 1 widoczna świecąca grupka, co odtwarza obecny problem „praktycznie niewidoczne”. Przy 120k px²/grupkę wychodzi ok. 8 originów na viewport desktopu, przy udziale cyklu ok. 50% i ok. 50% wolnego tła daje to **2–3 widoczne rozbłyski naraz**. Na mobile (390×844) wychodzi **1–2**. To zgodne ze scenariuszami QA 1 i 3.

### 3.4 Pas bezpieczny originów (odwzorowanie maski CSS)

Ułamki `0.16 / 0.84` z `plan.md` są **błędne dla wysokiej sekcji**: przy h = 2800 px wycięłyby 448 px, a maska wygasza tylko 240 px. Kontrakt:

```text
fadePx  = clamp(fadeMinPx=96, fadeRatio=0.18 × height, fadeMaxPx=240)   // sync z --telemetry-dots-fade
originY ∈ [fadePx + spacing, height − fadePx − spacing]
originX ∈ [spacing, width − spacing]                                     // pełna grupka mieści się w siatce
```
Jeśli pas jest pusty (bardzo niska sekcja), używamy fallbacku na wszystkie kropki. W efekcie grupki pojawiają się w całej pełnej, niewygaszonej części sekcji, także w środku, a nie w wygaszonych pasach przy krawędziach.

### 3.5 Desynchronizacja startu i respawnu
- Start / `resize`: każda grupka dostaje `rest` z `[restMin, restMax]` i `age = −rnd() × (duration + rest)`, czyli najpierw losowe oczekiwanie. Pierwsze rozbłyski pojawiają się stopniowo w ciągu kilku sekund. **Nigdy nie ma „błysku wszystkich naraz” po resize.**
- Respawn po `age ≥ duration`: nowy origin (§3.4 z `minOriginGap` względem pozostałych **aktualnych** originów), nowe członkostwo, opóźnienia i `peak`, nowy `rest`, `age = −rest`.
- `MAX_DT = 0.05` bez zmian (powrót z ukrytej karty nie przeskakuje faz).

---

## 4. Motywy: oczekiwany odbiór (cel dla `visual_ui_review`)

| | Kropka bazowa | Szczyt rozbłysku (`#5b7bff` @ 0.75, Ø 4.4 px) |
|---|---|---|
| **Dark** (`#09090b`) | ledwo widoczna szara siatka | Wyraźny, chłodny niebieski punkt (kompozyt ≈ `rgb(71,94,193)`). Kontrast `#5b7bff` do tła ≈ 5.3:1. Widoczny, ale ciemniejszy od białego tekstu (21:1) i od `--color-accent-brand #8ea2ff`, więc nie konkuruje z nagłówkiem ani linkami. |
| **Light** (`#f8fafc`) | delikatna szara siatka | Nasycony niebieski punkt (kompozyt ≈ `rgb(130,153,253)`). Kontrast `#5b7bff` do tła ≈ 3.5:1. Wyraźnie odróżnia się od szarej bazy kolorem, nie tylko jasnością. Lżejszy niż tekst `#0f172a`, więc nie konkuruje z treścią. |

Jedna paleta dla obu motywów wystarcza, bo `highlight = 0.5` leży w „środku” rampy, czytelnym na obu tłach. Jeśli zrzuty pokażą, że light jest za słaby, w review **podnosimy najpierw `peakAlpha`** (do 0.85), a nie `peakHighlight`.

---

## 5. Stany (adaptacja reguły 4 stanów dla warstwy dekoracyjnej)

| Stan | Zachowanie | Zmiana? |
|---|---|---|
| **Statyczny** (reduced motion, brak `IntersectionObserver`, pierwszy paint, `animate=false`) | Wszystkie kropki: r 1.3, `dotColor(0, 0.25)`. Wagi nie są liczone. | Bez zmian |
| **Wstrzymany** (poza viewportem, `document.hidden`) | Ostatnia klatka zostaje, brak `requestAnimationFrame`. Po powrocie wznowienie od bieżących faz. | Bez zmian |
| **Pusty / zdegenerowany** (0×0, brak kropek, `spacing = 0`) | Brak grupek, brak wyjątków. `groupCount = 0`. | Bez zmian |
| **Animowany / gęsty** | Zgodnie z §2–§3. Nakładanie przez `max`, liczba grupek ograniczona przez `maxGroups`. | **Zmiana** |

Interakcje: brak. Canvas zostaje `aria-hidden="true"` i `pointer-events: none`, bez reakcji na kursor i bez wpływu na fokus ani kolejność tabulacji.

---

## 6. Responsywność i wydajność
- Desktop `1440×900` i mobile `390×844`: brak zmian layoutu, brak poziomego overflow (canvas `inset: 0`, `.section-visuals { overflow: hidden }` bez zmian).
- Koszt na klatkę: O(grupy × 9) dla wag oraz jeden przebieg rysowania kropek (jak dziś). Bez alokacji per członek w pętli `step`: tablice `members/delays/peaks` powstają tylko przy (re)spawnie.
- `findMembers` może nadal skanować wszystkie kropki, ale tylko przy respawnie (rzadko), nie co klatkę.

---

## 7. Kontrakt testów

- `tests/telemetry-dot-field.test.tsx` i testy `login-dot-simulation*`: **przechodzą bez zmian**.
- `tests/telemetry-dot-sparkles.test.ts`:
  - Test klatki bazowej i `animate=false` oraz testy zera/resize: bez zmian.
  - Test „caps”: limity `0.52` / `2.05` zastępujemy `SPARKLE_TUNING.peakAlpha` / `SPARKLE_TUNING.peakRadius`. Członkostwo ≤ 1.5 × spacing zostaje.
  - Test respawnu: przy ujemnym `age` warunek „age spadł” nadal działa (respawn ustawia `age = −rest`).
- Nowe testy (deterministyczne, `seededRandom`):
  1. **Stagger:** w każdej grupce `delays` są ściśle rosnące wg kolejności członków, a w chwili szczytu originu co najmniej jeden członek ma jeszcze `h < 1`.
  2. **Gaśnięcie stopniowe:** w trakcie fazy fall origin ma niższe `env` niż ostatni członek.
  3. **Liczba:** 1440×2800 daje `maxGroups`, a 390×844 daje `≥ minGroups`, przy czym `≤ dots.length`.
  4. **Pas bezpieczny:** dla 1440×2800 wszystkie originy leżą w `[fadePx, height − fadePx]`.
  5. **Brak synchronizacji:** po `createSparkleField` żadne dwie grupki nie mają identycznego `age`.
  6. **Edge floor:** przy szczycie najdalszy członek ma alpha > 0.25 + 0.5 × (peakAlpha − 0.25) × edgeFloor.

---

## 8. Checklista `visual_ui_review` (dark + light × 1440×900 + 390×844)

**P0/P1 (blokujące):**
1. W ciągu ~3 s obserwacji widać zapalające się i gasnące grupki: na desktopie ≥ 2 naraz, na mobile ≥ 1.
2. Kropki w grupce zapalają się kolejno („fala” od środka) i gasną kolejno. Cała grupka nie błyska jednocześnie.
3. Grupki pojawiają się w środkowej części sekcji, a nie tylko przy wygaszonych krawędziach.
4. Nagłówek, lead, screenshot i karty metryk są tak samo czytelne jak przed zmianą. Rozbłyski nie wyglądają jak elementy UI (status, badge).
5. Reduced motion daje statyczną siatkę. Przewinięcie poza sekcję lub ukrycie karty zatrzymuje animację. Brak poziomego scrolla.
6. Hero i pozostałe sekcje bez zmian.

**P2 (strojenie, nie blokuje):** dokładne wartości `peakAlpha` (0.7–0.85), `areaPerGroup` (100k–160k), `rest`. Zmieniamy je wyłącznie w `SPARKLE_TUNING`.

---

## 9. Poza zakresem
Nowe kolory/tokeny, poświata (`shadowBlur`), reakcja na kursor, zmiany CSS lub maski, zmiany w `TelemetryDotField.tsx`, `loginDotSimulation.ts`, hero i innych sekcjach, a także jakiekolwiek zmiany treści `#telemetry`.
