# UI Spec: #how pokazuje wyróżniki (multi-model, zoptymalizowany setup, tweakowanie z AI)

**Branch**: 388-landing-sekcja-how-it-works-pokazuje-uni · **Źródło**: `spec.md` (FR-001…FR-005), `tasks.md` (T001–T003) · **Język UI**: angielski

> Kontrakt wiąże Developera. Zmiany ograniczone do: `src/constants/howItWorks.tsx`, `src/components/HowItWorks.tsx`, `src/components/how-it-works/StageContract.tsx`, `src/styles/sections-flow.css` (nowe style), `src/components/AdaptiveCostEngine.tsx`, `src/components/cost-control/ModelRangeCard.tsx`, `src/constants/costControl.tsx`, `src/styles/sections.css` (usunięcie `.multi-llm-*`) oraz testy.

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

### 1.1 Komponenty i wzorce do ponownego użycia
| Wzorzec | Gdzie istnieje | Użycie w tym FR |
|---|---|---|
| `section-header` / `section-eyebrow` / `section-heading` / `section-lead` | `src/styles/sections.css` L13–43 | Nowy nagłówek `#how` — **bez zmian klas**, tylko treść. |
| `StrokeIcon` (`viewBox="0 0 24 24"`, `stroke="currentColor"`, `fill="none"`) | `src/components/icons/StrokeIcon.tsx` | Ikony 3 filarów (size `20`) i ikona przy „Gate” (size `14`). |
| Karta „card” (`--color-bg-card`, `1px solid --color-border`, `--radius-lg`) | `.how-constitutions`, `.how-panel` | Wzór dla `.how-pillar`. |
| Siatka definicji `auto / minmax(0,1fr)` z terminem mono w `--color-accent-brand` | `.how-contract`, `.how-contract-term` | Wzór typograficzny etykiet `.how-edge-label`. |
| Inline `<code>` | globalne style `code` | `ui-spec.md`, `*.asyncode.dev`, `Architect → Designer → Developer → Reviewer`. |

**Zakazy**: brak nowych bibliotek UI, brak nowych kolorów HEX/RGBA, brak stylów inline, brak nowych tokenów w `tokens.css`, brak nowych animacji/`transition` poza istniejącym `--transition-mid` dla hover karty (opcjonalnie, patrz §3).

### 1.2 Tokeny (Light/Dark — przełączane automatycznie przez `:root[data-theme]`)
| Rola | Token |
|---|---|
| Tło karty filaru / panelu | `--color-bg-card` |
| Tło paska wyróżników (`.how-edge`) | `--color-bg-soft` |
| Obramowania | `--color-border` (spoczynek), `--color-border-hover` (hover karty filaru) |
| Tytuły | `--color-fg` |
| Opisy / wartości | `--color-fg-muted` |
| Etykiety mono (Agent / Gate / vs oneshot, label filaru) | `--color-fg-subtle` (label filaru), `--color-accent-brand` (etykiety `.how-edge-label`) |
| Kafelek ikony filaru | tło `--color-accent-brand-soft`, ikona `--color-accent-brand` |
| Ikona przy „Gate” | `--color-accent-success` |
| Typografia | `--font-stack`, `--font-mono`; `--text-h3`, `--text-small`, `--text-xs`, `--text-eyebrow`; `--lh-subhead`, `--lh-body` |
| Odstępy | `--space-4/8/12/16/20/24/32/48` (wyłącznie) |
| Promienie | `--radius-sm` (kafelek ikony), `--radius-md` (pasek `.how-edge` w liście mobilnej), `--radius-lg` (karta filaru) |
| Cień | brak cienia na filarach (spoczynek); panel już ma `--shadow-card` |

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### 2.1 CTA
Sekcja jest **informacyjna — nie dodaje żadnego CTA** (Primary/Secondary/Destructive). Jedynymi elementami interaktywnymi pozostają istniejące zakładki stepperu (`role="tab"`). Filary i wiersze wyróżników są **nieklikalne** (`<li>`, bez `href`, bez `cursor:pointer`, bez `tabindex`).

