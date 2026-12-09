# UI/UX Spec: sekcja `#vscode` (Dual-Surface Workflow, Code Wiki & MCP)

**Powiązane:** `spec.md` (FR-001…FR-005), `plan.md`, `tasks.md` (T001–T004)
**Język UI:** EN-US. **Kierunek:** istniejący design system, monochromatyczny, prosty. Zero nowych tokenów, kolorów, bibliotek i stylów inline.

Układ i CSS z §6 sprawdzono na prototypie w headless Chromium: 320, 375, 768, 1024 i 1440 px, bez poziomego przewijania; wygląd obejrzano w Dark (1440) i Light (375, 1440). Pomiar użył szerszego fontu zastępczego, bo Inter nie jest dostarczany jako webfont.

## 1. Decyzje wiążące (różnice względem `plan.md`)

| # | Plan | Kontrakt UI | Powód |
|---|------|-------------|-------|
| 1 | Renderowany tylko aktywny panel | **Wszystkie 4 panele w DOM**, w jednej komórce siatki, przełączane przez `data-active` (wzorzec `HowStepper`) | Stała wysokość bez skoków; `aria-controls` każdej karty wskazuje istniejący element |
| 2 | Karty kroków <640 px w 1 kolumnie | **2×2 na wszystkich szerokościach <1024 px** | Na telefonie cztery wiersze odsuwają panel od klikniętej karty |
| 3 | `actionChips` | Nieinteraktywne `<li>`, nigdy `<button>` ani `<a>` | To ilustracja produktu; przycisk bez akcji byłby zepsutą interakcją |
| 4 | `.how-window` bez zmian | W tej sekcji `box-shadow: none` | `--shadow-card` ma ciemny cień także w Light i odstaje od kart możliwości |

Pozostałe ustalenia planu (pliki, montaż, testy, klasy) bez zmian.

## 2. Struktura

```text
section#vscode.section-vscode.section-pad.section-fade
└─ .container
   ├─ header.section-header            eyebrow · h2 · lead
   ├─ .vscode-walkthrough
   │  ├─ .vscode-tablist               4 × button.vscode-tab
   │  └─ .vscode-panel-stack           4 × .vscode-split-panel
   │     ├─ p.vscode-sync              .vscode-chip (kierunek) + zdanie
   │     └─ .vscode-split-grid         2 × article.how-window.vscode-surface-pane
   ├─ ul.vscode-capabilities-grid      6 × li.vscode-capability-card
   └─ .vscode-cta-bar                  .cta-btn + .cta-btn-secondary
```

**Karta kroku:** `.vscode-tab-num` (`aria-hidden`) → `.vscode-tab-label` → `.vscode-tab-desc`.
**Okno:** `.how-window-bar` (kropki `aria-hidden`, `.how-window-title`, `.how-window-note`) → `.how-window-body`: `div` z `p.vscode-role` i `h3.vscode-pane-title`, `p.vscode-pane-summary`, `ul.vscode-surface-list` (3 × `li.vscode-surface-row[data-tone]`: `.vscode-surface-label` + `.vscode-surface-detail`), `ul.vscode-chips` (`li.vscode-chip`).
**Karta możliwości:** `.vscode-capability-icon` → `.vscode-capability-eyebrow` → `h3.vscode-capability-title` → `p.vscode-capability-desc` → `ul.vscode-chips`.

Role okien, stałe w każdym kroku: lewe `Product Owner / Client (Web)`, notka `Web panel`; prawe `Engineer / Tech Lead (VS Code)`, notka `VS Code`. Na mobile Web jest nad VS Code.

| | <768 px | 768–1023 px | ≥1024 px |
|---|---|---|---|
| Karty kroków | 2×2 (opisy od 640 px) | 2×2 | 4×1 |
| Split-screen | 1 kolumna | 1 kolumna | 2 równe kolumny |
| Karty możliwości | 1 kolumna | 2 kolumny | 3 kolumny |
| CTA | pełna szerokość <480 px | w rzędzie | w rzędzie, wyśrodkowane |

