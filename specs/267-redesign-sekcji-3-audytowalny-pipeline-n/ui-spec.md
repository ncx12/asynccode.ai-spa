# UI Spec — 267 Redesign sekcji 3: „Audit rail on a blueprint grid”

**Branch**: `267-redesign-sekcji-3-audytowalny-pipeline-n` · **Rola**: Designer (`claude-opus-5-5`) · **Powiązane**: `spec.md` (copy §4, UI §5), `plan.md` (§2), `tasks.md`
**Sekcja**: `section#capabilities` → `src/components/USP.tsx` + `src/components/audit-pipeline/*` · **Dane**: `src/constants/auditPipeline.tsx`
**Style**: `src/styles/tokens.css` (tokeny `--audit-*`), `src/styles/sections.css` (blok „Section 3: Auditable pipeline”)

Ten dokument jest **wiążącym kontraktem wizualnym** dla implementacji i etapu `visual_ui_review`. Rozstrzyga też niejednoznaczności `spec.md` §5 i `plan.md` §2.3. Ewentualne odstępstwa są wymienione w §11.

---

## 1. Kierunek wizualny (Design Intent)

Sekcja ma wyglądać jak **schemat techniczny procesu**, a nie jak kolejna siatka kart. Odwiedzający w ~5 s ma odczytać: *są 4 punkty kontrolne, połączone jedną linią, a każdy zostawia dowód, który mogę otworzyć*.

| Aspekt | Dziś (`.usp-*`) | Docelowo (`.audit-*`) |
|---|---|---|
| Metafora | 8 równorzędnych kafli | 1 oś przepływu (rail) + 4 węzły (checkpointy) |
| Tło | `--color-bg-soft` (jak sekcja 2) | `--color-bg` + przezroczysta siatka 32 px wygaszana do krawędzi + 1 miękka poświata marki |
| Kontener elementu | karta z obramowaniem, `--radius-lg`, hover-tło | **brak karty**: element „wisi” na osi, bez obramowania i tła |
| Ikona | 24 px w szarym kwadracie 40 px | **32 px w okrągłym węźle 64 px** z pierścieniem i halo |
| Treść | 40–90 słów | tytuł ≤ 7 słów, opis ≤ 26 słów, chip „dowodu” |
| Ruch | brak | delikatne „przepłynięcie” akcentu po odcinkach osi (CSS, tylko `transform`/`opacity`) |

Odróżnienie od sąsiadów (Filar 3 i 7):
- **Sekcja 2 `TheShift`**: `--color-bg-soft`, 2 karty z obramowaniem.
- **Sekcja 4 `HowItWorks`**: `--color-bg`, 4 karty z obramowaniem i dużymi numerami `01–04` (`--text-step`, 40–64 px).
- **Sekcja 3** nie ma ani kart, ani dużych numerów. Numer kroku jest małą etykietą mono, więc sekcje 3 i 4 nie wyglądają jak duplikat. Rozpoznawalnym elementem sekcji 3 jest **siatka + oś + okrągłe węzły**.

Styl: prosty i nowoczesny (*less is more*). Neutralna baza, jedynym kolorem jest akcent marki (`#2f5bff` / `#5b7bff`) w poświacie, impulsie, pierścieniu hover i ikonach w light. Nie stosujemy gradientów na tekście ani dekoracyjnych ilustracji.

---

## 2. Anatomia i wireframe'y

### 2.1 Desktop ≥ 1024 px (referencja 1440×900)

```
┌─ section#capabilities.section-audit ── border-top 1px ─────────────────────────────────┐
│ ·  ·  ·  ·  ·  ·  ·  (siatka 32px, wygaszana radialnie ku krawędziom)  ·  ·  ·  ·  ·  │
│  BUILT FOR REAL CODEBASES                                    ← .section-eyebrow         │
│  Not a black-box coder. An auditable engineering pipeline.   ← h2 .section-heading      │
│  Every ticket leaves a trail you can open, question, and…    ← p .section-lead (60ch)   │
│                                                              ↓ margin 48px              │
│  ( ◉ )─────────────────( ◉ )─────────────────( ◉ )─────────────────( ◉ )                 │
│   64px  ←12→ rail 2px ←12→                                                              │
│                                                                                         │
│  01                    02                    03                    04     ← .audit-step-num
│  Plans you can read    A second model        Every change          A full trail for     │
│  before code exists    reviews every diff    visible — and…        every ticket         │
│  An Architect maps…    A Reviewer from a…    Per-branch previews…  Models used, review… │
│  [spec.md][plan.md]    [APPROVED]            [*.asyncode.dev]      [per-step cost log]  │
│  [tasks.md]                                                                             │
│                   (miękka poświata --audit-glow za osią, ~środek)                       │
└──────────────────────────────────────────────────────────────────── border-bottom 1px ──┘
```

