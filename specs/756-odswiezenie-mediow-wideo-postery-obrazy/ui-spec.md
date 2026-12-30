# Kontrakt UI/UX: Odświeżenie mediów (wideo, postery, obrazy) i interaktywnych prezentacji pod SDLC

**Feature Branch**: `756-odswiezenie-mediow-wideo-postery-obrazy`  
**Spec**: `specs/756-odswiezenie-mediow-wideo-postery-obrazy/spec.md`  
**Plan**: `specs/756-odswiezenie-mediow-wideo-postery-obrazy/plan.md`  
**Rola**: UI/UX Designer (`design_ui`)

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Projekt zachowuje w 100% istniejący system projektowy `asyncode.ai` (monochromatyczny *Dark / Light Enterprise*, zero obcych bibliotek UI, zero stylów inline `[style]`). Wszystkie nowe style wizualizacji trafiają do dedykowanego, lekkiego arkusza `src/styles/media-visuals.css` (zgodnie z bezpiecznikiem rozmiaru dla `src/styles/sections-flow.css`), a poprawka proporcji lightboxa do `src/styles/video-lightbox.css`.

### 1.1. Tokeny kolorystyczne (`src/styles/tokens.css`)

| Rola wizualna | Token CSS | Dark Mode (`:root`) | Light Mode (`[data-theme='light']`) | Zastosowanie w zadaniu |
|---|---|---|---|---|
| Tło bazowe / kanwa | `--color-bg` | `#000000` | `#ffffff` | Tło wideo w `VideoLightbox`, tło węzłów pomocniczych |
| Powierzchnia miękka | `--color-bg-soft` | `#09090b` | `#f8fafc` | Tło kontenerów diagramów `CodeHealthDiagram` i `SdlcLoopDiagram`, pasek tytułu i `<figcaption>` |
| Powierzchnia karty | `--color-bg-card` | `#18181b` | `#ffffff` | Karty węzłów w schematach UI/SVG, dialog `VideoLightbox` |
| Powierzchnia hover | `--color-bg-card-hover` | `#27272a` | `#f1f5f9` | Subtelne podświetlenie węzłów i przycisków odtwarzacza |
| Tekst pierwszorzędny | `--color-fg` | `#ffffff` | `#0f172a` | Tytuły węzłów, kody etapów, etykiety przycisków |
| Tekst drugorzędny | `--color-fg-muted` | `#e4e4e7` | `#334155` | Opisy przepływów, podpisy w `<figcaption>` |
| Tekst pomocniczy | `--color-fg-subtle` | `rgba(228, 228, 231, 0.78)` | `rgba(51, 65, 85, 0.78)` | Etykiety monospace, łączniki i ścieżki SVG (`stroke`) |
| Obramowanie bazowe | `--color-border` | `#27272a` | `#e5e7eb` | Obramowania `1px` kontenerów diagramów i węzłów |
| Obramowanie aktywne | `--color-border-hover` | `#71717a` | `#cbd5e1` | Wyróżnienie węzła głównego (Hub / pętla zwrotna) |
| Akcent marki (oszczędny) | `--color-accent-brand` / `--color-accent-brand-soft` | `#8ea2ff` / `rgba(142,162,255,0.14)` | `#2f5bff` / `rgba(47,91,255,0.10)` | Węzeł Hub w Code Graph, strzałka powrotna `Maintenance → Intake`, obrys `:focus-visible` |
| Akcent semantyczny (sukces) | `--color-accent-success` / `--color-accent-success-soft` / `--color-accent-success-on-soft` | `#4ade80` / `rgba(74,222,128,0.14)` / `#4ade80` | `#15803d` / `rgba(21,128,61,0.10)` / `#166534` | Status `Quality Gate` / `Run Evidence` / `APPROVED` |
| Akcent informacyjny | `--color-accent-info` / `--color-accent-info-soft` | `#38bdf8` / `rgba(56,189,248,0.14)` | `#0369a1` / `rgba(3,105,161,0.10)` | Oznaczenie równoległych `git worktree` / `Code Wiki` |

### 1.2. Reużywane komponenty, typografia, spacing i promienie

- **Komponenty bazowe**:
  - `src/components/video/useExpandableVideo.ts` (centralny hook + `VideoPlayIcon`, `VideoPauseIcon`, `VideoExpandIcon`),
  - `src/components/video/VideoLightbox.tsx` + `src/styles/video-lightbox.css`,
  - `src/components/icons/StrokeIcon.tsx` (`viewBox="0 0 24 24"`, `strokeWidth={1.5}`, `stroke="currentColor"`, `aria-hidden="true"`),
  - Istniejące klasy okien medialnych: `.how-window`, `.how-window-bar`, `.how-window-dots`, `.video-expandable-media`, `.video-expand-trigger`, `.hero-product-playback-btn`, `.stream-caption`.