### 2.2 Drzewo komponentów (`src/components/HowItWorks.tsx`)
```
section#how.section-how[aria-labelledby=how-heading]
├─ .how-backdrop-fade (bez zmian)
└─ .container
   ├─ header.section-header
   │  ├─ span.section-eyebrow        "MULTI-MODEL SOFTWARE FACTORY"
   │  ├─ h2#how-heading.section-heading  (FR-001)
   │  └─ p.section-lead              (§6.1)
   ├─ ul.how-pillars[aria-label="Why it beats a single-model oneshot"]   ← NOWE
   │  └─ li.how-pillar[data-pillar=multi-model|optimised-setup|tune-with-ai] ×3
   │     ├─ span.how-pillar-icon[aria-hidden=true] > StrokeIcon size=20
   │     ├─ span.how-pillar-label   (mono, uppercase)
   │     ├─ h3.how-pillar-title
   │     └─ p.how-pillar-desc
   ├─ {tabs ? <HowStepper/> : <HowStageList/>}   (bez zmian w tych plikach)
   └─ article.how-constitutions (bez zmian)
```

### 2.3 Warstwa wyróżników (`src/components/how-it-works/StageContract.tsx`)
Komponent zwraca fragment `<>…</>`: istniejący `<dl className="how-contract">` **+** nowa lista bezpośrednio po nim:
```
ul.how-edge[aria-label="What sets this step apart"]
├─ li.how-edge-item[data-kind=agent]
│  ├─ span.how-edge-label  "Agent"
│  └─ span.how-edge-value  {edge.agent}
├─ li.how-edge-item[data-kind=gate]
│  ├─ span.how-edge-label  > StrokeIcon size=14 (check-shield, aria-hidden) + "Gate"
│  └─ span.how-edge-value  {edge.gate}   (ReactNode; <code> dozwolone)
└─ li.how-edge-item[data-kind=oneshot]
   ├─ span.how-edge-label  "vs oneshot"
   └─ span.how-edge-value  {edge.vsOneshot}
```
- Desktop (`.how-panel`): `.how-edge` siedzi między `.how-contract` a `ArtifactPanel`, `flex: none` (nie może się kurczyć); zrzut ekranu (`object-fit: contain`, `flex:1`) oddaje wysokość.
- Mobile (`.how-stage`): `.how-edge` siedzi pod `.how-contract`, przed `.how-window-glow`.

### 2.4 Hierarchia (od najsilniejszego)
1. H2 (`--text-h2`, istniejący styl).
2. Tytuły filarów `h3.how-pillar-title` — `--text-h3`, `font-weight: 600`, `--color-fg`. Muszą być wizualnie **słabsze** niż H2 i nie konkurować z tytułami zakładek (te same rozmiary są akceptowalne; filary nie mają cienia ani akcentowego tła karty).
3. Kafelek ikony filaru 40×40 (`--color-accent-brand-soft`) — jedyny kolorowy akcent filaru (zasada 10%).
4. Pasek `.how-edge` — wtórny względem `.how-contract`: tło `--color-bg-soft`, tekst `--text-small`, etykiety `--text-xs` mono.