## 3. Copy: nagłówek i CTA

| Element | Treść |
|---|---|
| Eyebrow | `VS CODE EXTENSION · MCP · CODE WIKI` |
| H2 | `Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.` |
| Lead | Engineers never leave the IDE. They review with zero `git stash`, get live file-collision protection, monitor remote and local projects together, and learn any codebase with Code Wiki. |
| Primary CTA | `Start free ($0)` → `PANEL_REGISTER_FREE_URL` |
| Secondary CTA | `Book a live demo` → `#contact` (kotwica, jak w Hero) |

Backticki w treści oznaczają `<code>`, a `**…**` `<strong>`.

## 4. Copy: walkthrough

Wszystkie kroki opowiadają jeden przykład (eksport faktur do CSV). Dane są ilustracyjne, bez metryk. Każde okno ma **dokładnie 3 wiersze**, co utrzymuje równą wysokość paneli. W nawiasie podano `data-tone`; bez nawiasu `default`.

### 01 · Submit & scope

- **id:** `submit` · **Opis karty:** A PO describes it. Engineers see it at once.
- **Sync:** `Web → VS Code` · The approved request appears in the engineer’s sidebar.

| | Web (lewe) | VS Code (prawe) |
|---|---|---|
| Tytuł okna | New Feature Request | Multi-Project Cockpit |
| H3 | Describe the outcome, not the code | The task is already in your sidebar |
| Summary | AI Intake turns plain language, screenshots, or a full PRD into a scoped request. | The full context arrives with it, so there is no browser tab to keep open. |
| Wiersz 1 | **Request:** “Let customers export invoices as CSV.” | **Request:** CSV export for invoices |
| Wiersz 2 | **Attachments:** `invoices-mockup.png`, `prd.md` | **Context:** Brief, screenshot, and PRD attached |
| Wiersz 3 | **Scope:** Confirmed by the Product Owner (`success`) | **Status:** Ready for spec |
| Chipy | AI Intake · Screenshots · PRD | Full context attached |

### 02 · Inspect & steer

- **id:** `supervise` · **Opis karty:** Read the spec. Correct course before code.
- **Sync:** `Web ↔ VS Code` · Replies from both sides land in one shared task thread.

| | Web (lewe) | VS Code (prawe) |
|---|---|---|
| Tytuł okna | Task thread | spec.md (read-only) |
| H3 | Answer questions in plain language | Read the plan before code is written |
| Summary | The PO follows progress and unblocks the agent without reading a line of code. | Specs open as read-only editor tabs. Reply to the agent or swap it on the spot. |
| Wiersz 1 | **Needs input:** `awaiting_user_input` (`warning`) | **Spec:** `spec.md` |
| Wiersz 2 | **Question:** “Should exports include archived invoices?” | **UI contract:** `ui-spec.md` |
| Wiersz 3 | **PO reply:** “Yes, with a status column.” | **Your reply:** “Reuse our existing table export helper.” |
| Chipy | Shared thread | Reply · Swap Agent |

### 03 · Execute & verify

- **id:** `execute` · **Opis karty:** Agents build and test in an isolated worktree.
- **Sync:** `Cloud → Web + VS Code` · Both sides watch the same run, live.

| | Web (lewe) | VS Code (prawe) |
|---|---|---|
| Tytuł okna | Live progress | Agent stream |
| H3 | See progress without asking for it | Agents work. Your files stay put. |
| Summary | Each stage updates live while agents build and automated tests check the result. | Cloud agents run in their own worktree. The radar warns you when edits overlap. |
| Wiersz 1 | **Spec:** Approved (`success`) | **Workspace:** Isolated `git worktree` |
| Wiersz 2 | **Build:** In progress | **Stream:** Live over `SSE` |
| Wiersz 3 | **Tests:** Run next | **Collision:** `src/invoices/export.ts` also has local edits (`warning`) |
| Chipy | Live status · Automated test gate | File-Collision Radar · Zero git stash |