- **Typografia**:
  - Sans-serif: `var(--font-stack)` dla nagłówków i opisów; `var(--text-small)` (`14px`) i `var(--text-xs)` (`12px`), `line-height: var(--lh-subhead)` (`1.25`) / `var(--lh-body)` (`1.65`).
  - Monospace + `font-variant-numeric: tabular-nums`: `var(--font-mono)` dla ścieżek (`asyncode-wiki://`, `git worktree`), numerów etapów (`01`–`07`), metryk (`Time Points Δ`, `$0.38 · 84% KV-Cache`) oraz etykiet eyebrow (`var(--text-eyebrow)` = `11px`, `letter-spacing: 0.08em`, `uppercase`).
- **Spacing i promienie (siatka `4px`/`8px`)**:
  - Odstępy: `var(--space-4)`, `var(--space-8)`, `var(--space-12)`, `var(--space-16)`, `var(--space-20)`, `var(--space-24)`, `var(--space-32)`.
  - Promienie: `var(--radius-sm)` (`8px`) dla węzłów i mikro-ikon, `var(--radius-md)` (`12px`) dla kart/diagramów, `var(--radius-lg)` (`16px`) dla okien i `VideoLightbox`, `var(--radius-pill)` (`9999px`) dla chipów i badge’ów.
  - Cienie: wyłącznie `var(--shadow-card)` i `var(--shadow-visual)` (bez ciężkich, obcych cieni).

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### 2.1. Separacja akcji CTA

W odświeżanych blokach multimedialnych nie wprowadzamy żadnych nowych Primary CTA — jedynym pierwszorzędnym punktem ciężkości pozostają istniejące CTA sekcji (`Hero`, `VsCodeWorkflow`, `FinalCta`).
- **Kontrolki multimedialne (Secondary / Ghost)**:
  - Przycisk powiększenia `.video-expand-trigger` (`Expand`, prawy górny róg wideo, styl pigułkowy z obramowaniem `1px` i półprzezroczystym tłem),
  - Przycisk odtwarzania `.hero-product-playback-btn` (`Pause` / `Play`, prawy dolny róg wideo),
  - Przyciski rozdziałów `.vscode-chapter-btn` (4 równe kolumny na desktopie, 2×2 / 1 kolumna na mobile),
  - W `VideoLightbox`: `Pause` / `Play` (`.video-lightbox__playback-btn`, Secondary) + `Close` (`.video-lightbox__close`, Ghost `44×44px`).
- **Brak akcji destrukcyjnych** w ramach odtwarzaczy i wizualizacji.
- **Kluczowe ograniczenie DOM w `CodeHealthDiagram`**: zero dodatkowych linków `<a>` (w `article.code-health` musi pozostać dokładnie 1 link `#telemetry` przy pozycji `run-evidence`).

### 2.2. Poprawka proporcji `VideoLightbox` (`data-aspect`)

W `src/components/video/VideoLightbox.tsx` element `<video className="video-lightbox__video">` otrzymuje atrybut:
- `data-aspect="16-9"` gdy `(item.width ?? 1200) / (item.height ?? 750) > 1.7` (tj. `EnvironmentsClickToPr` — `1920×1080`),
- `data-aspect="16-10"` dla pozostałych 4 odtwarzaczy (`1200×750`: `HeroProductWindow`, `AiAssistantShowcase`, `VsCodeCinemaShowcase`, `ProductVisuals`).

W `src/styles/video-lightbox.css`:
- `.video-lightbox__video` domyślnie ma `aspect-ratio: 16 / 10; object-fit: contain;`,
- `.video-lightbox__video[data-aspect='16-9']` nadpisuje `aspect-ratio: 16 / 9;`.
Zero inline `style`.

### 2.3. Architektura i geometria wektorowa SVG: `CodeHealthDiagram`

**Umiejscowienie**: wewnątrz `article.code-health` (`src/components/quality/CodeHealthPanel.tsx`) bezpośrednio po `ul.code-health-list`, jako semantyczny element `<figure className="media-diagram code-health-diagram">`.

**Struktura komponentu i wireframe**:
```text
┌────────────────────────────────────────────────────────────────────────────┐
│ CODE HEALTH PIPELINE · EMBEDDED IN EVERY TICKET                            │
├────────────────────────────────────────────────────────────────────────────┤
│  [ 01 · Code Graph ] ──▶ [ 02 · Code Wiki ] ──▶ [ 03 · Constitutions ] ──▶ [ 04 · Run Evidence ]
│   (Hub → Blast Radius)    (asyncode-wiki://)     (SOLID · DRY · Zero)      (Time Points Δ)
│   [inline SVG mini-graph]  [inline SVG doc→FR]    [inline SVG shield]       [inline SVG delta]
│        ▲                                                                          │
│        └─────────────────────── feedback into next ticket ────────────────────────┘
├────────────────────────────────────────────────────────────────────────────┤
│ figcaption: Code Graph blast radius, Code Wiki context, Factory            │
│ Constitutions, and Time Points run evidence form one continuous loop...    │
└────────────────────────────────────────────────────────────────────────────┘
```

