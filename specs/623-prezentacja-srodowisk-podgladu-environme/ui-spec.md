# UI/UX Design Contract: Live Environments & Click-to-PR w sekcji `#vscode`

- **Feature Branch**: `623-prezentacja-srodowisk-podgladu-environme`
- **Docelowa sekcja**: `#vscode` (`src/components/VsCodeWorkflow.tsx`)
- **Nowy komponent i arkusz stylów**: `src/components/vscode/EnvironmentsClickToPr.tsx`, `src/styles/vscode-environments.css`
- **Rozszerzane pliki**: `src/constants/vscodeWorkflow.tsx`, `src/components/video/useExpandableVideo.ts`, `src/components/video/VideoLightboxProvider.tsx`, `src/components/video/VideoLightbox.tsx`

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Nowy blok musi wyglądać jak natywna część sekcji `#vscode` i całej strony głównej `asyncode.ai`. **Zakaz** wprowadzania obcych bibliotek UI, surowych kolorów HEX/`rgb()`/`rgba()` w arkuszu `src/styles/vscode-environments.css` oraz stylów inline (`style={...}`).

### Reużywane komponenty i wzorce z repozytorium
- **Odtwarzacz wideo i lightbox**: hook `useExpandableVideo` (`src/components/video/useExpandableVideo.ts`), komponenty ikon `VideoPlayIcon`, `VideoPauseIcon`, `VideoExpandIcon` oraz globalny `VideoLightbox` (`src/components/video/VideoLightbox.tsx` z dodaną obsługą opcjonalnego pola `type?: string`, domyślnie `'video/webm'`, dla nowego wideo `'video/mp4'`).
- **Ramka okna produktowego**: klasy bazowe `.how-window`, `.how-window-bar`, `.how-window-dots`, `.how-window-dot`, `.how-window-title` (jak w `VsCodeCinemaShowcase.tsx` i `AiAssistantShowcase.tsx`).
- **Kontrolki na wideo**: klasy `.video-expandable-media`, `.video-expand-trigger` (z `src/styles/video-lightbox.css`) oraz `.hero-product-playback-btn` (spójny przycisk Play/Pause w prawym dolnym rogu mediów).
- **Ikonografia**: wyłącznie komponent `StrokeIcon` (`src/components/icons/StrokeIcon.tsx` — `viewBox="0 0 24 24"`, `stroke="currentColor"`, `strokeWidth={1.5}`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `aria-hidden="true"`).

### Tokeny Design Systemu (`src/styles/tokens.css`)
Wszystkie kolory rozwiązują się automatycznie przez `:root` (Dark Mode — domyślny) oraz `:root[data-theme='light']` (Light Mode), bez osobnych reguł per motyw:

| Kategoria | Token CSS | Dark Mode (`:root`) | Light Mode (`[data-theme='light']`) | Zastosowanie w bloku |
| :--- | :--- | :--- | :--- | :--- |
| Tło sekcji / mediów | `--color-bg-soft` | `#09090b` | `#f8fafc` | Tło obszaru wideo (`.vscode-env-media`) i paska okna |
| Powierzchnia kart | `--color-bg-card` | `#18181b` | `#ffffff` | Tło kontenera bloku i kart 4 punktów wartości |
| Powierzchnia hover | `--color-bg-card-hover` | `#27272a` | `#f1f5f9` | Subtelny stan hover kart punktów oraz znaczników `<code>` |
| Tekst główny | `--color-fg` | `#ffffff` | `#0f172a` | Nagłówek `h3`, tytuły punktów, ikony |
| Tekst drugorzędny | `--color-fg-muted` | `#e4e4e7` | `#334155` | Lead bloku, opisy 4 punktów wartości |
| Tekst pomocniczy | `--color-fg-subtle` | `rgba(228,228,231,0.78)` | `rgba(51,65,85,0.78)` | Eyebrow, numeracja `01`–`04`, podpis pod wideo |
| Akcent marki | `--color-accent-brand` | `#8ea2ff` | `#2f5bff` | Obramowanie focus (`:focus-visible`), akcent numeru / ikony punktu |
| Miękki akcent marki | `--color-accent-brand-soft` | `rgba(142,162,255,0.14)` | `rgba(47,91,255,0.10)` | Tło badge'a ikony lub delikatnego wyróżnienia |
| Akcent statusu Live | `--color-accent-success-soft` / `--color-accent-success-on-soft` | `rgba(74,222,128,0.14)` / `#4ade80` | `rgba(21,128,61,0.10)` / `#166534` | Pigułka statusu w pasku okna (`Live · Click-to-PR`) |
| Obramowania | `--color-border`, `--color-border-hover` | `#27272a` / `#71717a` | `#e5e7eb` / `#cbd5e1` | Ramki 1px okna wideo i 4 punktów wartości |
| Cienie | `--shadow-visual`, `--shadow-card` | Zdefiniowane w `tokens.css` | Zdefiniowane w `tokens.css` | Głębia okna wideo (`.vscode-env-window`) |
| Promienie | `--radius-sm` (8px), `--radius-md` (12px), `--radius-lg` (16px), `--radius-pill` | Identyczne | Identyczne | Ikony (`sm`), karty punktów (`md`), okno wideo (`lg`), badge (`pill`) |
| Spacing | `--space-4` do `--space-48` | Wielokrotności 4/8 px | Wielokrotności 4/8 px | Wewnętrzne paddingi, gapy i marginesy pionowe |
| Typografia | `--font-stack`, `--font-mono`, `--text-eyebrow` (11px), `--text-xs` (12px), `--text-small` (14px), `--text-body` (16px), `--text-h3` (`clamp(16px,2vw,20px)`), `--text-h2` (`clamp(24px,3.5vw,36px)`) | Identyczne | Identyczne | Hierarchia tekstowa i `tabular-nums` dla numeracji |
| Przejścia | `--transition-fast` (150ms), `--transition-mid` (200ms) | Identyczne | Identyczne | Hover i focus (wyłączane przy `prefers-reduced-motion: reduce`) |

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### Pozycja w sekcji `#vscode` (`src/components/VsCodeWorkflow.tsx`)
Nowy blok `<EnvironmentsClickToPr />` renderuje się bezpośrednio po `<DualSurfaceWalkthrough />` i przed `<ul className="vscode-cards">`, z odstępem pionowym `margin-top: var(--space-48)` (na mobile `var(--space-32)`).

### Hierarchia nagłówków (krytyczne ograniczenie testowe)
W `tests/vscode-workflow.test.tsx` obowiązuje twarda reguła: brak nagłówków `h4`, `h5`, `h6` w całej sekcji `#vscode`.
- Nagłówek sekcji `#vscode`: `<h2>` (`#vscode-heading`)
- Nagłówek nowego bloku `EnvironmentsClickToPr`: `<h3 id="vscode-env-heading" className="vscode-env-heading">` — **„Live Environments & Click-to-PR in VS Code”**
- Tytuły 4 punktów wartości: `<strong className="vscode-env-point-title">` (NIGDY `<h4>`)

### Separacja akcji CTA (Prawo Hicka)
- Sekcja `#vscode` zachowuje wyłącznie **jeden Primary CTA** w stopce sekcji (`.vscode-cta-bar a.cta-btn` — „Start free ($0)”) oraz jeden Secondary CTA („Book a live demo”).
- W samym bloku `EnvironmentsClickToPr` nie dodajemy konkurującego przycisku Primary CTA. Jedynymi elementami interaktywnymi są dwie dyskretne kontrolki kontekstowe wideo (Secondary/Overlay):
  1. **Expand** (`.video-expand-trigger`, prawy górny róg wideo) — otwiera `VideoLightbox` z synchronizacją czasu i stanu odtwarzania; kliknięcie w sam obszar wideo robi to samo (`cursor: zoom-in`).
  2. **Play / Pause** (`.hero-product-playback-btn`, prawy dolny róg wideo) — przełącza odtwarzanie inline bez otwierania lightboxa (`event.stopPropagation()`).
- Brak akcji niszczących (Destructive).