### 04 · Review & merge

- **id:** `review` · **Opis karty:** Try the preview. Read the diff. Ship.
- **Sync:** `Web ↔ VS Code` · The PO accepts the result. The engineer merges it.

| | Web (lewe) | VS Code (prawe) |
|---|---|---|
| Tytuł okna | Preview | Virtual Diff (read-only) |
| H3 | Try the real feature, then sign off | Review, then merge or take over |
| Summary | Every branch gets a running preview, so acceptance is a click-through, not a guess. | Inspect the change without touching your branch. Merge it, or continue locally. |
| Wiersz 1 | **Preview:** `*.asyncode.dev` | **Diff:** `asyncode-worktree://` |
| Wiersz 2 | **Check:** CSV export includes the status column | **Preview:** `*.asyncode.dev` |
| Wiersz 3 | **Sign-off:** Accepted by the Product Owner (`success`) | **Local work:** Untouched, no `git stash` (`success`) |
| Chipy | Live preview | Merge PR · Checkout in New Local Worktree |

## 5. Copy: karty możliwości

Ikony: `<StrokeIcon size={20}>` z poniższymi ścieżkami. Kolor `--color-fg`, bez akcentu marki.

**1. `ZERO GIT STASH` · Virtual Diffs & 1-Click Worktree Takeover** (`id: virtual-diffs`)
Review agent changes as read-only `asyncode-worktree://` diffs. To continue by hand, choose **Checkout in New Local Worktree**. Your uncommitted work stays untouched.
Chipy: Read-only diffs · 1-click takeover
```html
<circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M6 8.5V21" /><path d="M11 6h4a3 3 0 0 1 3 3v6.5" />
```

**2. `5-SECOND DELEGATION` · Code Dispatch & Unified Intake Chat** (`id: code-dispatch`)
Select code, press `Cmd+Alt+A` or `Ctrl+Alt+A`, and send it as a task. Or scope the work first in Unified Intake Chat.
Chipy: Any editor selection · Chat in VS Code
```html
<path d="M21 3 10 14" /><path d="M21 3l-7 18-4-7-7-4 18-7z" />
```

**3. `COLLISION PROTECTION` · Live File-Collision Radar** (`id: collision-radar`)
Get a warning over `SSE` when a cloud agent edits a file you have changed locally, before it becomes a merge conflict.
Chipy: Live SSE alerts · Uncommitted files
```html
<circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="M12 12l6.4-6.4" />
```

**4. `MULTI-PROJECT COCKPIT` · Monitor Remote & Local Repos Together** (`id: cockpit`)
Follow Feature Requests, pipeline stages, and agent streams for cloud and local repositories in one VS Code sidebar.
Chipy: Remote + local · One sidebar
```html
<rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /><path d="M13 9h4" /><path d="M13 13h4" />
```

**5. `CODE WIKI & CODEBASE Q&A` · DeepWiki-Style Onboarding** (`id: code-wiki`)
Browse architecture at `asyncode-wiki://`, check the blast-radius of a change, and ask questions about your code. Turn any answer into a task.
Chipy: Blast-radius · Codebase Q&A · Insight → FR
```html
<path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z" /><path d="M12 6.5v14" />
```

**6. `WORKS WITH YOUR AI STACK` · Companion MCP Server** (`id: mcp`)
`@sfaas/mcp-server` brings asyncode.ai to the assistants you already use through 7 stdio tools.
Chipy: 7 stdio tools · Copilot Chat · Cursor · Windsurf · Claude Code · Antigravity
```html
<path d="M9 3v5" /><path d="M15 3v5" /><path d="M6 8h12v3a6 6 0 0 1-12 0V8z" /><path d="M12 17v4" />
```

## 6. CSS: `src/styles/vscode-workflow.css` (komplet)