- Kolumny: `repeat(var(--audit-step-count), minmax(0, 1fr))`, `column-gap: var(--space-32)`.
- Węzeł jest wyrównany do **lewej krawędzi kolumny** i do lewej krawędzi tekstu, co daje jedną oś optyczną: węzeł, numer, tytuł, opis i chip zaczynają się w tym samym x.
- Szerokość kolumny: 1440 px → ~252 px; 1024 px → ~208 px (minimum akceptowalne, tytuł do 3 linii).

### 2.2 Tablet / Mobile < 1024 px (referencje 900, 390×844, 320)

```
┌─ section ─────────────────────────────────┐
│  BUILT FOR REAL CODEBASES                 │
│  Not a black-box coder. An auditable…     │
│  Every ticket leaves a trail you can…     │
│                                           │
│  ( ◉ )  01                                │  ← węzeł 48px | treść; column-gap 16px
│    │    Plans you can read before code…   │
│    │    An Architect maps your repo and…  │
│    │    [spec.md] [plan.md] [tasks.md]    │
│    │                                      │  ← łącznik pionowy 2px, x = 23px
│  ( ◉ )  02                                │     od dołu węzła +8px do góry następnego −8px
│    │    A second model reviews every diff │
│    │    …                                 │
│  ( ◉ )  03 …                              │
│    │                                      │
│  ( ◉ )  04 …                              │
└───────────────────────────────────────────┘
```

- `ol.audit-rail` przy < 1024 px: jedna kolumna, `row-gap: var(--space-32)`, **`max-width: 640px`** (jak `.section-header`), aby na tablecie 900 px wiersz opisu nie przekraczał ~75 znaków.
- Krok: `display: grid; grid-template-columns: 48px minmax(0, 1fr); column-gap: var(--space-16); align-items: start`.
- 390 px: treść ~287 px; 320 px: treść ~224 px. Zero poziomego scrolla.

---

## 3. Kontrakt DOM i klas (komponenty)

```html
<section id="capabilities" class="section-audit section-pad section-fade" aria-labelledby="capabilities-heading">
  <div class="container">
    <header class="section-header">
      <span class="section-eyebrow">BUILT FOR REAL CODEBASES</span>
      <h2 id="capabilities-heading" class="section-heading">Not a black-box coder. An auditable engineering pipeline.</h2>
      <p class="section-lead">Every ticket leaves a trail you can open, question, and verify — from the first plan to the merged Pull Request.</p>
    </header>

    <ol class="audit-rail audit-rail--steps-4">                <!-- AuditRail -->
      <li class="audit-step">                                  <!-- AuditStep -->
        <div class="audit-node">
          <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" …/>   <!-- StrokeIcon size={32} -->
        </div>
        <div class="audit-step-body">
          <span class="audit-step-num" aria-hidden="true">01</span>
          <h3 class="audit-step-title">Plans you can read before code exists</h3>
          <p class="audit-step-desc">…</p>
          <ul class="audit-artifacts" aria-label="Artifacts">
            <li class="audit-artifact"><code>spec.md</code></li>    <!-- AuditArtifactChip kind=code -->
            …
          </ul>
        </div>
      </li>
      …
    </ol>
  </div>
</section>
```

Zasady:
- **Węzeł jest pierwszym dzieckiem `li`**, a jego górna krawędź = górna krawędź `li` (`top: 0`). Na tym opiera się geometria łączników (§5.3). Numer kroku należy do `.audit-step-body` i stoi **pod** węzłem (desktop) lub **obok** niego (mobile).
- Numer: `String(index + 1).padStart(2, '0')`, `aria-hidden="true"` (kolejność niesie `<ol>`).
- Chip `kind: 'text'` → `<span>` zamiast `<code>`. Wizualnie oba chipy wyglądają identycznie.
- Żadnych atrybutów `style`. Liczba kolumn jest ustawiana klasą `audit-rail--steps-{3|4|5}`.
- `AuditRail` przy `steps.length === 0` zwraca `null` (nagłówek sekcji zostaje). To stan pusty, opisany w §7.