### Drzewo komponentu i Wireframe (Desktop `>= 900px`)
```text
<div className="vscode-env-block" aria-labelledby="vscode-env-heading">
  ├── <header className="vscode-env-header">
  │     ├── <p className="vscode-env-eyebrow">LIVE ENVIRONMENTS · SIMPLE BROWSER · CLICK-TO-PR</p>
  │     ├── <h3 id="vscode-env-heading" className="vscode-env-heading">Live Environments & Click-to-PR in VS Code</h3>
  │     └── <p className="vscode-env-lead">...</p>
  │
  └── <div className="vscode-env-grid">    [Desktop >=900px: 2 kolumny 1.15fr / 1fr | Mobile <900px: 1 kolumna]
        ├── <figure className="vscode-env-figure" aria-label="...">
        │     └── <div className="how-window vscode-env-window">
        │           ├── <div className="how-window-bar vscode-env-bar">
        │           │     ├── .how-window-dots (3 kropki, aria-hidden="true")
        │           │     ├── <span className="how-window-title">VS Code · Live Environments & Click-to-PR</span>
        │           │     └── <span className="vscode-env-badge">● Live · Click-to-PR</span>
        │           ├── <div className="vscode-env-media video-expandable-media" onClick={handleMediaClick}>
        │           │     ├── <video className="vscode-env-video" muted loop playsInline preload="metadata" poster=... autoPlay={!prefersReducedMotion}>
        │           │     │     └── <source src={VSCODE_ENV_VIDEO_SRC} type="video/mp4" />
        │           │     ├── <button className="video-expand-trigger" ...>Expand</button>
        │           │     └── <button className="hero-product-playback-btn" ...>Pause/Play</button>
        │           └── <figcaption className="vscode-env-caption">...</figcaption>
        │
        └── <ol className="vscode-env-points" aria-label="Live Environments and Click-to-PR capabilities">
              └── 4 × <li className="vscode-env-point">
                    ├── <span className="vscode-env-point-icon"><StrokeIcon size={20}>{point.icon}</StrokeIcon></span>
                    └── <div className="vscode-env-point-body">
                          ├── <div className="vscode-env-point-head">
                          │     ├── <span className="vscode-env-point-num">01..04</span>
                          │     └── <strong className="vscode-env-point-title">{point.title}</strong>
                          └── <p className="vscode-env-point-desc">{point.description}</p>
```

### Geometria wektorowa SVG dla 4 ikon punktów wartości (`StrokeIcon`, `viewBox="0 0 24 24"`, `strokeWidth={1.5}`)
Wszystkie 4 ikony są wyłącznie czystym wektorem z `stroke="currentColor"`, `fill="none"`, zaokrąglonymi końcówkami i wyraźną czytelnością od `16x16` do `24x24`:
1. **`remote-multi-project`** (100% remote multi-project workflow — chmura ze zdalnymi środowiskami):
   - `<path d="M6.5 19h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.6 9.5 3.5 3.5 0 0 0 6.5 19Z" />`
2. **`one-click-logs`** (One-click start & live logs — terminal z promptem i liniami logów):
   - `<rect x="3" y="4" width="18" height="16" rx="2" />`
   - `<polyline points="7 10 10 12.5 7 15" />`
   - `<line x1="12" y1="15" x2="17" y2="15" />`
3. **`simple-browser-auth`** (Built-in Simple Browser z auto-autoryzacją overlayu — okno podglądu z paskiem adresu i znacznikiem autoryzacji):
   - `<rect x="3" y="4" width="18" height="16" rx="2" />`
   - `<line x1="3" y1="9" x2="21" y2="9" />`
   - `<path d="m9.5 14.5 1.8 1.8 3.5-3.6" />`
4. **`click-to-pr`** (Click-to-PR z żywego UI — kursor wskazujący element DOM):
   - `<path d="M5 4l6.5 15 2.2-5.3L19 11.5 5 4Z" />`
   - `<path d="m14 14 5 5" />`

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Blok jest statyczno-multimedialną prezentacją z interaktywnym odtwarzaczem i modalem `VideoLightbox`. Każdy z 4 stanów musi być jawnie obsłużony:

| Stan | Zachowanie w odtwarzaczu inline (`EnvironmentsClickToPr`) | Zachowanie w `VideoLightbox` i dla 4 punktów wartości |
| :--- | :--- | :--- |
| **1. Loading / Pending** | Atrybut `preload="metadata"` + statyczna klatka `poster="/assets/video/vscode-envs-poster.png"` oraz jawne atrybuty `width` i `height` (odczytane z pliku MP4) zapobiegają skokom układu (CLS = 0). Przed załadowaniem strumienia użytkownik widzi ostry poster na tle `--color-bg-soft`. | Lightbox wyświetla `poster` i `preload="auto"`, a zdarzenie `onLoadedMetadata` bezpiecznie dosynchronizuje `currentTime` po załadowaniu metadanych. |
| **2. Empty / Reduced Motion** | Gdy `prefers-reduced-motion: reduce` jest aktywne: `autoPlay={false}`, wideo pozostaje zapauzowane na klatce posterowej, przycisk Play/Pause pokazuje ikonę Play i etykietę `"Play"` (`aria-pressed="true"`). Użytkownik może ręcznie uruchomić wideo lub powiększyć je w lightboxie. | Lightbox dziedziczy `initialPlaying: false` (nie wymusza autoodtwarzania przy `prefers-reduced-motion`). Lista 4 punktów jest stałą tablicą `VSCODE_ENV_POINTS` (zawsze 4 elementy). |
| **3. Error / Playback Rejection** | Jeśli przeglądarka zablokuje `video.play()` (polityka autoplay lub brak kodeka/błąd sieci), promise rejection w `useExpandableVideo` bezpiecznie przełącza `isPlaying` na `false`, pozostawiając widoczny poster i aktywny przycisk `"Play"`. Błędy seekowania (`video.currentTime = ...`) w środowiskach bez silnika mediów (np. jsdom) są przechwytywane bez wyjątku. | Jeśli `EnvironmentsClickToPr` zostanie wyrenderowany bez `VideoLightboxProvider`, kliknięcie wideo/Expand jest bezpiecznym no-op (bez rzucania błędu). |
| **4. Populated / Overflow** | Długi tytuł okna w `.how-window-title` ma bezpieczne zawijanie (`overflow-wrap: anywhere` przez `.section-vscode .how-window-title`), a `<video>` nie wychodzi poza kontener (`width: 100%; height: auto; display: block;`). Przyciski overlay nie zasłaniają się wzajemnie (Expand w prawym górnym rogu, Play/Pause w prawym dolnym rogu). | Wszystkie 4 elementy listy mają `min-width: 0` i `overflow-wrap: anywhere` na tytułach, opisach i wstawkach `<code>`, co eliminuje poziome przepełnienie przy długich nazwach (np. `VS Code Output Channel`, `DOM selector`). |

---

## 4. Responsywność (Desktop `1440x900` & Mobile `390x844`)

- **Desktop (`>= 900px`, w tym `1440x900`)**:
  - `.vscode-env-block` mieści się w `.container` (`max-width: 1200px`), z górnym odstępem `margin-top: var(--space-48)`.
  - `.vscode-env-grid` tworzy 2 kolumny: `grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr)`, `gap: var(--space-24)`, `align-items: start`.
  - Lewa kolumna: okno wideo `.how-window.vscode-env-window` (proporcje naturalne wideo MP4, `width: 100%; height: auto;`, bez przycinania interfejsu VS Code przez `object-fit: cover`).
  - Prawa kolumna: pionowy stos 4 kart punktów wartości (`gap: var(--space-12)`), każda z `min-width: 0`.
- **Tablet i Mobile (`< 900px`, w tym `390x844`)**:
  - `.vscode-env-grid` przechodzi w 1 kolumnę: `grid-template-columns: minmax(0, 1fr)`, `gap: var(--space-20)`.
  - Kolejność w 1 kolumnie: Nagłówek bloku → Okno wideo → 4 punkty wartości.
  - Na `<= 768px`: zmniejszenie górnego marginesu bloku do `var(--space-32)`.
  - Na `<= 639px`: mniejszy padding kart punktów (`var(--space-12) var(--space-16)`), ikona punktu `36px × 36px`, gwarantowany brak wyjścia poza viewport `390px`.
  - Na `<= 480px`: ukrycie pigułki `.vscode-env-badge` w pasku okna (identycznie jak `.vscode-cinema-badge` w `vscode-workflow.css`), aby tytuł okna miał pełną szerokość bez ściskania kropek.