**Specyfikacja geometrii SVG (`CodeHealthDiagram.tsx`)**:
- Każdy z 4 kroków może prezentować czytelny układ HTML/CSS (karty z `min-w-0` + czytelny tekst bez zniekształceń przy skalowaniu) wsparty **jednym poziomym łącznikiem SVG** na desktopie oraz **precyzyjną grafiką wektorową przepływu**:
  - **Główny schemat SVG (dekoracyjny, `aria-hidden="true"`)** lub zestaw 4 mikro-diagramów SVG osadzonych w kartach kroków:
    - Rekomendowany wariant hybrydowy (najwyższa ostrość typografii i 100% odporność na zawijanie tekstu na 390px):
      1. **Górny pasek nagłówkowy diagramu** (`.media-diagram-head`): etykieta monospace `CODE HEALTH FLOW` + tag `Every ticket` (bez `h4`–`h6`, użyć `<span className="media-diagram-eyebrow">`).
      2. **Siatka 4 węzłów** (`ol.code-health-diagram-flow`, 4 kolumny na `≥ 1024px`, 2×2 na `640px–1023px`, 1 kolumna na `< 640px`), gdzie każdy węzeł zawiera:
         - **Mikro-ilustrację SVG** (`viewBox="0 0 120 44"`, `width="120"`, `height="44"`, `aria-hidden="true"`, `strokeWidth="1.5"`, `strokeLinecap="round"`, `strokeLinejoin="round"`):
           - **01 Code Graph**: centralny węzeł Hub (`cx="24" cy="22" r="6"`, wypełnienie `var(--color-accent-brand-soft)`, obrys `var(--color-accent-brand)`) połączony 3 czystymi krzywymi/odcinkami z 3 węzłami zależnymi (`cx="64" cy="10"`, `cx="68" cy="22"`, `cx="64" cy="34"`, `r="4"`) oraz przerywanym okręgiem `blast radius` (`strokeDasharray="3 3"`).
           - **02 Code Wiki**: otwarta karta dokumentu (`rect x="14" y="8" width="34" height="28" rx="4"`) z 3 liniami tekstu + strzałka (`M54 22 H74`, grot `M70 18 L74 22 L70 26`) do karty `FR` (`rect x="78" y="12" width="28" height="20" rx="4"`).
           - **03 Factory Constitutions**: tarcza (`M34 8 L48 13 V22 C48 29 42 35 34 38 C26 35 20 29 20 22 V13 Z`) z checkmarkiem (`M29 22 L33 26 L40 18`) oraz 3 poziome paski reguł (`x="60"`..`104`).
           - **04 Run Evidence**: wykres słupkowy Before vs. After (4 słupki na siatce `4px`, w tym słupek „After” z akcentem `var(--color-accent-success)`) + linia trendu Δ.
         - **Etykietę węzła** (`<strong className="media-diagram-node-title">`) + zwięzły token monospace (`<code>` / `<span className="media-diagram-meta">`).
      3. **Dolna ścieżka zwrotna SVG** (`.media-diagram-return`, `viewBox="0 0 800 28"`, `preserveAspectRatio="none"` lub prosty flexbox z linią + ikoną powrotu): czysty wektorowy łuk powrotny łączący `04 Run Evidence` z `01 Code Graph` z etykietą `Evidence feeds the next Feature Request`.
      4. **Semantyczny `<figcaption className="media-diagram-caption">`** opisujący cały mechanizm w jednym zdaniu.

### 2.4. Architektura i geometria wektorowa SVG: `SdlcLoopDiagram`

**Umiejscowienie**: w `src/components/HowItWorks.tsx` bezpośrednio między `ol.how-loop` a `HowStepper` / `HowStageList`, jako `<figure className="media-diagram sdlc-loop-diagram">`.

**Struktura komponentu i wireframe**:
```text
┌────────────────────────────────────────────────────────────────────────────┐
│ MULTI-PROJECT CLOSED-LOOP ARCHITECTURE                                     │
├────────────────────────────────────────────────────────────────────────────┤
│  [ REPOSITORIES ]           [ PARALLEL WORKTREES ]        [ CLOSED LOOP ]  │
│  • GitHub                   ┌─ wt/feat-a (isolated) ─┐    01 Intake        │
│  • GitLab          ───────▶ ├─ wt/feat-b (isolated) ─┼──▶ 02 Spec / UI     │
│  • Local Git                └─ depends_on queue ─────┘    03 Implement     │
│                                                           04 Quality Gate  │
│                                                           05 Preview       │
│                                                           06 Merge         │
│                                                           07 Maintenance ↺ │
│                                                                 │          │
│                                      ◀── next Feature Request ──┘          │
├────────────────────────────────────────────────────────────────────────────┤
│ figcaption: Multi-project intake from GitHub, GitLab, or local Git fans    │
│ out into isolated git worktrees and cycles through all 7 SDLC stages...    │
└────────────────────────────────────────────────────────────────────────────┘
```