---

## 4. Tokeny (`src/styles/tokens.css`, prefiks `--audit-*`)

Dodać blok z komentarzem `/* ── Sekcja 3: audit rail ── */` w `:root` i w `:root[data-theme='light']`. Wartości to wyłącznie `rgba(...)` albo hexy z palety testu (`#09090b`, `#ffffff`, `#2f5bff`). W wartościach nie może pojawić się znak `}`.

| Token | Dark (`:root`) | Light | Rola |
|---|---|---|---|
| `--audit-grid-line` | `rgba(255, 255, 255, 0.06)` | `rgba(15, 23, 42, 0.06)` | linie siatki tła |
| `--audit-glow` | `rgba(47, 91, 255, 0.18)` | `rgba(47, 91, 255, 0.08)` | poświata za osią |
| `--audit-rail` | `rgba(255, 255, 255, 0.18)` | `rgba(15, 23, 42, 0.16)` | łączniki osi + przerywana ramka chipa |
| `--audit-node-bg` | `#09090b` | `#ffffff` | wypełnienie węzła (zasłania siatkę) |
| `--audit-node-ring` | `rgba(255, 255, 255, 0.24)` | `rgba(15, 23, 42, 0.18)` | pierścień 1 px |
| `--audit-node-halo` | `rgba(91, 123, 255, 0.12)` | `rgba(47, 91, 255, 0.08)` | halo 6 px (hover 8 px) |
| `--audit-node-icon` | `#ffffff` | `#2f5bff` | kolor ikony (`currentColor`) |
| `--audit-pulse` | `rgba(91, 123, 255, 0.9)` | `rgba(47, 91, 255, 0.7)` | impuls na osi |

Tokeny reużywane bez zmian: `--color-bg`, `--color-border`, `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`, `--brand-accent`, `--font-mono`, `--text-h3|small|xs|eyebrow`, `--lh-body`, `--space-*`, `--radius-pill`, `--transition-mid`.
W `sections.css` **zero nowych hexów** poza `#000000` w `mask-image` (konwencja z Hero, w palecie monochromatycznej).

---

## 5. Specyfikacja elementów

### 5.1 Tło sekcji `.section-audit`
- `position: relative; isolation: isolate; overflow: hidden; background-color: var(--color-bg); border-top: 1px solid var(--color-border); border-bottom: 1px solid var(--color-border);`
- `::before` (siatka): `content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;`
  `background-image: linear-gradient(var(--audit-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--audit-grid-line) 1px, transparent 1px);`
  `background-size: var(--space-32) var(--space-32); background-position: center top;`
  `-webkit-mask-image` / `mask-image: radial-gradient(ellipse 70% 60% at 50% 55%, #000000 35%, transparent 80%);`
  Efekt: siatka jest najwyraźniejsza za osią i niknie przed obramowaniem sekcji, więc nie „ucina się” na granicy z sąsiadami.
- `::after` (poświata): jak `::before` (`inset: 0; z-index: -1; pointer-events: none`), `background: radial-gradient(ellipse 55% 35% at 50% 62%, var(--audit-glow), transparent 70%);`
  < 1024 px: `radial-gradient(ellipse 70% 45% at 10% 60%, var(--audit-glow), transparent 70%)`, czyli poświata za pionową osią po lewej.
- Brak `background-attachment: fixed`, brak filtrów `blur()` (wydajność).

### 5.2 Węzeł `.audit-node`
| Właściwość | Desktop | < 1024 px |
|---|---|---|
| Rozmiar | `64px × 64px` (`--space-64`) | `48px × 48px` (`--space-48`) |
| Kształt | `border-radius: 50%` | j.w. |
| Tło | `var(--audit-node-bg)` | j.w. |
| Pierścień + halo | `box-shadow: 0 0 0 1px var(--audit-node-ring), 0 0 0 6px var(--audit-node-halo)` | j.w. |
| Ikona | `StrokeIcon size={32}`, `stroke-width` 1.5, `color: var(--audit-node-icon)` | `.audit-node svg { width: 24px; height: 24px; }` |
| Układ | `display: grid; place-items: center; position: relative; z-index: 1; flex-shrink: 0` | j.w. |
| Odstęp do treści | `margin-bottom: var(--space-24)` | `0` (treść obok) |

