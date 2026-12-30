# UI Spec — 755 Przebudowa sekcji procesu SDLC, Code Health, kosztów, dowodów i porównania

Referencje: `spec.md` (FR-001…FR-013, copy §6, inwarianty §7), `tasks.md` (T001–T004).
Zasada nadrzędna: **zero nowych wzorców wizualnych**. Dwa nowe bloki (`ol.how-loop` i `article.code-health`) składamy z istniejących prymitywów: karty `how-pillar` / `review-card`, numerowanego kółka `quality-gate-num`, czipów `db-chip` i ikon `StrokeIcon`. Wszystkie wartości pochodzą z `src/styles/tokens.css`. Nowe reguły CSS trafiają wyłącznie do `src/styles/sections-flow.css`. Nie dodajemy inline `style`, bibliotek ani kolorów spoza tokenów.

---

## 1. Audyt design systemu (stan zastany)

| Element | Źródło | Wykorzystanie w tym feature |
|---|---|---|
| Karta filaru `.how-pillar` (bg-card, border 1px, `--radius-lg`, padding 20/24) | `src/styles/sections-flow.css` ~l.1181 | Filary `#how` bez zmian wizualnych, zmienia się tylko treść |
| Ikona filaru `.how-pillar-icon` (40×40, `--color-accent-brand-soft` / `--color-accent-brand`) | j.w. | Wzorzec dla ikon pozycji Code Health (wersja 32×32) |
| Kółko numeru `.quality-gate-num` (32×32, pill, `--color-border-hover`, `tabular-nums`) | `sections-flow.css` ~l.308 | Wzorzec dla `.how-loop-num` |
| Pionowa linia osi `.quality-gate::before` (`border-inline-start: 1px solid var(--color-border)`) | `sections-flow.css` ~l.293 | Wzorzec łącznika kroków pętli na mobile |
| `.review-card` (bg-card, border, `--radius-lg`, padding 24, gap 16) | `src/styles/sections.css` ~l.3742 | Kontener `article.code-health` |
| `.quality-layout` (grid 1.1fr / 1fr ≥1024, `quality-live` sticky) | `sections-flow.css` | Panel Code Health jest **pod** gridem, na pełną szerokość, więc nie koliduje ze sticky |
| `:focus-visible` globalny | `src/styles/globals.css` l.96 | Link „See telemetry” dziedziczy globalny ring i nie potrzebuje własnego |
| Skala typografii: `--text-h3`, `--text-small`, `--text-xs`, `--text-eyebrow`, `--font-mono` | `tokens.css` | Wszystkie nowe teksty |

Paleta: monochromatyczna baza, a `--color-accent-brand` jest jedynym akcentem (zasada 60-30-10). Nowe bloki **nie używają** `success`, `warning` ani `info`. Wyjątek: zielony border bramki deterministycznej zostaje bez zmian, bo jest już na stronie.

---

## 2. Mapa narracji (jedno hasło = jedno miejsce)

| Sekcja | Rola w opowieści | Zmiana UI | Hasło wiodące (właściciel) |
|---|---|---|---|
| `#how` | Pętla | Nowy eyebrow/H2/lead, 3 nowe filary, **nowy `ol.how-loop`** | „closed loop”, równoległość, multiprojektowość |
| `#quality` | Bramki + Code Health | Eyebrow, lead, **nowy `article.code-health`** | Code Graph/blast radius, Code Wiki, reuse |
| `#cost-control` | Koszt | Lead + subhead `Scope signals` + 2 punkty | limity per projekt/ticket |
| `#telemetry` | Dowody | Tylko lead | „feed what you learn into the next request” |
| `#proof` | Realny case | Tylko `.proof-credibility` | „Asyncode builds Asyncode.” |
| `#comparison` | Przewaga | Lead + 1 nowy wiersz + 1 przemianowany | „Closed-loop SDLC” jako pierwszy wiersz |
| `#contact` | Domknięcie | H2 + lead | „close the loop on your next ticket” |
| `#pricing` | — | Bez zmian | — |