**Specyfikacja geometrii SVG (`SdlcLoopDiagram.tsx`)**:
- Zamiast upychać długie etykiety tekstowe w małym `viewBox` (co psuje czytelność na mobile `390px`), stosujemy **3-strefową kompozycję hybrydową** (`.sdlc-diagram-grid`):
  1. **Strefa 1 — Multi-Project Intake** (`.sdlc-zone--sources`): 3 chipy źródeł (`GitHub`, `GitLab`, `Local Git`) z czystymi ikonami liniowymi `StrokeIcon` (`14px`) oraz łącznikiem wektorowym SVG (`viewBox="0 0 40 80"`, `aria-hidden="true"`, 3 gładkie krzywe Beziera zbiegające się do punktu wejścia).
  2. **Strefa 2 — Parallel Isolated Worktrees** (`.sdlc-zone--worktrees`): 3 równoległe tory (`wt/branch-a`, `wt/branch-b`, `depends_on → queued`) pokazujące izolację `git worktree` i kolejkę zależności, z subtelnym obrysem `1px` i akcentem `--color-accent-info` dla równoległych torów.
  3. **Strefa 3 — 7-Stage Closed Loop** (`.sdlc-zone--loop`): zwarty ciąg 7 kapsuł etapów (`01 Intake` → `02 Spec/UI` → `03 Implement` → `04 Quality Gate` → `05 Preview` → `06 Merge` → `07 Maintenance`) z czystą wektorową strzałką powrotną SVG (`viewBox="0 0 24 24"`, kolor `var(--color-accent-brand)`) i paskiem zwrotnym `Maintenance → Intake (next FR)`.
- Całość zamknięta w `<figure className="media-diagram sdlc-loop-diagram">` z `<figcaption className="media-diagram-caption">` (zero `h4`–`h6`, zero inline `style`).

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

### 3.1. Odtwarzacze wideo (`useExpandableVideo`) oraz `VideoLightbox`

| Stan | Zachowanie UI i wizualne | Kontrakt implementacyjny |
|---|---|---|
| **1. Loading / Pending** | • **Hero (`eager: true`)**: natychmiastowe wyświetlenie postera `/assets/video/hero-vscode-poster.png` wsparte `<link rel="preload" as="image" href="/assets/video/hero-vscode-poster.png" />` w `index.html`, `preload="metadata"`, stałe `width={1200} height={750}` (CLS = `0`).<br>• **4 odtwarzacze poniżej linii zgięcia (`eager: false`)**: start z `preload="none"` i ostrym posterem PNG o dokładnych wymiarach (`1200×750` lub `1920×1080`). Dopiero gdy element zbliży się do viewportu (`IntersectionObserver`, `rootMargin: '250px 0px'`), `preload` przełącza się na `'metadata'`.<br>• W `VideoLightbox`: poster widoczny natychmiast do momentu zbuforowania klatki na `initialTime`; dialog nie zmienia rozmiaru dzięki `data-aspect="16-9" \| "16-10"`. | Brak layout shift; brak zbędnego pobierania 4 wideo przy pierwszym załadowaniu strony; brak podwójnego kliknięcia zamykającego (`closingRef` w `VideoLightbox`). |
| **2. Empty / Paused / Reduced Motion** | • **Poza viewportem**: `IntersectionObserver` automatycznie pauzuje wideo (`!entry.isIntersecting`) i wznawia po powrocie **tylko wtedy**, gdy użytkownik nie wcisnął ręcznie `Pause` oraz nie jest aktywne `prefers-reduced-motion: reduce`.<br>• **`prefers-reduced-motion: reduce`**: wszystkie 5 odtwarzaczy startują spauzowane na czytelnym posterze (`autoPlay={false}`, przycisk pokazuje ikonę `Play` i `aria-pressed="true"`). Otwarcie `VideoLightbox` zachowuje stan pauzy.<br>• **Brak `IntersectionObserver`** (np. `jsdom` / starsze środowiska): bezpieczny fallback do dotychczasowego zachowania (`isPlaying = !prefersReducedMotion`, `preload="metadata"` dla `eager` lub bez błędu runtime). | Użytkownik z `reduced-motion` zawsze widzi pełnowartościowy poster i może ręcznie uruchomić wideo; ręczna pauza nigdy nie jest nadpisywana przez scroll. |
| **3. Error / Playback Blocked** | • Gdy przeglądarka zablokuje `video.play()` (odrzucony Promise, np. polityka autoplay / tryb oszczędzania energii) lub zasób wideo nie może się odtworzyć: stan `isPlaying` bezpiecznie wraca do `false`, pozostawiając widoczny poster oraz działający przycisk `Play` (możliwość ręcznego ponowienia).<br>• Błędy ustawienia `video.currentTime` (np. przed załadowaniem metadanych) są przechwytywane bez wyjątku i ponawiane w `onLoadedMetadata`. | Zero nieobsłużonych odrzuceń Promise (`unhandledrejection`), brak czarnego pustego prostokąta dzięki atrybutowi `poster`. |
| **4. Populated / Overflow** | • W `VideoLightbox`: długie tytuły w `.video-lightbox__title` obcinane przez `min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`; kontrolki `.video-lightbox__controls` mają `flex-shrink: 0`.<br>• Proporcje wideo w lightboxie: `data-aspect="16-9"` (`1920×1080`) i `data-aspect="16-10"` (`1200×750`) z `max-height: calc(100dvh - ...)` i `object-fit: contain` — brak przycinania ani rozciągania.<br>• W `VsCodeCinemaShowcase`: 4 rozdziały synchronizują aktywny stan (`data-active`, `aria-pressed`) z `currentTime` również po zamknięciu lightboxa. | Zawsze pełny kadr wideo mieszczący się w `100dvh` z uwzględnieniem `env(safe-area-inset-*)`. |