- Halo 6 px leży **poza** obrysem 64 px. Łączniki zaczynają się 12 px od krawędzi węzła, więc halo ich nie dotyka.
- Spójność ikon (Filar 8): wszystkie 4 ikony mają ten sam `viewBox 0 0 24 24`, `stroke-width 1.5`, `round` caps/joins i podobną masę optyczną. Ścieżki pochodzą z `plan.md` §2.1. Kolor zawsze przez `currentColor`, bez hexów w SVG.

### 5.3 Oś: łączniki `.audit-step:not(:last-child)::after`
Wspólne: `content: ''; position: absolute; background: var(--audit-rail); pointer-events: none;`, a `.audit-step { position: relative; min-width: 0; }`.

**Desktop (≥ 1024 px)**, poziomo:
- `top: calc(var(--space-32) - 1px)` (środek węzła 64 px, linia 2 px),
- `left: calc(var(--space-64) + var(--space-12))`,
- `width: calc(100% + var(--space-32) - var(--space-64) - 2 * var(--space-12))`,
- `height: 2px`.

Odcinek kończy się 12 px przed węzłem następnej kolumny (column-gap 32 px). Wizualnie powstaje ciągła oś przerywana tylko węzłami.

**< 1024 px**, pionowo:
- `left: calc(var(--space-24) - 1px)` (środek węzła 48 px),
- `top: calc(var(--space-48) + var(--space-8))`,
- `bottom: calc(-1 * var(--space-32) + var(--space-8))` (do 8 px przed następnym węzłem przy `row-gap` 32 px),
- `width: 2px`; `height: auto`.

Długość pionowego odcinka zależy od wysokości treści, bez JS.

**Fallback bez modyfikatora** (liczba kroków spoza 3–5): desktop 4 kolumny, `.audit-rail:not([class*='audit-rail--steps-']) > .audit-step:nth-child(4n)::after { display: none; }`. Ostatni węzeł w wierszu nie wypuszcza linii w pustkę.

### 5.4 Impuls (motion): pseudo-element `.audit-step:not(:last-child)::before`
Kontrakt zachowania (implementacja dowolna, ale tylko `transform` + `opacity`):
- Element ma **tę samą geometrię co łącznik** z §5.3 i `z-index` nad nim.
- Tło: desktop `linear-gradient(90deg, transparent, var(--audit-pulse))`, mobile `linear-gradient(180deg, transparent, var(--audit-pulse))`.
- Animacja `@keyframes auditPulse` („przepływ”):
  - `0%` → `opacity: 0; transform: scaleX(0)` (mobile `scaleY(0)`), `transform-origin: left` (mobile `top`),
  - `25%` → `opacity: 1; transform: scale…(1)`,
  - `40%` → `opacity: 0; transform: scale…(1)`,
  - `100%` → `opacity: 0`.
  Mobile używa osobnego `@keyframes auditPulseY` albo zmiennej osi. Oba keyframes muszą istnieć w `sections.css`.
- `animation: auditPulse 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;` z opóźnieniami sekwencyjnymi: `:nth-child(1)` 0 s, `(2)` 1.5 s, `(3)` 3 s, `(4)` 4.5 s. Efekt: akcent „płynie” węzeł po węźle od lewej do prawej (z góry na dół) i zapętla się.
- Aktywne **tylko** w `@media (prefers-reduced-motion: no-preference)`.
- Pauza poza ekranem: `.section-fade.will-animate:not(.is-visible) .audit-step::before { animation-play-state: paused; }` (selektor dopasowany do wybranego pseudo-elementu).
- W istniejącym bloku `@media (prefers-reduced-motion: reduce)` dodać `display: none; animation: none;` dla elementu impulsu.
- Zakaz animowania `width`, `left`, `top` i `background-position` (layout/paint).

### 5.5 Treść kroku `.audit-step-body`
`display: flex; flex-direction: column; gap: var(--space-8); min-width: 0;`