Copy w 100% wg `spec.md` §6, bez parafraz. Projektant nie dodaje żadnych liczb.

---

## 3. `#how`: zamknięta pętla SDLC (FR-001…FR-003)

### 3.1 Kolejność elementów w `.container`
1. `header.section-header`: eyebrow `CLOSED-LOOP SDLC`, H2, lead (§6).
2. `ul.how-pillars`: 3 filary, bez zmian struktury. `aria-label` zmieniamy na `What the closed loop adds`, bo stary „Why it beats a single-model oneshot” nie pasuje już do treści.
3. **NOWE** `ol.how-loop`.
4. `HowStepper` / `HowStageList` (bez zmian).
5. `article.how-constitutions` (bez zmian).

Uzasadnienie kolejności: pętla jest mapą całego cyklu, a stepper pod nią to zbliżenie na etapy agentów. Dzięki temu czytelnik idzie od ogółu do szczegółu.

### 3.2 Ikony filarów (StrokeIcon, 24-viewBox, stroke dziedziczony)
- `parallel-delivery`: rozgałęzienie git (`<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 8v8"/><path d="M18 10c0 4-6 3-10 6"/>`).
- `multi-project`: stos warstw (`<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/>`).
- `closed-loop`: strzałka powrotu (`<polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/>`).

Rodzina ikon jest jedna: obrys, bez wypełnień, ta sama grubość co reszta `StrokeIcon`.

### 3.3 Markup pętli (kontrakt)
```html
<ol class="how-loop" aria-label="Closed-loop SDLC">
  <li class="how-loop-step" data-step="intake">
    <span class="how-loop-num" aria-hidden="true">01</span>
    <span class="how-loop-body">
      <strong class="how-loop-label">Intake</strong>
      <span class="how-loop-desc">Scope one Feature Request or approve a PR chain with the AI Intake Assistant.</span>
    </span>
  </li>
  …
  <li class="how-loop-step" data-step="maintenance" data-loops-back="true">
    <span class="how-loop-num" aria-hidden="true">07</span>
    <span class="how-loop-body">
      <strong class="how-loop-label">Maintenance
        <span class="how-loop-return" aria-hidden="true"><StrokeIcon size={14}>…strzałka powrotu…</StrokeIcon></span>
      </strong>
      <span class="how-loop-desc">Compare runs and turn an insight into the next Feature Request. The loop starts again.</span>
    </span>
  </li>
</ol>
```
- Numer pochodzi z indeksu i jest formatowany `padStart(2,'0')`, ale **nie jest** zapisany w stałej, żeby nie zmieniać kontraktu `HOW_SDLC_LOOP`.
- Bez `h3` i `h4`, bo licznik h4 = 8 musi zostać bez zmian. Tytuły są w `strong`.
- Natywny `<ol>` daje czytnikom ekranu kolejność. Informację o powrocie do intake przekazuje opis tekstowy, a ikona jest dekoracyjna (`aria-hidden`).

### 3.4 Layout responsywny
| Viewport | Układ | Szczegóły |
|---|---|---|
| < 640 px (w tym 375/390) | 1 kolumna, pionowa oś | `grid-template-columns: minmax(0,1fr)`, `gap: var(--space-12)`. Każdy krok to grid `auto minmax(0,1fr)` (numer + treść). Pionowa linia `::before` przy numerach, ten sam wzorzec co `.quality-gate::before` |
| 640–1023 px | 2 kolumny | `repeat(2, minmax(0,1fr))`, linia osi ukryta, każdy krok jest małą kartą. 7. krok `maintenance` zajmuje `grid-column: 1 / -1`, żeby zamknąć siatkę i wyróżnić powrót |
| ≥ 1024 px | 4 kolumny × 2 rzędy | `repeat(4, minmax(0,1fr))`, `gap: var(--space-16)`. Kroki 1–4 w rzędzie 1, kroki 5–7 w rzędzie 2. `maintenance` zajmuje `span 2`, co wizualnie domyka pętlę na końcu wiersza |