### 3.2. Statyczne wizualizacje UI/SVG (`CodeHealthDiagram`, `SdlcLoopDiagram`)

| Stan wizualny | `CodeHealthDiagram` & `SdlcLoopDiagram` |
|---|---|
| **Dark Mode (domyślny)** | Kontener `--color-bg-soft` z ramką `1px solid var(--color-border)`, karty węzłów `--color-bg-card`, ścieżki SVG `var(--color-fg-subtle)` oraz wyróżnienia `--color-accent-brand` (`#8ea2ff`), `--color-accent-info` (`#38bdf8`), `--color-accent-success` (`#4ade80`). |
| **Light Mode (`[data-theme='light']`)** | Automatyczna adaptacja wyłącznie przez tokeny CSS: kontener `#f8fafc`, karty `#ffffff`, ramki `#e5e7eb`, tekst `#0f172a` / `#334155`, akcenty `#2f5bff`, `#0369a1`, `#15803d` (wszystkie WCAG AA ≥ 4.5:1). |
| **Compact / Monochrome / `forced-colors: active`** | Wszystkie obramowania węzłów, strzałki i ścieżki SVG przechodzą na `CanvasText` / `currentColor` w `@media (forced-colors: active)`. W widoku mobilnym (`390px`) elementy układają się w czystą pionową sekwencję bez zbędnych ozdobników. |
| **Reduced Motion / Fallback** | W `@media (prefers-reduced-motion: reduce)` wyłączone wszystkie `transition` i `animation`. Wszystkie etykiety tekstowe są renderowane jako natywny HTML (nie wyłącznie wewnątrz `<svg><text>`), więc nawet przy wyłączonych stylach lub w czytniku ekranu diagram zachowuje pełną treść. |

---

## 4. Responsywność (Desktop `1440×900` & Mobile `390×844`)

- **Brak sztywnych szerokości w pikselach** dla kontenerów i kart; każdy element gridu i flexu posiada `min-width: 0` oraz `overflow-wrap: anywhere` dla długich ścieżek (`asyncode-wiki://`, `https://pr-418.asyncode.dev`, `spec.md, plan.md, tasks.md, and ui-spec.md`).
- **Desktop `1440×900`**:
  - `CodeHealthDiagram`: 4 równe kolumny (`grid-template-columns: repeat(4, minmax(0, 1fr))`, `gap: var(--space-16)`) z poziomym przepływem i paskiem pętli zwrotnej na dole.
  - `SdlcLoopDiagram`: 3 kolumny (`minmax(0, 0.85fr) minmax(0, 1fr) minmax(0, 1.35fr)`, `gap: var(--space-16)`) pokazujące przepływ od lewej do prawej: `Multi-Project Sources` → `Parallel Worktrees` → `7-Stage Closed Loop`.
  - `VideoLightbox`: maksymalna szerokość `min(calc(100vw - 2 * var(--vlb-pad)), 1600px)`, wideo `16:9` (`EnvironmentsClickToPr`) wypełnia kadr bez zbędnych pionowych marginesów, a `16:10` bez przycinania.
- **Tablet (`640px–1023px`)**:
  - `CodeHealthDiagram`: siatka 2×2 (`repeat(2, minmax(0, 1fr))`).
  - `SdlcLoopDiagram`: układ 2-rzędowy (góra: Sources + Worktrees w 2 kolumnach; dół: 7-Stage Closed Loop na pełną szerokość z `flex-wrap: wrap`).