| Element | Typografia | Kolor | Uwagi |
|---|---|---|---|
| `.audit-step-num` | `--font-mono`, `--text-eyebrow` (11 px), 600, `letter-spacing: 0.12em`, `font-variant-numeric: tabular-nums` | `--color-fg-subtle` | na mobile w tej samej linii optycznej co górna krawędź węzła (`line-height: 1.6`, bez marginesu górnego) |
| `.audit-step-title` (h3) | `--text-h3` (16–20 px), 600, `line-height: 1.3`, `letter-spacing: -0.01em` | `--color-fg` | `overflow-wrap: anywhere` |
| `.audit-step-desc` | `--text-small` (14 px), `--lh-body` | `--color-fg-muted` | `max-width: 60ch`, `overflow-wrap: anywhere` |
| `.audit-artifacts` | — | — | `display: flex; flex-wrap: wrap; gap: var(--space-8); margin-top: var(--space-4); list-style: none; padding: 0` |

Rytm pionowy desktop: węzeł → 24 px → num → 8 px → h3 → 8 px → opis → 12 px (8 + 4) → chipy. Wszystko w siatce 4/8 px.

### 5.6 Chip artefaktu `.audit-artifact`
- `display: inline-flex; align-items: center; min-height: var(--space-24); padding: var(--space-4) var(--space-12); border: 1px dashed var(--audit-rail); border-radius: var(--radius-pill); background: transparent;`
- `font-family: var(--font-mono); font-size: var(--text-xs); line-height: 1.4; color: var(--color-fg-muted); overflow-wrap: anywhere; max-width: 100%;`
- **Reset globalnego `code`** (`globals.css` nadaje `code` ramkę, tło i padding, więc bez resetu powstanie podwójna ramka):
  `.audit-artifact code { padding: 0; border: 0; background: none; color: inherit; font-size: inherit; font-weight: 500; }`
- Przerywana ramka jest celowym językiem wizualnym: „ślad / dowód na osi”, spójnym z linią pipeline'u. Chip nie jest interaktywny: brak hover, brak kursora `pointer`.

### 5.7 Stany interakcji (wyłącznie hover, sekcja nie zawiera elementów fokusowalnych)
- `@media (hover: hover) and (pointer: fine)`: `.audit-step:hover .audit-node { box-shadow: 0 0 0 1px var(--brand-accent), 0 0 0 8px var(--audit-node-halo); }`, `transition: box-shadow var(--transition-mid)`.
- Bez `transform`, bez zmiany koloru tekstu i bez kursora `pointer`. Element nie jest klikalny, więc nie udaje linku.
- `:focus-within` nie jest wymagany, bo w kroku nie ma elementów fokusowalnych. Jeśli w przyszłości dojdą linki w chipach, dodać `:focus-within` do tej samej reguły, a globalne `:focus-visible` zapewni outline.

---

## 6. Responsywność (macierz)

| Viewport | Układ | Węzeł / ikona | Łącznik | Uwagi |
|---|---|---|---|---|
| 1440×900 | 4 kolumny, gap 32 | 64 / 32 | poziomy | kolumna ~252 px |
| 1200–1024 | 4 kolumny | 64 / 32 | poziomy | kolumna ≥ 208 px; tytuł ≤ 3 linie |
| 1023–640 | 1 kolumna, `max-width: 640px` | 48 / 24 | pionowy | poświata po lewej |
| 639–390 (390×844) | j.w.; `.section-pad` 64 px, header mb 32 px (istniejące reguły) | 48 / 24 | pionowy | treść ~287 px |
| 320 | j.w. | 48 / 24 | pionowy | treść ~224 px; `*.asyncode.dev` mieści się bez łamania |

Wymagania: brak `width` w px na treści, wszystkie kolumny `minmax(0, 1fr)`, `min-width: 0` na `li` i `.audit-step-body`. Przy wariantach `--steps-3` / `--steps-5` desktop daje odpowiednio 3 lub 5 kolumn. Przy 5 kolumnach na 1024 px kolumna ma ~160 px; to akceptowalne tylko przy zachowaniu limitów copy z `spec.md`.