### 2.5 Specyfikacja CSS (dodać do `src/styles/sections-flow.css`, sekcja `/* ── #how pillars & edge layer ── */`)
**Filary**
```
.how-pillars        list-style:none; margin:0 0 var(--space-32); padding:0;
                    display:grid; grid-template-columns:minmax(0,1fr); gap:var(--space-16); min-width:0;
.how-pillar         display:flex; flex-direction:column; gap:var(--space-8); min-width:0;
                    padding:var(--space-20); border:1px solid var(--color-border);
                    border-radius:var(--radius-lg); background-color:var(--color-bg-card);
.how-pillar-icon    display:inline-flex; align-items:center; justify-content:center;
                    width:40px; height:40px; margin-bottom:var(--space-4);
                    border-radius:var(--radius-sm); background:var(--color-accent-brand-soft);
                    color:var(--color-accent-brand);
.how-pillar-label   font-family:var(--font-mono); font-size:var(--text-eyebrow); font-weight:600;
                    letter-spacing:0.08em; text-transform:uppercase; color:var(--color-fg-subtle);
.how-pillar-title   margin:0; font-size:var(--text-h3); font-weight:600; line-height:var(--lh-subhead);
                    color:var(--color-fg); text-wrap:balance;
.how-pillar-desc    margin:0; font-size:var(--text-small); line-height:var(--lh-body);
                    color:var(--color-fg-muted); overflow-wrap:anywhere;
.how-pillar-desc code  font-size:var(--text-xs);
@media (min-width:768px)  .how-pillars { margin-bottom:var(--space-48); }
@media (min-width:1024px) .how-pillars { grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--space-24); }
                          .how-pillar  { padding:var(--space-24); }
```
**Pasek wyróżników**
```
.how-edge           list-style:none; margin:var(--space-12) 0 0; padding:var(--space-12) var(--space-16);
                    display:grid; grid-template-columns:minmax(0,1fr); gap:var(--space-12);
                    border:1px solid var(--color-border); border-radius:var(--radius-md);
                    background-color:var(--color-bg-soft); min-width:0;
.how-edge-item      display:grid; grid-template-columns:minmax(0,1fr); gap:var(--space-4); min-width:0;
.how-edge-label     display:inline-flex; align-items:center; gap:6px;
                    font-family:var(--font-mono); font-size:var(--text-xs); font-weight:600;
                    letter-spacing:0.04em; color:var(--color-accent-brand);
.how-edge-label svg flex-shrink:0; color:var(--color-accent-success);
.how-edge-value     font-size:var(--text-small); line-height:1.5; color:var(--color-fg-muted);
                    min-width:0; overflow-wrap:anywhere;
.how-edge-item[data-kind='oneshot'] .how-edge-value  color:var(--color-fg);   /* argument „vs oneshot” mocniej */
/* W panelu desktopu: pasek „przyklejony” do dolnej krawędzi kontraktu, bez własnej ramki */
.how-panel .how-edge  flex:none; margin:0; border:0; border-top:1px solid var(--color-border);
                      border-bottom:1px solid var(--color-border); border-radius:0;
                      padding:var(--space-12) var(--space-16);
@media (min-width:1024px) .how-panel .how-edge { grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--space-16); }
```
- Mobile (≥360px i <1024px): etykieta nad wartością (stack) — najbardziej odporny wariant.
- Desktop: 3 kolumny w jednym rzędzie (Agent | Gate | vs oneshot), etykieta nad wartością, kolumny wyrównane do góry (`align-items: start` domyślnie w grid).

### 2.6 Ikony filarów (StrokeIcon, `viewBox 0 0 24 24`, `stroke-width` dziedziczony = jak reszta sekcji)
| id | Znaczenie | Ścieżki (children StrokeIcon) |
|---|---|---|
| `multi-model` | 3 połączone węzły (routing modeli) | `<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M8.5 7.5 10.5 15.5M15.5 7.5 13.5 15.5M9 6h6"/>` |
| `optimised-setup` | suwaki ustawień | `<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>` |
| `tune-with-ai` | iskra AI | `<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.1 2.1M15.6 15.6l2.1 2.1M6.3 17.7l2.1-2.1M15.6 8.4l2.1-2.1"/><circle cx="12" cy="12" r="2"/>` |
| ikona „Gate” | tarcza z ptaszkiem | `<path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6z"/><polyline points="9 12 11 14 15 10"/>` |

Wszystkie ikony `aria-hidden="true"` (dekoracyjne obok tekstu), kolor przez `currentColor`, bez `fill`. Developer może zastąpić geometrię równoważną, jeśli zachowa siatkę 24×24, margines optyczny ≥2px i spójną grubość obrysu.

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Treść jest statyczna (stałe w `src/constants/howItWorks.tsx`), bez fetchu i bez formularzy — stany definiujemy jako gwarancje renderu:

| Stan | Reguła |
|---|---|
| **1. Loading / Pending** | Brak stanu ładowania (dane w bundlu). Zakaz skeletonów/spinnerów. Przełączanie zakładek używa istniejącej animacji `.how-panel` (opacity 240ms) — nowe elementy nie dodają własnych animacji; przy `prefers-reduced-motion: reduce` zachowanie jak dotychczas. Hover karty filaru: wyłącznie `border-color: var(--color-border-hover)` z `transition: border-color var(--transition-mid)` (opcjonalne; pomijane w reduced-motion przez brak transformacji). |
| **2. Empty** | Każdy etap MUSI mieć `edge.agent`, `edge.gate`, `edge.vsOneshot` niepuste (pole wymagane w typie `HowStageEdge`, nie opcjonalne). `HOW_PILLARS` ma dokładnie 3 elementy. Brak renderu warunkowego „pustego” — puste wartości są błędem typu/testu (T003), nie stanem UI. |
| **3. Error / Validation** | Brak źródła błędów runtime. Ochrona: TypeScript (`readonly` + wymagane pola) i testy T003. Jeśli `layoutMode` spadnie do listy (fallback bez `matchMedia`/IO), warstwa i filary renderują się identycznie, bo pochodzą ze `StageContract` i `HowItWorks`. |
| **4. Populated / Overflow** | Wszystkie kontenery `min-width: 0`; wartości `overflow-wrap: anywhere` (długie `<code>*.asyncode.dev</code>`, `ui-spec.md`); brak `white-space: nowrap` poza etykietami (krótkie). Desktop ≥1280×800: panel ma stałą wysokość (`--how-panel-h`) — `.how-edge` ma `flex:none`, a ustępuje zrzut ekranu (`flex:1; min-height:0; object-fit:contain`). Zakaz `overflow: hidden` ucinającego tekst wyróżników. Dla przyszłych dłuższych treści: najdłuższa wartość ≤ ~75 znaków (§6). |

Light/Dark: wszystkie kolory z tokenów → oba motywy bez osobnych reguł. Zakaz reguł `:root[data-theme='light']` dla nowych klas, chyba że kontrast (§5) tego wymaga.

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