- **Mobile `390×844`**:
  - `CodeHealthDiagram` i `SdlcLoopDiagram`: 1 kolumna (`minmax(0, 1fr)`), `padding: var(--space-16)`, brak poziomego przewijania (`scrollWidth <= clientWidth`).
  - Chipy etapów SDLC w `SdlcLoopDiagram` zawijają się naturalnie (`display: flex; flex-wrap: wrap; gap: var(--space-8)`).
  - W `VideoLightbox` (poniżej `640px`): `--vlb-pad: var(--space-12)`, przyciski `Pause/Play` i `Close` mają dotykowy obszar min. `44×44px`.
  - Skalowalność SVG: wszystkie ikony `StrokeIcon` (`12px`, `14px`, `16px`, `20px`) oraz mikro-diagramy (`viewBox="0 0 120 44"`) skalują się ostro bez rozmycia (`width: 100%; max-width: 120px; height: auto`).

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- **Kontrast**: wszystkie pary tekst/tło opierają się na zweryfikowanych tokenach WCAG AA (≥ 4.5:1) z `src/styles/tokens.css` zarówno w Dark Mode, jak i Light Mode.
- **Semantyka i hierarchia nagłówków**:
  - `CodeHealthDiagram` i `SdlcLoopDiagram` używają `<figure>` + `<figcaption>` (oraz `aria-label` na `<figure>` lub `aria-labelledby` na etykiecie), **zero nagłówków `h4`–`h6`** (ochrona istniejących testów `tests/code-health.test.tsx` i `tests/how-it-works.test.tsx`).
  - Wszystkie dekoracyjne elementy `<svg>` wewnątrz diagramów i ikon posiadają `aria-hidden="true"` i `focusable="false"`.
  - Wszystkie zrzuty ekranu `<img>` posiadają opisowy, nietrywialny `alt` (> 20 znaków) oraz jawne atrybuty `width` i `height` zgodne z proporcjami plików w `public/assets/`.
  - Wszystkie 5 elementów `<video>` posiadają dokładny `aria-label` zgodny z nową narracją SDLC i Code Health.
- **Obsługa klawiatury i focus**:
  - Przyciski `Expand`, `Pause/Play`, rozdziały `VsCodeCinemaShowcase` oraz kontrolki `VideoLightbox` posiadają wyraźny `:focus-visible` (`outline: 2px solid var(--color-accent-brand); outline-offset: 2px`).
  - W `VideoLightbox`: fokus startowy na przycisku `Close`, pełny *focus trap* (`Tab` / `Shift+Tab`), zamknięcie klawiszem `Escape` lub kliknięciem bezpośrednim tła (bez zamykania przy przeciągnięciu z wnętrza dialogu), zwrot fokusu na przycisk `.video-expand-trigger` po zamknięciu.
- **Zero inline `style`**: żaden element w komponentach wideo, lightboxa ani wizualizacji nie używa atrybutu `style="..."`.

---

## 6. Kontrakt Micro-copy

Język interfejsu projektu to **angielski inżynierski** (*plain engineering language*, zgodnie z `docs/landing-page-brief.md`).  
**Bezwzględny zakaz fraz**: `debt scan`, `scheduled refactor`, `guaranteed`, `conflict-free`.

### 6.1. Zaktualizowane metadane mediów, podpisów i rozdziałów (7 sekcji)