Sprzątanie: usunąć `.usp-grid` z `@media (max-width: 1199px)`, `(max-width: 1023px)` i `(max-width: 639px)` bez naruszania współdzielonych selektorów (`.how-grid`, `.multi-llm-grid`, `.showcase-callouts`). Reguły mobilne sekcji 3 trzymać w **jednym** `@media (max-width: 1023px)` wewnątrz bloku sekcji (modułowość).

---

## 7. Kompletność stanów (Filar 2, adaptacja dla statycznej sekcji marketingowej)

Sekcja nie ma operacji asynchronicznych ani formularzy. Stany mapujemy tak:

| Stan | Zachowanie |
|---|---|
| **Loading / pending** | Treść jest statyczna w bundlu, więc nie ma skeletonu. Wejście sekcji obsługuje istniejąca `.section-fade` (opacity + translateY). Dopóki sekcja nie ma `.is-visible`, impuls jest wstrzymany. |
| **Empty** | `steps.length === 0` → `AuditRail` zwraca `null`, nagłówek i lead zostają, bez pustego `<ol>`. Krok bez artefaktów (`artifacts: []`) → `ul.audit-artifacts` nie jest renderowane. |
| **Error / invalid data** | Liczba kroków spoza 3–5 jest wykrywana testem jednostkowym. W buildzie: fallback 4 kolumn + ukrycie łącznika `:nth-child(4n)` (§5.3), bez crasha. Brak `mask-image` w przeglądarce → siatka widoczna w całości przy kryciu 6% (akceptowalne). |
| **Populated / overflow** | Długie tytuły i tokeny: `overflow-wrap: anywhere` w h3, opisie i chipie; chipy zawijają się (`flex-wrap`); `max-width: 100%` na chipie. 5 kroków → 5 kolumn (desktop) lub 5 węzłów w pionie (mobile). |

---

## 8. Dostępność i kontrast (Filar 5)

| Para | Dark (na `#000000`) | Light (na `#ffffff`) | Wymóg |
|---|---|---|---|
| h3 `--color-fg` | 21:1 | ~17.9:1 (`#0f172a`) | AA tekst ✔ |
| opis / chip `--color-fg-muted` | ~16:1 (`#e4e4e7`) | ~10.3:1 (`#334155`) | AA ✔ |
| numer `--color-fg-subtle` | ~9.5:1 | ~5.3:1 | AA ✔ (11 px mono, dekoracyjny) |
| ikona `--audit-node-icon` na `--audit-node-bg` | ~19:1 (`#fff` / `#09090b`) | ~5.2:1 (`#2f5bff` / `#fff`) | grafika ≥ 3:1 ✔ |
| siatka / oś / ramka chipa | ≤ 0.18 krycia | ≤ 0.16 krycia | dekoracja: celowo < 3:1, nie niesie znaczenia |

Poświata (`--audit-glow` 0.08–0.18) przesuwa tło pod tekstem nieznacznie w stronę niebieskiego. Kontrast wszystkich par tekstowych pozostaje > 4.5:1 w obu motywach.

Semantyka:
- `<ol>` niesie kolejność, numery `01–04` są `aria-hidden`.
- Ikony SVG mają `aria-hidden="true"` (z `StrokeIcon`), a znaczenie niesie h3.
- `ul.audit-artifacts` ma `aria-label="Artifacts"`, więc czytnik ogłasza listę dowodów.
- Hierarchia nagłówków: h2 sekcji → 4× h3 (bez przeskoków).
- Brak elementów fokusowalnych, więc kolejność tabulacji strony się nie zmienia. Sekcja nie wprowadza Primary CTA (Filar 3: CTA zostają w Hero / Final CTA).

---

## 9. Copy (Filar 6), finalne, EN

Bez zmian względem `spec.md` §4 (źródło prawdy: `src/constants/auditPipeline.tsx`):

| # | h3 | Opis | Chip(y) |
|---|---|---|---|
| 01 | Plans you can read before code exists | An Architect maps your repo and commits the spec, plan, and atomic tasks first. You review intent, not a guess. | `spec.md` `plan.md` `tasks.md` |
| 02 | A second model reviews every diff | A Reviewer from a different LLM family audits each change, fixes what it flags, and adds missing tests before anything merges. | `APPROVED` |
| 03 | Every change visible — and runnable | Per-branch previews on ephemeral multi-DB environments and live execution streams let owners and clients inspect the result, not just the diff. | `*.asyncode.dev` |
| 04 | A full trail for every ticket | Models used, reviewer verdicts, and per-step token and USD cost are logged per ticket, behind role-based access. | per-step cost log (span) |