Nie stosujemy poziomego scrolla, sztywnych szerokości w px ani `white-space: nowrap` na opisach.

### 3.5 Tokeny i style (`src/styles/sections-flow.css`, sekcja `/* --- HOW LOOP --- */`)
```css
.how-loop {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-12);
  margin: 0 0 var(--space-48);
  padding: 0;
  list-style: none;
}
.how-loop::before {             /* oś tylko na mobile */
  content: '';
  position: absolute;
  inset: var(--space-16) auto var(--space-16) var(--space-16);
  border-inline-start: 1px solid var(--color-border);
}
.how-loop-step {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: var(--space-12);
  min-width: 0;
}
.how-loop-num {                 /* klon .quality-gate-num */
  position: relative;
  display: grid; place-items: center;
  inline-size: var(--space-32); block-size: var(--space-32);
  border: 1px solid var(--color-border-hover);
  border-radius: var(--radius-pill);
  background-color: var(--color-bg);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
  color: var(--color-fg-muted);
}
.how-loop-body { display: grid; gap: var(--space-4); min-width: 0; padding-top: var(--space-4); }
.how-loop-label {
  display: inline-flex; align-items: center; gap: var(--space-8);
  font-size: var(--text-small); font-weight: 600; line-height: var(--lh-subhead);
  color: var(--color-fg); overflow-wrap: anywhere;
}
.how-loop-desc { font-size: var(--text-small); line-height: var(--lh-body); color: var(--color-fg-muted); overflow-wrap: anywhere; }
.how-loop-return { display: inline-grid; color: var(--color-accent-brand); }
.how-loop-step[data-loops-back='true'] .how-loop-num {
  border-color: var(--color-accent-brand);
  color: var(--color-accent-brand);
  background-color: var(--color-accent-brand-soft);
}

@media (min-width: 640px) {
  .how-loop { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-16); }
  .how-loop::before { display: none; }
  .how-loop-step {
    padding: var(--space-16);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background-color: var(--color-bg-card);
  }
  .how-loop-step[data-loops-back='true'] { grid-column: 1 / -1; border-color: var(--color-border-hover); }
}
@media (min-width: 1024px) {
  .how-loop { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .how-loop-step[data-loops-back='true'] { grid-column: span 2; }
}
@media (forced-colors: active) {
  .how-loop::before, .how-loop-num, .how-loop-step { border-color: CanvasText; }
}
```
- Akcent brand pojawia się tylko na kroku `maintenance` (≈10% powierzchni bloku). Reszta jest neutralna.
- Light Mode działa automatycznie przez tokeny (`--color-bg-card` #fff, `--color-border` #e5e7eb, brand #2f5bff 5.17:1).
- Nie ma animacji, więc `prefers-reduced-motion` nie wymaga osobnej obsługi.

---

## 4. `#quality`: blok Code Health (FR-004, FR-005)

### 4.1 Pozycja
`.quality-layout` (grid z bramkami i sticky Live Stream) → **`article.code-health`** na pełnej szerokości `.container`, `margin-top: var(--space-48)`. Panel jest rodzeństwem `.quality-layout`, nie jego dzieckiem, więc sticky `.quality-live` kończy się naturalnie przed panelem.

### 4.2 Markup (kontrakt)
```html
<article class="code-health" aria-labelledby="code-health-heading">
  <header class="code-health-header">
    <span class="code-health-icon" aria-hidden="true"><StrokeIcon size={20}>…pulse…</StrokeIcon></span>
    <h3 id="code-health-heading" class="code-health-title">Code Health: keep the codebase maintainable with every change</h3>
    <p class="code-health-lead">Code Health is part of every ticket, not a separate scan. …</p>
  </header>
  <ul class="code-health-list">
    <li class="code-health-item" data-item="code-graph">
      <span class="code-health-item-icon" aria-hidden="true"><StrokeIcon size={16}>…</StrokeIcon></span>
      <span class="code-health-item-body">
        <strong class="code-health-item-title">Code Graph &amp; blast radius</strong>
        <span class="code-health-item-desc">Before planning, the Architect maps …</span>
      </span>
    </li>
    …
    <li class="code-health-item" data-item="run-evidence">
      … <a class="code-health-link" href="#telemetry">See telemetry</a>
    </li>
  </ul>
</article>
```
- H3 jest spójny z innymi H3 w sekcji (`quality-gate-title`). Brak `h4`.
- Link `See telemetry` jest jedynym elementem interaktywnym w panelu i jedyną akcją tekstową. To akcja drugorzędna, więc w panelu nie ma Primary CTA.
- Lead zawiera jawne zastrzeżenie „not a separate scan” (US2). Nie wolno go skracać.

### 4.3 Ikony pozycji (StrokeIcon 16, aria-hidden)
- Nagłówek: puls / EKG (`<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>`).
- `code-graph`: węzły grafu (`<circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 11l10-5M7 13l10 5"/>`).
- `code-wiki`: otwarta książka (`<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>`).
- `constitutions`: tarcza z checkiem (`<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><polyline points="9 12 11 14 15 10"/>`).
- `run-evidence`: wykres słupkowy (`<line x1="6" y1="20" x2="6" y2="12"/><line x1="12" y1="20" x2="12" y2="6"/><line x1="18" y1="20" x2="18" y2="14"/>`).

Developer może użyć istniejących ścieżek ikon z repo, jeśli mają tę samą semantykę. Warunek: jedna rodzina, bez wypełnień.

### 4.4 Layout
| Viewport | Nagłówek | Lista |
|---|---|---|
| < 768 px | Ikona nad tytułem, stos pionowy | 1 kolumna, `gap: var(--space-12)` |
| 768–1023 px | j.w. | 2 kolumny `repeat(2, minmax(0,1fr))` |
| ≥ 1024 px | Grid `auto minmax(0,1fr)`: ikona po lewej, tytuł i lead po prawej. Lead `max-width: 72ch` | 4 kolumny `repeat(4, minmax(0,1fr))`, `gap: var(--space-16)` |

### 4.5 Style (`src/styles/sections-flow.css`, sekcja `/* --- CODE HEALTH --- */`)
```css
.code-health {
  display: grid;
  gap: var(--space-24);
  margin-top: var(--space-48);
  padding: var(--space-24);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-bg-card);
  min-width: 0;
}
.code-health-header { display: grid; gap: var(--space-12); min-width: 0; }
.code-health-icon {               /* klon .how-pillar-icon */
  display: inline-grid; place-items: center;
  width: 40px; height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-accent-brand-soft);
  color: var(--color-accent-brand);
}
.code-health-title { margin: 0; font-size: var(--text-h3); font-weight: 600; line-height: var(--lh-subhead); color: var(--color-fg); overflow-wrap: anywhere; }
.code-health-lead { margin: 0; max-width: 72ch; font-size: var(--text-small); line-height: var(--lh-body); color: var(--color-fg-muted); }
.code-health-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-12); margin: 0; padding: 0; list-style: none; }
.code-health-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: var(--space-12);
  min-width: 0;
  padding: var(--space-16);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-soft);
}
.code-health-item-icon {
  display: inline-grid; place-items: center;
  width: var(--space-32); height: var(--space-32);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  color: var(--color-fg-muted);
}
.code-health-item-body { display: grid; gap: var(--space-4); min-width: 0; }
.code-health-item-title { font-size: var(--text-small); font-weight: 600; line-height: var(--lh-subhead); color: var(--color-fg); overflow-wrap: anywhere; }
.code-health-item-desc { font-size: var(--text-small); line-height: var(--lh-body); color: var(--color-fg-muted); overflow-wrap: anywhere; }
.code-health-link {
  justify-self: start;
  margin-top: var(--space-4);
  font-size: var(--text-small); font-weight: 600;
  color: var(--color-accent-brand);
  text-decoration: underline;
  text-underline-offset: 3px;
  border-radius: var(--radius-sm);
}
.code-health-link:hover { text-decoration-thickness: 2px; }
@media (min-width: 768px) { .code-health-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1024px) {
  .code-health { padding: var(--space-32); }
  .code-health-header { grid-template-columns: auto minmax(0, 1fr); column-gap: var(--space-16); }
  .code-health-icon { grid-row: span 2; }
  .code-health-list { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-16); }
}
@media (forced-colors: active) {
  .code-health, .code-health-item, .code-health-item-icon { border-color: CanvasText; }
}
```
- Głębię budujemy gradacją jasności: karta panelu (`--color-bg-card`) → pozycje (`--color-bg-soft`). Nie używamy cieni ani gradientów.
- Kontrast: `--color-fg-muted` na `--color-bg-soft` (dark #e4e4e7 na #09090b, light #334155 na #f8fafc) > 7:1. Link brand: dark 8.76:1, light 4.94:1 (AA).
- Ikony pozycji są neutralne, a akcent brand ma tylko ikona nagłówka i link (60-30-10).
- Link w `run-evidence` stoi w osobnym wierszu pod opisem (`display: grid` w body + `justify-self: start`). Ma obszar klikalny co najmniej 24 px wysokości (line-height × 14 px ≈ 23 px + margin). Akceptujemy to jako link inline, tak jak w innych sekcjach.

### 4.6 Nagłówek `#quality`
Eyebrow `QUALITY GATE &amp; CODE HEALTH` (encja `&amp;` jak dotąd). H2 bez zmian. Lead według §6. Żadna inna zmiana w `QualityGate.tsx` poza importem i renderem panelu.

---

## 5. `#cost-control` (FR-006)
- `ModeSelectionCard`: istniejący `h4` zmienia tekst na `Scope signals`. Klasa, poziom i styl zostają, licznik h4 = 8.
- `CODE_GRAPH_POINTS`: 2 punkty (§6) w istniejącej liście. Krótsza lista wymaga sprawdzenia, czy karta nie zostawia pustej przestrzeni. Wysokość karty jest content-driven, a CSS bez zmian.
- Lead według §6. Slider, `TierControl`, `KvCacheMeter` i `RoleRoutingList` bez zmian.

## 6. `#telemetry`, `#proof` (FR-007, FR-008)
- Wyłącznie zmiana tekstu leadu lub `.proof-credibility`. `<em>Asyncode builds Asyncode.</em>` zostaje na początku. Obie sekcje bez zmian layoutu.
- Liczby (`PROOF_STATS`, `78–94%`) bez zmian i z `tabular-nums` jak dotąd.

## 7. `#comparison` (FR-009)
- Nowy wiersz jest **pierwszy** w `<tbody>`. Używa istniejącej struktury komórek i atrybutów `data-label` (mobile card view), więc nie potrzebuje nowych klas.
- Strzałki `→` w etykiecie i wartości asyncode.ai to znaki tekstowe (U+2192). Na mobile komórki muszą się łamać, a istniejące `overflow-wrap` w tabeli wystarcza. Na 375 px wartość asyncode.ai (długi ciąg ze strzałkami) **musi się zawijać**: zero `nowrap`, a separatory są spacjami wokół `→`.
- Przemianowany wiersz Code Health zostaje w dotychczasowym miejscu. Razem 13 wierszy.
- Kolumna asyncode.ai zachowuje `--comparison-asyncode-bg`.

## 8. `#contact` (FR-010)
- H2 i lead według §6. Primary CTA (`START_STEPS` i przycisk rejestracji) bez zmian: jeden Primary na sekcję, kontakt pozostaje drugorzędny.

---

## 9. Stany (Filar 2): adaptacja dla treści statycznych

Wszystkie bloki tego feature są statyczne (stałe TS, brak fetchu), więc stany asynchroniczne **nie występują**. Kontrakt:

| Stan | `ol.how-loop` | `article.code-health` |
|---|---|---|
| Loading | Nie dotyczy. Renderowane synchronicznie, bez skeletonu | Nie dotyczy |
| Empty | Strażnik: przy pustej tablicy komponent nie renderuje `<ol>` (`HOW_SDLC_LOOP.length > 0 &&`). Test pilnuje dokładnie 7 pozycji | Przy pustej `CODE_HEALTH_ITEMS` nie renderuje `<ul>`, a nagłówek z leadem zostaje. Test pilnuje 4 pozycji |
| Error | Nie dotyczy (brak I/O). Błędy treści łapią testy regresyjne T004 (zakazane frazy, duplikaty H2) | Link `#telemetry` musi wskazywać istniejące ID (globalny test linków) |
| Overflow | `min-width: 0` + `overflow-wrap: anywhere` na label/desc. Dłuższe opisy rozpychają wysokość, nigdy szerokość. Siatka `minmax(0,1fr)` | j.w. Przy 4 kolumnach (≥1024) najdłuższy opis (`code-graph`, ~150 znaków) daje ok. 7–8 wierszy. Karty w rzędzie mają równą wysokość (grid stretch), co jest akceptowalne |

---

## 10. Dostępność
- `ol.how-loop` ma `aria-label="Closed-loop SDLC"`, a numery mają `aria-hidden`, bo kolejność ogłasza `<ol>`.
- `article.code-health` ma `aria-labelledby="code-health-heading"`. Hierarchia: H2 sekcji → H3 panelu. Ikony mają `aria-hidden="true"`.
- Link `See telemetry` ma opisowy tekst i globalny `:focus-visible`. Klik przewija do `#telemetry`, a `useActiveSection` podświetla nav „Telemetry & Proof” (QA §8 spec).
- Kontrasty: wszystkie pary tekstowe ≥ 4.5:1 w obu motywach (tokeny z udokumentowanymi wartościami w `tokens.css`).
- `forced-colors`: obramowania mają `CanvasText` (reguły w §3.5 i §4.5).
- Brak nowych elementów fokusowalnych poza jednym linkiem, więc kolejność tab się nie zmienia.

## 11. Responsywność: checklista weryfikacji
- **390×844 / 375**: `how-loop` 1 kolumna z osią, `code-health` 1 kolumna, tabela porównania w trybie kart. Zero poziomego scrolla (`document.scrollingElement.scrollWidth <= innerWidth`).
- **1440×900**: `how-loop` 4+3 (maintenance span 2), `code-health` 4 kolumny, nagłówek panelu z ikoną po lewej. Panel nie nachodzi na sticky `.quality-live`.
- Light i Dark: żadnych hardcoded kolorów, wszystko przez tokeny.

## 12. Kryteria akceptacji wizualnej (dla `visual_ui_review`)
1. W `#how` jest widoczna 7-krokowa pętla z wyróżnionym krokiem `Maintenance` (brand ring + ikona powrotu) między filarami a stepperem.
2. W `#quality` pod gridem bramek jest pełnoszerokościowy panel Code Health z H3, leadem „not a separate scan” i 4 pozycjami. Link `See telemetry` działa.
3. Brak poziomego overflow przy 375 px w `#how`, `#quality` i `#comparison`.
4. Brak nowych kolorów, cieni, gradientów i inline `style`, a licznik h4 = 8.
5. Nagłówki H2 w `main` są unikalne, a `multiple remotes from one place` nie występuje w `#how`…`#contact`.