| Komponent / Plik | Element | Docelowy kontrakt Micro-copy (EN) |
|---|---|---|
| `src/components/Hero.tsx` | `<figure className="hero-visual" aria-label>` | `"asyncode.ai closed-loop SDLC preview: a Feature Request moves from Web intake through isolated git worktrees, Deterministic Test Gate, Cross-Model Review, and Virtual Diff merge in VS Code"` |
| `src/components/Hero.tsx` | `HeroProductWindow` `videoAriaLabel` | `"Closed-loop SDLC walkthrough across Web and VS Code: Product Owner creates Feature Request #418 in Web, Engineer monitors the isolated git worktree live stream, checks File-Collision Radar, inspects Virtual Diff, and merges the reviewed PR in VS Code with zero git stash"` |
| `src/components/HeroProductWindow.tsx` | domyślny `videoAriaLabel` | `"Closed-loop SDLC walkthrough of asyncode.ai turning a plain-language Feature Request into an isolated git worktree implementation, Deterministic Test Gate pass, Cross-Model Review approval, and merge-ready pull request"` |
| `src/components/AiAssistantShowcase.tsx` | `AI_ASSISTANT_VIDEO_ARIA_LABEL` | `"Stage 01 Intake recording: the repo-aware AI Assistant inspects existing code before coding, turns a full PRD into an editable fr-plan, and queues a merge-dependent PR chain with depends_on in one click"` |
| `src/components/AiAssistantShowcase.tsx` | `<figcaption>` | `"Inspect existing repo context before coding, edit the <fr-plan> inline, and launch a merge-ordered PR chain queued with depends_on (After merge: #1)."` |
| `src/components/vscode/VsCodeCinemaShowcase.tsx` | `VSCODE_CINEMA_ARIA_LABEL` | `"VS Code Extension walkthrough across the multi-project cockpit: 5-second intake dispatch, remote repositories without local clones, Code Graph blast radius and Code Wiki (asyncode-wiki:// to FR), and Virtual Diff merge with zero git stash"` |
| `src/components/vscode/VsCodeCinemaShowcase.tsx` | `VSCODE_VIDEO_CHAPTERS` (`startSec: 0, 5, 10, 15`) | • `01` (`0s`): **5-Second Intake Dispatch** — `Ctrl+Alt+A → Scoped FR`<br>• `02` (`5s`): **Multi-Project Cockpit** — `GitHub, GitLab & local repos`<br>• `03` (`10s`): **Code Health & Code Wiki** — `Code Graph · asyncode-wiki:// → FR`<br>• `04` (`15s`): **Virtual Diff & Merge** — `Zero git stash · 1-click PR` |
| `src/components/vscode/EnvironmentsClickToPr.tsx` | `VSCODE_ENV_VIDEO_ARIA_LABEL` | `"VS Code multi-project cockpit demo showing 3 remote repositories, SDLC stage progress bars (Specify, Design, Implement, Test Gate, Review, Visual Audit, PR), built-in Simple Browser preview, and Click-to-PR from the live UI"` |
| `src/components/vscode/EnvironmentsClickToPr.tsx` | `VSCODE_ENV_CAPTION` | `"Track remote projects across SDLC stages, open branch previews in Simple Browser, and click any UI element to attach DOM selector, route, and viewport to a new Feature Request."` |
| `src/constants/howItWorks.tsx` | `stage-01-delegate.png` (`alt` / `caption`) | • `alt`: `"asyncode.ai Intake view showing the Feature Requests board and AI Intake Assistant scoping a multi-project ticket with complexity auto-tiering"`<br>• `caption`: `"AI Intake Assistant turns plain-language requirements or a PRD into a scoped Feature Request draft with complexity tiering."` *(zawiera `AI Intake Assistant`)* |
| `src/constants/howItWorks.tsx` | `stage-02-spec.png` (`alt` / `caption`) | • `alt`: `"asyncode.ai Spec/UI stage showing Architect mapping Code Graph blast radius into spec.md, plan.md, tasks.md and Designer producing ui-spec.md"`<br>• `caption`: `"Architect and Designer publish spec.md, plan.md, tasks.md, and ui-spec.md from your Code Graph with per-stage token telemetry."` *(zawiera `spec.md, plan.md, tasks.md, and ui-spec.md`)* |
| `src/constants/howItWorks.tsx` | `stage-03-implement.png` (`alt` / `caption`) | • `alt`: `"asyncode.ai Implementation view with Developer-1 executing subtasks inside an isolated git worktree and streaming the Deterministic Code Test Gate"`<br>• `caption`: `"Developer agents implement subtasks in an isolated git worktree while streaming live reasoning and Deterministic Code Test Gate checks."` *(zawiera `isolated git worktree`)* |
| `src/constants/howItWorks.tsx` | `stage-04-merge.png` (`alt` / `caption`) | • `alt`: `"asyncode.ai Review and Merge view showing passing CI checks, visual UI audit, Cross-Model Reviewer APPROVED verdict, and Squash & Merge or Auto-merge controls"`<br>• `caption`: `"Cross-Model Review verifies CI, visual audit on *.asyncode.dev, and mergeability — ready for one-click merge or Auto-merge."` *(zawiera `Auto-merge`)* |
| `src/components/QualityGate.tsx` | `QUALITY_CODE_DIFF_IMG` (`alt` / `figcaption`) | • `alt`: `"asyncode.ai changed-files diff viewer showing Application code vs. Specification filters, unified Git diff lines, and per-commit history for human-in-the-loop review"`<br>• `figcaption`: `"Unified changed-files diff viewer with Application code vs. Specification filters for human-in-the-loop review before merge."` |
| `src/components/QualityGate.tsx` | `QUALITY_LIVE_STREAM_IMG` (`alt` / `figcaption`) | • `alt`: `"asyncode.ai Live Agent Stream showing Code Graph inspection, mid-flight user steering, and a passing Deterministic Code Test Gate in real time"`<br>• `figcaption`: `"Live agent stream with Code Graph context, mid-flight steering, and Deterministic Code Test Gate output."` |
| `src/components/ProductVisuals.tsx` | `TELEMETRY_SCREENSHOT_LABEL` | `"asyncode.ai Maintenance and telemetry dashboard showing per-stage AI decisions, model routing, KV-Cache efficiency, and token cost accounting across the closed SDLC loop"` |
| `src/components/ProductVisuals.tsx` | `TIME_POINTS_VIDEO_ARIA_LABEL` & `<figcaption>` | • `aria-label`: `"Maintenance stage recording of Config Checkpoints (Time Points) comparing Before vs. After cost, duration, review loops, and AI Telemetry Analyst insights feeding the next Feature Request"`<br>• `figcaption`: `"Compare Before vs. After deltas, inspect config diffs, and turn a Maintenance insight into the next Feature Request."` |