Lead: „Every ticket leaves a trail you can open, question, and verify — from the first plan to the merged Pull Request.”

Każdy krok odpowiada na pytanie *„co mogę sprawdzić?”*: zamiar (plan), jakość (review), wynik (preview), koszt i odpowiedzialność (trail). Kroki się nie dublują i nie powtarzają treści sekcji 4 i 5.

---

## 10. Checklist `visual_ui_review` (kryteria akceptacji)

1. [ ] 1440×900 dark: 4 okrągłe węzły na jednej poziomej linii; odcinki 2 px kończą się 12 px przed węzłami; brak kart z obramowaniem; siatka ledwo widoczna i wygaszona przy krawędziach sekcji.
2. [ ] 1440×900 light: ikony w `#2f5bff`, węzły białe z jasnym pierścieniem, siatka szara 6%, poświata subtelna; tekst ostry.
3. [ ] Węzeł, numer, tytuł, opis i chip mają jedną lewą krawędź (oś optyczna) w każdej kolumnie.
4. [ ] Sekcja 3 jest wizualnie odróżnialna od sekcji 2 (inne tło, brak kart) i sekcji 4 (brak dużych numerów, brak kart).
5. [ ] 1024 px: 4 kolumny bez nakładania się tekstu; tytuły ≤ 3 linie.
6. [ ] 900 / 390 / 320 px: pionowa oś na x = 24 px łączy wszystkie węzły od pierwszego do ostatniego; ostatni krok nie ma ogona; treść ≤ 640 px; zero poziomego scrolla.
7. [ ] Chipy bez podwójnej ramki (reset globalnego `code`); przerywana ramka pill; zawijają się na 320 px.
8. [ ] Impuls przepływa sekwencyjnie 01 → 04, cykl ~6 s, bez skoków layoutu; przy `prefers-reduced-motion: reduce` całkowicie niewidoczny.
9. [ ] Hover (desktop) podświetla tylko pierścień węzła na `--brand-accent`; brak kursora `pointer` i brak przesunięć.
10. [ ] Przełączenie motywu w locie zmienia wszystkie elementy sekcji (tokeny), bez artefaktów.
11. [ ] DOM: brak `.usp-*`, brak `[style]`, 4× `li.audit-step`, 4× `svg` 32×32 `aria-hidden`.

---

## 11. Decyzje designera względem `spec.md` / `plan.md`

| # | Temat | Ustalenie | Powód |
|---|---|---|---|
| D1 | Pozycja numeru kroku | Numer **pod** węzłem (desktop) / obok (mobile), wewnątrz `.audit-step-body`, a nie „nad węzłem” (`spec.md` §5.1). | Węzeł musi być na `top: 0` kroku, inaczej geometria łącznika (`top = 32px`) się rozjeżdża. Zgodne z DOM z `plan.md` §2.2. |
| D2 | Impuls | Animacja `scaleX/scaleY` + `opacity` na nakładce o geometrii łącznika („przepływ” od węzła do węzła), zamiast przesuwanego gradientu. | Tylko właściwości kompozytora, bez potrzeby `overflow`/`clip-path` na pseudo-elemencie. Rozstrzyga „wybór Developera” z `plan.md`. |
| D3 | Max-width osi mobile | `max-width: 640px` dla `ol.audit-rail` < 1024 px. | Długość wiersza 60–75 znaków na tablecie (Filar 8). |
| D4 | Reset `code` w chipie | Obowiązkowy. | Globalny styl `code` w `globals.css` dałby podwójną ramkę. |
| D5 | Hover | Tylko `(hover: hover) and (pointer: fine)`, bez `:focus-within`. | Brak elementów fokusowalnych; nieklikalny element nie może sugerować interakcji. |
| D6 | Poświata mobile | Przesunięta na lewo (za pionową oś). | Akcent ma podkreślać oś, a nie pusty środek ekranu. |
| D7 | Stan pusty | `AuditRail` → `null` przy 0 krokach; brak `ul.audit-artifacts` przy 0 artefaktach. | Brak pustych list w DOM (Filar 2). |