- **Zakaz sztywnych szerokości w px i zakaz `overflow-x: hidden`/`clip`**:
  - Kontenery flex i grid używają `min-width: 0` i jednostek `minmax(0, 1fr)`.
  - Ikony SVG w `StrokeIcon` skalują się ostro od `16x16` do `24x24` dzięki prostym ścieżkom na siatce `24x24`.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- **Kontrast WCAG AA (Light & Dark Mode)**:
  - Wszystkie pary tekst/tło korzystają z zweryfikowanych tokenów w `src/styles/tokens.css` (`--color-fg` / `--color-bg-card`, `--color-fg-muted` / `--color-bg-card`, `--color-accent-success-on-soft` / `--color-accent-success-soft` >= 4.5:1 w obu motywach).
- **Semantyka i etykiety ARIA**:
  - Blok: `aria-labelledby="vscode-env-heading"` powiązany z `<h3 id="vscode-env-heading">`.
  - `<figure>`: `aria-label="Live Environments and Click-to-PR walkthrough in VS Code"`.
  - `<video>`: opisowy `aria-label` (patrz Sekcja 6).
  - Przycisk Expand: `type="button"`, `aria-label="Expand Live Environments and Click-to-PR walkthrough video"`, `ref={expandTriggerRef}` (powrót fokusu po zamknięciu lightboxa).
  - Przycisk Play/Pause: `type="button"`, dynamiczny `aria-label` (`Pause Live Environments walkthrough` / `Play Live Environments walkthrough`) oraz `aria-pressed={!isPlaying}`.
  - Ikony w `StrokeIcon` oraz dekoracyjne kropki okna (`.how-window-dots`, `.vscode-env-badge-dot`): `aria-hidden="true"`.
  - Lista 4 punktów: semantyczne `<ol>` z `aria-label="Live Environments and Click-to-PR capabilities"`.
- **Klawiatura i focus**:
  - Przyciski Expand i Play/Pause są w pełni dostępne z klawiatury (`Tab`, `Enter`, `Space`) z wyraźnym pierścieniem `:focus-visible` (`outline: 2px solid var(--color-accent-brand); outline-offset: 2px;`).
  - Po otwarciu `VideoLightbox`: focus trafia na przycisk zamknięcia, `Tab`/`Shift+Tab` działa w pętli focus-trap, `Escape` zamyka modal i przywraca focus na `expandTriggerRef`.
- **Preferencje ruchu**:
  - `@media (prefers-reduced-motion: reduce)` wyłącza przejścia CSS w `vscode-environments.css`, a `useExpandableVideo` wyłącza `autoPlay`.

---

## 6. Kontrakt Micro-copy

Cały interfejs strony głównej `asyncode.ai` jest w języku **angielskim** (zwięzły, technicznie precyzyjny, bez zbędnego żargonu). Poniższe teksty są wiążące dla `src/constants/vscodeWorkflow.tsx` oraz `src/components/vscode/EnvironmentsClickToPr.tsx`:

### Nowe stałe bloku (`src/constants/vscodeWorkflow.tsx`)
- **`VSCODE_ENV_EYEBROW`**: `LIVE ENVIRONMENTS · SIMPLE BROWSER · CLICK-TO-PR`
- **`VSCODE_ENV_HEADING`**: `Live Environments & Click-to-PR in VS Code`
- **`VSCODE_ENV_LEAD`**: `Spin up remote preview environments for any branch, inspect the running app right beside your editor, and turn a single UI click into a verified Pull Request.`

### 4 punkty wartości (`VSCODE_ENV_POINTS` — dokładna kolejność z FR-002)
1. **01 — `100% Remote Multi-Project Workflow`**
   - Opis: `Create, edit, and launch preview environments for all your projects directly from VS Code—without cloning repositories locally.`
2. **02 — `One-Click Start & Live Logs`**
   - Opis: `Boot a live preview for any branch in one click and stream build and startup logs straight inside the VS Code Output Channel.`
3. **03 — `Built-in Simple Browser with Auto-Authorized Overlay`**
   - Opis: `Inspect the running app side-by-side with your code in VS Code's Simple Browser, with the review overlay pre-authorized—no extra login required.`
4. **04 — `Click-to-PR from the Live UI`**
   - Opis: `Click any element on the page and dictate or type the change. DOM selector, route, and viewport attach automatically—then Asyncode implements, runs tests, completes a Playwright visual audit, and opens a ready PR.`