```css
.section-vscode {
  border-block: 1px solid var(--color-border);
  background-color: var(--color-bg-soft);
}
.section-vscode .section-header { max-width: 800px; }
.section-vscode .section-heading { text-wrap: balance; }
.section-vscode code { max-width: 100%; overflow-wrap: anywhere; }

/* Tabs: 2×2 below 1024px, 4×1 above */
.vscode-tablist {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-8);
}
.vscode-tab {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  min-width: 0;
  min-height: 64px;
  padding: var(--space-12) var(--space-16);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: transparent;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}
.vscode-tab:hover { border-color: var(--color-border-hover); background-color: var(--color-bg-card); }
.vscode-tab[aria-selected='true'] {
  border-color: var(--color-fg);
  background-color: var(--color-bg-card);
  box-shadow: inset 0 2px 0 var(--color-fg);
}
.vscode-tab-num {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--color-fg-subtle);
}
.vscode-tab-label { font-size: var(--text-body); font-weight: 600; line-height: var(--lh-subhead); color: var(--color-fg); }
.vscode-tab-desc { display: none; font-size: var(--text-small); line-height: 1.5; color: var(--color-fg-muted); }
.vscode-tab[aria-selected='true'] .vscode-tab-num { color: var(--color-fg); }

/* All 4 panels share one grid cell, so the height never changes between steps */
.vscode-panel-stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin-top: var(--space-16);
}
.vscode-split-panel {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  min-width: 0;
  border-radius: var(--radius-lg);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--transition-mid);
}
.vscode-split-panel[data-active='true'] { opacity: 1; visibility: visible; pointer-events: auto; }

.vscode-sync {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8) var(--space-12);
  font-size: var(--text-small);
  line-height: 1.5;
  color: var(--color-fg-muted);
}
.vscode-split-grid { flex: 1; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-16); }

.vscode-surface-pane { box-shadow: none; }
.vscode-surface-pane .how-window-body { flex: 1; gap: var(--space-16); }
.vscode-role {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-fg-subtle);
}
.vscode-pane-title { font-size: var(--text-h3); font-weight: 600; line-height: var(--lh-subhead); color: var(--color-fg); }
.vscode-pane-summary { font-size: var(--text-small); line-height: var(--lh-body); color: var(--color-fg-muted); }
.vscode-surface-list { border: 1px solid var(--color-border); border-radius: var(--radius-sm); background-color: var(--color-bg-soft); }
.vscode-surface-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding: var(--space-12);
  font-size: var(--text-small);
  line-height: 1.5;
}
.vscode-surface-row + .vscode-surface-row { border-top: 1px solid var(--color-border); }
.vscode-surface-label { font-family: var(--font-mono); font-size: var(--text-xs); line-height: 1.75; color: var(--color-fg-subtle); }
.vscode-surface-detail { min-width: 0; color: var(--color-fg); overflow-wrap: anywhere; }
.vscode-surface-row[data-tone='warning'] .vscode-surface-label { color: var(--color-accent-warning); }
.vscode-surface-row[data-tone='success'] .vscode-surface-label { color: var(--color-accent-success); }

.vscode-chips { display: flex; flex-wrap: wrap; gap: var(--space-8); margin-top: auto; }
.vscode-chip {
  max-width: 100%;
  padding: 2px var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background-color: var(--color-bg-soft);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.5;
  color: var(--color-fg);
  overflow-wrap: anywhere;
  cursor: default;
}

/* Capability cards */
.vscode-capabilities-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-16);
  margin-top: var(--space-64);
}
.vscode-capability-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-8);
  min-width: 0;
  padding: var(--space-24);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-bg-card);
  transition: border-color var(--transition-fast);
}
.vscode-capability-card:hover { border-color: var(--color-border-hover); }
.vscode-capability-icon {
  display: inline-grid;
  place-items: center;
  width: var(--space-40);
  height: var(--space-40);
  margin-bottom: var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-fg);
}
.vscode-capability-eyebrow {
  font-family: var(--font-mono);
  font-size: var(--text-eyebrow);
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-fg-subtle);
}
.vscode-capability-title { font-size: var(--text-h3); font-weight: 600; line-height: var(--lh-subhead); color: var(--color-fg); text-wrap: balance; }
.vscode-capability-desc { margin-bottom: var(--space-8); font-size: var(--text-small); line-height: var(--lh-body); color: var(--color-fg-muted); }

.vscode-cta-bar { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-12); margin-top: var(--space-48); }

@media (max-width: 479px) {
  .vscode-cta-bar > a { width: 100%; }
}
@media (min-width: 640px) {
  .vscode-tab-desc { display: block; }
  .vscode-surface-row { grid-template-columns: 112px minmax(0, 1fr); gap: var(--space-12); }
}
@media (min-width: 768px) {
  .vscode-capabilities-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1024px) {
  .vscode-tablist { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .vscode-split-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .vscode-capabilities-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-24); }
}
@media (prefers-reduced-motion: reduce) {
  .vscode-tab, .vscode-split-panel, .vscode-capability-card { transition: none; }
}
```