### 6.2. Micro-copy nowych wizualizacji UI/SVG

- **`CodeHealthDiagram`** (`src/components/quality/CodeHealthDiagram.tsx`):
  - Eyebrow: `CODE HEALTH LOOP` · Badge: `Built into every ticket`
  - Węzeł 01: `Code Graph` · `Hub → blast radius`
  - Węzeł 02: `Code Wiki` · `asyncode-wiki:// → FR`
  - Węzeł 03: `Factory Constitutions` · `SOLID · DRY · Zero Placeholders`
  - Węzeł 04: `Run Evidence` · `Time Points Δ → next ticket`
  - Pasek zwrotny: `Run evidence flows back into intake for the next Feature Request`
  - `<figcaption>`: `Code Health runs inside every ticket: Code Graph maps blast radius before planning, Code Wiki grounds changes in existing behavior, Factory Constitutions enforce engineering rules, and Time Points evidence informs the next request.`
- **`SdlcLoopDiagram`** (`src/components/how-it-works/SdlcLoopDiagram.tsx`):
  - Eyebrow: `MULTI-PROJECT CLOSED-LOOP SDLC` · Badge: `Isolated worktrees`
  - Strefa 1: `Repositories` — `GitHub`, `GitLab`, `Local Git`
  - Strefa 2: `Parallel Worktrees` — `wt/feature-a`, `wt/feature-b`, `depends_on → queued`
  - Strefa 3: `7-Stage Loop` — `01 Intake`, `02 Spec/UI`, `03 Implement`, `04 Quality Gate`, `05 Preview`, `06 Merge`, `07 Maintenance`
  - Pasek zwrotny: `Maintenance → Intake (turn run evidence into the next FR)`
  - `<figcaption>`: `Multi-project intake from GitHub, GitLab, or local Git fans out into parallel isolated git worktrees and closes the 7-stage loop from Maintenance back to Intake.`

---

## 7. Kierunek Estetyczny oraz Guidelines Graficzne

- **Adaptacja stylu do briefu i charakteru produktu (`docs/landing-page-brief.md`)**:
  - Stosujemy **prosty, nowoczesny, inżynierski minimalizm** (*Simple & Modern Monochrome Enterprise*): neutralna baza czerni/bieli/szarości (`60%` tło `--color-bg` / `--color-bg-soft`, `30%` powierzchnie kart `--color-bg-card` i ramki `1px solid var(--color-border)`, `10%` oszczędne akcenty semantyczne `--color-accent-brand`, `--color-accent-info`, `--color-accent-success`).
  - Zero krzykliwych gradientów, ciężkich obrysów czy dekoracyjnego szumu — głębia budowana wyłącznie przez subtelną gradację jasności powierzchni (`--color-bg` → `--color-bg-soft` → `--color-bg-card`) i ramki `1px`.
- **Siatka `4px`/`8px` i wyrównanie optyczne**:
  - Wszystkie paddingi (`12px`, `16px`, `20px`, `24px`), odstępy (`4px`, `8px`, `12px`, `16px`), promienie (`8px`, `12px`, `16px`) oraz wymiary ikon (`12px`, `14px`, `16px`, `20px`) trzymają się ścisłej siatki `4px`/`8px`.
  - Ikony i etykiety wyrównane osiowo (`align-items: center`), numery etapów i metryki z `font-variant-numeric: tabular-nums`.
- **Typografia i czytelność**:
  - Opisy i `<figcaption>` ograniczone do komfortowej szerokości wiersza (`max-width: 72ch`), wyraźny kontrast między etykietą monospace (`--text-eyebrow` / `--text-xs`) a tytułem węzła (`--text-small`, `font-weight: 600`).
- **Spójna ikonografia i wektory**:
  - Jednolita grubość obrysu `stroke-width: 1.5`, zaokrąglone końcówki (`stroke-linecap="round"`, `stroke-linejoin="round"`), dziedziczenie koloru przez `currentColor` lub zmienne CSS — pełna spójność między `StrokeIcon`, mikro-diagramami SVG oraz resztą strony.