### Aktualizacja powiązanych treści bez duplikacji (FR-007)
- **`VSCODE_LEAD`** (zachowuje wszystkie 4 wymagane w testach frazy: `git stash`, `file-collision`, `multiple cloud and local projects`, `Code Wiki`):
  > No IDE switching and zero `git stash`. Get live file-collision protection, work across multiple cloud and local projects—including remote preview environments—from one window, and explore any codebase with the built-in Code Wiki.
- **Karta `multi-project-cockpit` (opis)** — dopisanie jednego krótkiego zdania bez zmiany tytułu, eyebrowa, badge'a i chipów:
  > Code locally in one repo while actively delegating FRs, inspecting Virtual Diffs, switching Code Wiki, and merging PRs across multiple projects—even repos not cloned on your machine. Launch and manage their remote preview environments from the same sidebar.

### Etykiety i komunikaty odtwarzacza (`EnvironmentsClickToPr.tsx`)
- **Tytuł okna i lightboxa (`title`)**: `VS Code · Live Environments & Click-to-PR`
- **Badge paska okna**: `Live · Click-to-PR`
- **Podpis pod wideo (`<figcaption>`)**: `Click any element in the Simple Browser overlay to attach DOM selector, route, and viewport directly to a new Feature Request.`
- **`aria-label` wideo**: `VS Code extension demo showing remote preview environments, one-click branch start with live Output Channel logs, built-in Simple Browser with auto-authorized overlay, and Click-to-PR from the live UI`
- **Przycisk Expand**: tekst `Expand`, `aria-label="Expand Live Environments and Click-to-PR walkthrough video"`
- **Przycisk Play/Pause**: tekst `Pause` / `Play`, `aria-label="Pause Live Environments walkthrough"` / `"Play Live Environments walkthrough"`

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

Prompt użytkownika wyraźnie wskazuje na **spójność z obecnym stylem wizualnym sekcji `#vscode`** (czysty, nowoczesny styl *monochromatic dark enterprise* z odpowiadającym mu jasnym motywem *slate/white*), bez wprowadzania nowych ozdobników ani krzykliwych gradientów:

- **Siatka odstępów 4px / 8px i wyrównanie optyczne**: wszystkie marginesy, paddingi i odstępy używają wyłącznie tokenów `--space-4`, `--space-8`, `--space-12`, `--space-16`, `--space-20`, `--space-24`, `--space-32`, `--space-48`. Ikony 20px są wyśrodkowane optycznie w kontenerach `40px × 40px` (`36px × 36px` na małym mobile) z obramowaniem `1px solid var(--color-border)`.
- **Skala typograficzna, szerokość wiersza i `tabular-nums`**:
  - Lead bloku ograniczony do `max-width: 68ch` (`line-height: var(--lh-lead)`), opisy punktów z `font-size: var(--text-small)` i `line-height: var(--lh-body)`.
  - Numeracja punktów `01`–`04` używa `font-family: var(--font-mono)`, `font-size: var(--text-eyebrow)`, `font-weight: 700` oraz `font-variant-numeric: tabular-nums`, co zapewnia idealne wyrównanie pionowe kolumny tekstów.
- **Harmonia kolorystyczna 60-30-10 i gradacja powierzchni**:
  - **60%**: tło sekcji (`--color-bg`) i tło mediów (`--color-bg-soft`).
  - **30%**: karty punktów i okno wideo (`--color-bg-card` z subtelnym `1px solid var(--color-border)` i miękkim cieniem `--shadow-visual` na oknie wideo).
  - **10%**: oszczędnie dozowany akcent marki (`--color-accent-brand` dla numerów `01`–`04`, focus-ringu i subtelnego hovera ramki kart) oraz semantyczny akcent sukcesu (`--color-accent-success-soft` / `--color-accent-success-on-soft`) wyłącznie w pigułce `Live · Click-to-PR`.
- **Spójna ikonografia**: wszystkie ikony w bloku (4 ikony punktów + ikony Expand/Play/Pause) używają wyłącznie `StrokeIcon` z jednolitym `strokeWidth={1.5}`, okrągłymi łączeniami i dziedziczeniem `currentColor`.