| Viewport | Filary | Warstwa wyróżników |
|---|---|---|
| 360–767px | 1 kolumna, `gap 16`, padding karty `20`, `margin-bottom 32` | w `.how-stage`: ramka `--radius-md`, etykieta nad wartością, 1 kolumna |
| 768–1023px | 1 kolumna (lista mobilna aktywna), `margin-bottom 48` | jak wyżej |
| ≥1024px (tabs) | 3 kolumny `repeat(3, minmax(0,1fr))`, `gap 24`, padding `24`; karty równej wysokości (grid stretch) | w `.how-panel`: 3 kolumny, bez zaokrąglenia, linie `1px` góra/dół |
| 1440×900 | Nagłówek + filary + górna część stepperu (zakładka 01 i panel z kontraktem i warstwą) w pierwszym/drugim ekranie po dojściu do `#how`, bez przechodzenia do `#cost-control` (QA #1). Filary nie mogą przekraczać ~220px wysokości → opisy max 2–3 linie w kolumnie ~370px. |

- Zakaz stałych szerokości w px poza kafelkiem ikony 40×40.
- Brak poziomego scrolla przy 360px (`.how-pillars`, `.how-edge` są gridami `minmax(0,1fr)`).
- Pływające widżety (cookie + czat, prawy dolny róg — patrz załącznik `zrzut-ekranu-1.png`) nie wymagają zmian; nowe elementy nie są `position: fixed/sticky` i nie wchodzą w kolizję z widżetami (treść przewija się pod nimi jak reszta strony).
- Sekcja 4B po usunięciu `.multi-llm-grid`: zachować odstęp między nagłówkiem `#cost-control` a pierwszą kartą — użyć istniejącego marginesu następnego bloku; jeżeli po usunięciu powstaje podwójna/zerowa przerwa, wyrównać do `--space-48` (desktop) / `--space-32` (mobile) istniejącymi klasami, bez nowych kolorów.

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- **Semantyka**: filary = `<ul aria-label="Why it beats a single-model oneshot">` + `<li>` z `<h3>` (poziom zgodny z hierarchią: H2 sekcji → H3). Warstwa = `<ul aria-label="What sets this step apart">`; etykieta i wartość jako `<span>` w jednym `<li>`, aby czytnik czytał „Agent, AI Intake · lightweight model”. Między etykietą a wartością w DOM dodać separator niewizualny: etykieta zakończona dwukropkiem w treści dostępnej — zastosować `<span className="how-edge-label">Agent<span className="visually-hidden">:</span></span>` (istniejąca utility `.visually-hidden` w `src/styles/sections.css` L115; nie tworzyć nowej).
- **Zachowane bez zmian**: `id="how-heading"`, `aria-labelledby` sekcji, ARIA zakładek (`role=tablist/tab/tabpanel`, strzałki, Home/End), `article.how-constitutions`.
- **Ukryte panele**: nieaktywne `.how-panel` mają `visibility: hidden` → ich `.how-edge` nie są czytane; nie dodawać `aria-hidden` ręcznie.
- **Ikony**: wszystkie `aria-hidden="true"`, brak `role="img"` (dekoracyjne obok tekstu).
- **Kontrast** (min. 4.5:1 dla tekstu `--text-small`/`--text-xs`):
  - Dark: `--color-fg-muted #e4e4e7` / `--color-accent-brand #8ea2ff` na `--color-bg-soft #09090b` i `--color-bg-card #18181b` — OK.
  - Light: `--color-accent-brand #2f5bff` na `#f8fafc` ≈ 5:1 — OK; `--color-fg-subtle` (label filaru) na `#ffffff` — OK. Ikona Gate `--color-accent-success #15803d` — OK (≥3:1 dla grafiki).
- **Fokus**: brak nowych elementów fokusowalnych; nie dodawać `tabindex`. Fokus zakładek i panelu (`tabIndex=0` aktywnego panelu) bez zmian.
- **Escape/Enter**: nie dotyczy (brak modali i formularzy).

## 6. Kontrakt Micro-copy (EN — dosłownie)

### 6.1 Nagłówek `#how`
- Eyebrow: `MULTI-MODEL SOFTWARE FACTORY`
- H2: `Not one model guessing. A team of specialised agents, each checked by another.`
- Lead (JSX):
  `Four specialised roles—<code>Architect → Designer → Developer → Reviewer</code>—run on Claude · GPT · Gemini, routed by task complexity, and every hand-off passes a quality gate. Built-in <strong>Factory Constitutions</strong> enforce SOLID, DRY, and zero placeholders.`

### 6.2 Filary (`HOW_PILLARS`)
| id | label | title | description |
|---|---|---|---|
| `multi-model` | `Claude · GPT · Gemini` | `Multi-model by design` | `Every task is routed by a 1–10 complexity score to the right model class. The Reviewer always comes from a different LLM family than the Developer.` |
| `optimised-setup` | `Zero-config defaults` | `Optimised from day one` | `Tuned default agent pools, SpecKit mode (Fast-Track, Spec Lite or Full Spec) picked automatically, 2-loop fix caps and budget guardrails. CLI-first, with automatic API fallback.` |
| `tune-with-ai` | `AI Assistant + Telemetry Analyst` | `Tune it with AI` | `The AI Assistant and AI Telemetry Analyst turn cost, model and quality recommendations into ready Feature Requests or settings changes.` |

`aria-label` listy: `Why it beats a single-model oneshot`.

### 6.3 Warstwa wyróżników (`edge`) — etykiety: `Agent`, `Gate`, `vs oneshot` (dokładnie tak, małe „vs”)
| Etap | Agent | Gate | vs oneshot |
|---|---|---|---|
| 01 | `AI Intake · lightweight model` | `Complexity score 1–10 → SpecKit mode picked automatically` | `Gaps and questions resolved before a single code token.` |
| 02 | `Architect + Designer · model class routed by tier` | `Code Graph + <code>ui-spec.md</code> contract` | `A reviewed plan exists before any code.` |
| 03 | `Developers · parallel git worktrees` | `Deterministic test gate before any LLM review` | `Broken builds never reach review.` |
| 04 | `Reviewer · different LLM family than the Developer` | `Visual audit on a live <code>*.asyncode.dev</code> preview` | `A second model reviews, not the author; fix loops capped at 2.` |

`aria-label` listy: `What sets this step apart`.

### 6.4 Zasady copy
- Separator `·` (U+00B7) ze spacjami; strzałka `→` (U+2192); półpauza w zakresie `1–10` (U+2013).
- Pisownia brytyjska jak na stronie (`specialised`, `optimised`).
- Nie wymieniać konkretnych modeli per rola (FR-005); nie dodawać faktów spoza `docs/landing-page-brief.md`.
- Brak komunikatów błędów/pustych stanów (nie dotyczy).
- Sekcja 4B: usunąć teksty kart `COST_CONTROL_MECHANISMS` oraz fakt `CLI-first with HTTP API fallback` z `ModelRangeCard`; żadnego nowego copy w 4B.

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

- **Kierunek**: prompt nie narzuca nowego stylu → kontynuacja istniejącego, monochromatycznego „Simple & Modern” landingu (czarne/białe powierzchnie, jeden niebieski akcent marki, mono dla tokenów technicznych). Nowe elementy mają wyglądać jak rodzeństwo `.how-constitutions` i `.how-contract`, nie jak nowy moduł marketingowy: zero gradientów, zero poświat, zero badge’y w kolorach ostrzegawczych.
- **Siatka 4/8px**: wszystkie odstępy z `--space-*`; jedyny wyjątek `gap: 6px` w `.how-edge-label` (spójny z istniejącym `.how-contract-actor-badge`). Kafelek ikony 40px, ikona 20px → wyśrodkowanie optyczne.
- **Wyrównanie**: lewa krawędź filarów = lewa krawędź `section-header` i stepperu (ten sam `.container`). W panelu desktopu lewy padding `.how-edge` = `--space-16`, identyczny jak `.how-panel .how-contract` → wspólna oś tekstu.
- **Typografia**: H2 → `--text-h3`/600 (tytuły filarów) → `--text-small` (opisy, wartości) → `--text-xs`/`--text-eyebrow` mono (etykiety). Opisy filarów w kolumnie ~370px ≈ 45–55 znaków/wiersz; lead pozostaje `max-width: 60ch`. Liczby (`1–10`, `2`) w tekście ciągłym — `tabular-nums` nie jest wymagane (brak kolumn liczbowych).
- **60-30-10**: 60% tło sekcji (`--color-bg`), 30% powierzchnie (`--color-bg-card` filarów, `--color-bg-soft` paska), 10% akcent (`--color-accent-brand` w kafelkach ikon i etykietach `.how-edge-label`; `--color-accent-success` tylko na ikonie Gate).
- **Głębia**: gradacja `bg → bg-soft → bg-card` + obramowania `1px`; filary bez cienia; brak nowych `box-shadow`.
- **Ikonografia**: wyłącznie `StrokeIcon` (ten sam `stroke-width`, `stroke-linecap/linejoin: round`), rozmiary 20 (filary) i 14 (Gate) — zgodne z istniejącymi 20 (węzły stepperu) i 14 (chipy/odznaki).
- **Kryteria visual_ui_review (P0/P1)**: (1) 3 filary nad stepperem/listą, 3 kolumny ≥1024px, 1 kolumna <1024px; (2) każdy z 4 etapów pokazuje Agent/Gate/vs oneshot w obu layoutach; (3) brak overflow przy 360px i brak uciętego tekstu w panelu 1440×900; (4) kontrast OK w light/dark; (5) brak `.multi-llm-grid` w `#cost-control`, suwak i raport działają; (6) copy 1:1 z §6.