`:focus-visible` (2 px `--color-accent`) pochodzi z `globals.css`; nie nadpisywać.

## 7. Interakcje i dostępność

- **Mysz:** klik aktywuje krok. Brak autoodtwarzania i przełączania scrollem.
- **Klawiatura:** strzałki (z zawijaniem), `Home`, `End`, `Enter`, `Space`; kombinacje z `Alt`/`Ctrl`/`Meta` ignorowane. Fokus przechodzi z `preventScroll: true`.
- **Karty:** `tablist` z `aria-label="Dual-surface workflow steps"`; `id="vscode-tab-01"`, `aria-controls="vscode-panel-01"`, roving `tabIndex`.
- **Panele:** `role="tabpanel"`, `aria-labelledby="vscode-tab-01"`, `data-active="true|false"`, `tabIndex` 0 dla aktywnego i −1 dla pozostałych. Nieaktywne ukrywa `visibility: hidden` (także przed czytnikiem).
- **Testy:** treść bieżącego kroku sprawdzać w `.vscode-split-panel[data-active="true"]`, bo w DOM są wszystkie cztery.
- **Ruch:** tylko przenikanie `opacity` 200 ms; wyłączone przy `prefers-reduced-motion`.
- **Kolor** nigdy nie jest jedynym nośnikiem: `warning` i `success` barwią etykietę, a znaczenie niesie tekst.
- **Nagłówki:** `h2` → `h3` (okna i karty). Bez `h4`–`h6`.

## 8. Stany

| Stan | Zachowanie |
|---|---|
| Loading / Error / Empty | Nie występują: treść jest statyczna, bez zapytań i formularzy. Nie dodawać skeletonów. |
| Domyślny | Krok 01 aktywny |
| Karta: spoczynek / hover / aktywna | Obrys `--color-border` / `--color-border-hover` + tło karty / obrys `--color-fg` + górna linia 2 px |
| Overflow | Tytuł okna przycina się wielokropkiem; `code`, chipy i wiersze się zawijają |

Aktywny link `VS Code & MCP` działa przez istniejący scroll-spy; nie zmieniać kolejności `NAV_LINKS`.

## 9. Kryteria wizualnego audytu (P0/P1)

1. Kroki 01–04 zmieniają **oba** okna, myszą i klawiaturą, a wysokość sekcji się nie zmienia.
2. Brak poziomego przewijania przy 375, 768, 1024 i 1440 px w Light i Dark.
3. Siatka kart 3 / 2 / 1 kolumna; chipy wyrównane do dołu kart w rzędzie.
4. Jeden Primary CTA w sekcji; chipy nie wyglądają ani nie działają jak przyciski.
5. `#vscode` ląduje pod topbarem, a link w nawigacji się podświetla.
6. Sąsiednie sekcje (`#ai-assistant`, `#how`) bez zmian wyglądu.
