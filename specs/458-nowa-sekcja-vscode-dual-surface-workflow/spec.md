# Feature Specification: Nowa sekcja `#vscode` — Dual-Surface Workflow (PO in Web ↔ Engineer in VS Code), Code Wiki & MCP

**Branch**: `458-nowa-sekcja-vscode-dual-surface-workflow` | **Complexity**: MEDIUM | **UI Scope**: YES

## Problem & Goal
Dodanie na stronie głównej `asyncode.ai` (język **EN-US**) nowej sekcji `<section id="vscode">` prezentującej **VS Code Extension**, **Code Wiki** oraz companion **MCP Server (`@sfaas/mcp-server`)** jako kluczowy wyróżnik produktu w modelu Dual-Surface Workflow (Product Owner / Client w panelu Web ↔ Engineer / Tech Lead w VS Code).

Sekcja dopełnia zadeklarowane wcześniej kotwice `#vscode` w górnej nawigacji (`NAV_LINKS`: `"VS Code & MCP"`) oraz w sekcji Hero (`"Explore VS Code Extension"`), zapewniając płynny skok do sekcji i aktywne podświetlenie linku w topbarze podczas przewijania.

## Placement & Navigation Integration
- **FR-001 (Umiejscowienie i scroll-spy w `src/App.tsx`)**:
  - Komponent `<VsCodeWorkflow />` renderujący `<section id="vscode" className="section-vscode section-pad section-fade" aria-labelledby="vscode-heading">` musi zostać osadzony w `src/App.tsx` bezpośrednio po `<AiAssistantShowcase />` (`#ai-assistant`) i przed `<HowItWorks />` (`#how`).
  - Kanoniczna kolejność 12 sekcji wewnątrz `<main id="main-content">` to: `hero`, `shift`, `ai-assistant`, `vscode`, `how`, `quality`, `cost-control`, `telemetry`, `proof`, `comparison`, `pricing`, `contact`.
  - Istniejący wpis w `src/constants/navigation.ts` (`{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }`) pozostaje bez zmian; `useActiveSection(NAV_SECTION_IDS)` automatycznie obserwuje `#vscode` i aktywuje link `.topbar-nav a[href="#vscode"]` (`.is-active`, `aria-current="location"`).
  - Sekcja musi używać klasy `section-fade` kompatybilnej z `useSectionFade()` oraz przestrzegać `scroll-margin-top: var(--topbar-h)`.

## Functional Requirements & Content Contract (EN-US)
- **FR-002 (Nagłówek sekcji)**:
  - Eyebrow (`.section-eyebrow`): `VS CODE EXTENSION · MCP · CODE WIKI`
  - Heading H2 (`id="vscode-heading"`, `.section-heading`): `Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.`
  - Lead (`.section-lead`): Zwięzły opis w EN-US podkreślający brak przełączania IDE, brak `git stash`, ochronę przed kolizjami plików w czasie rzeczywistym (live file-collision protection), monitoring wielu projektów (multi-project monitoring) oraz wbudowane Code Wiki. Zero zmyślonych metryk i zero polskich znaków.

- **FR-003 (Interaktywny 4-krokowy Split-Screen Walkthrough `01`–`04`)**:
  - Sekcja zawiera interaktywny kontroler 4 kroków (`01`, `02`, `03`, `04`) zrealizowany w standardzie WAI-ARIA Tabs (`role="tablist"`, 4 przyciski `role="tab"` z `aria-selected`, `aria-controls`, roving `tabIndex`, powiązane z aktywnym panelem `role="tabpanel"` i `aria-labelledby`).
  - Pełna obsługa myszy (kliknięcie) i klawiatury: `ArrowRight`, `ArrowDown` (następny krok cyklicznie), `ArrowLeft`, `ArrowUp` (poprzedni krok cyklicznie), `Home` (krok `01`), `End` (krok `04`), `Enter` i `Space` (aktywacja kroku), z przeniesieniem fokusu bez niepożądanego skoku viewportu.
  - Widok Split-Screen zestawia równolegle dwa monochromatyczne okna powierzchni roboczych (obok siebie na desktopie, jedno pod drugim na mobile):
    - **Left pane**: `Product Owner / Client (Web)` — kontekst akcji po stronie panelu Web.
    - **Right pane**: `Engineer / Tech Lead (VS Code)` — kontekst akcji po stronie rozszerzenia VS Code.
  - Treść poszczególnych kroków (EN-US, semantyczne tagi `<code>` dla ścieżek/protokołów/komend):
    - **Step `01`**: PO zgłasza zadanie w Web (AI Intake, załączone screenshots / PRD, zatwierdzenie szkicu FR) ↔ Inżynier widzi nowe zadanie na żywo w pasku bocznym VS Code bez przerywania pracy na lokalnej gałęzi.
    - **Step `02`**: PO śledzi etap analizy specyfikacji i pytania doprecyzowujące w Web ↔ Inżynier przegląda `spec.md` i `ui-spec.md` w trybie read-only bezpośrednio w VS Code, odpowiada inline (**Reply**) lub przełącza model/agenta (**Swap Agent**).
    - **Step `03`**: PO obserwuje postęp wykonania i bramek weryfikacji w Web ↔ Chmura wykonuje kod i testy w izolowanym `git worktree` ze strumieniem zdarzeń **live SSE** oraz aktywnym **File-Collision Radar** ostrzegającym o nakładających się edycjach plików.
    - **Step `04`**: PO weryfikuje podgląd na żywo pod adresem `*.asyncode.dev` i zatwierdza wynik w Web ↔ Inżynier przegląda **Virtual Diff** (`asyncode-worktree://`) bez `git stash`, a następnie wybiera **Merge PR** lub **Checkout in New Local Worktree**.
  - Makiety okien w panelach Left/Right są wyłącznie prezentacyjne (brak nieaktywnych formularzy czy zagnieżdżonych pustych linków wewnątrz mocków, aby zachować czystą nawigację klawiaturą).

- **FR-004 (Siatka 6 kart możliwości — 2×3 desktop, 2 kolumny tablet, 1 kolumna mobile)**:
  - Renderowana jako semantyczna lista (`ul.vscode-capabilities-grid` z 6 elementami `li > article.vscode-cap-card`), każda karta zawiera ikonę z `StrokeIcon` (`size={20}`, `aria-hidden="true"`), mono eyebrow, nagłówek `h3`, zwięzły opis w EN-US z semantycznymi `<code>` oraz opcjonalne kompaktowe etykiety mono:
    1. **Eyebrow**: `ZERO GIT STASH` — **Title**: `Virtual Diffs & 1-Click Worktree Takeover` — opis wirtualnych diffów `asyncode-worktree://` bez naruszania lokalnego working tree i 1-klikowego przejęcia zadania w nowym lokalnym `git worktree`.
    2. **Eyebrow**: `5-SECOND DELEGATION` — **Title**: `Code Dispatch & Unified Intake Chat` — opis wysyłki zaznaczonego fragmentu kodu skrótem `Cmd+Alt+A` / `Ctrl+Alt+A` (Code Dispatch) oraz Unified Intake Chat prosto z VS Code.
    3. **Eyebrow**: `COLLISION PROTECTION` — **Title**: `Live File-Collision Radar` — opis detekcji w czasie rzeczywistym, gdy lokalne edycje inżyniera nachodzą na pliki modyfikowane przez agentów w chmurze.
    4. **Eyebrow**: `MULTI-PROJECT COCKPIT` — **Title**: `Monitor Remote & Local Repos Together` — opis jednego kokpitu monitorującego równolegle zdalne projekty w chmurze i lokalne repozytoria.
    5. **Eyebrow**: `CODE WIKI & CODEBASE Q&A` — **Title**: `DeepWiki-Style Onboarding & Blast-Radius` — opis dokumentacji `asyncode-wiki://`, interaktywnego Codebase Q&A, analizy blast-radius oraz ścieżki `Insight -> FR`.
    6. **Eyebrow**: `WORKS WITH YOUR AI STACK` — **Title**: `Companion MCP Server (@sfaas/mcp-server)` — opis towarzyszącego serwera MCP `@sfaas/mcp-server` udostępniającego `7 stdio tools` dla Copilot Chat, Cursor, Windsurf, Claude Code oraz Antigravity.

- **FR-005 (CTA sekcji)**:
  - Pasek działań na dole sekcji (`.vscode-cta-bar`) zawiera dwa natywne linki:
    - Primary CTA (`.cta-btn`): `"Start free ($0)"` wskazujący na `PANEL_REGISTER_FREE_URL` (`https://panel.asyncode.ai/en/register?plan=free`, otwierany w tej samej karcie, bez `target="_blank"`).
    - Secondary CTA (`.cta-btn-secondary`): `"Book a live demo"` wskazujący na `#contact`.

## Design, Accessibility & Quality Constraints
- **Estetyka i motywy (Light & Dark)**: Ściśle monochromatyczna estetyka projektu z subtelnymi semantycznymi akcentami z `src/styles/tokens.css` (`--color-bg`, `--color-bg-soft`, `--color-bg-card`, `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`, `--color-border`, `--color-accent-brand`, `--color-accent-success`, `--color-accent-success-on-soft`, `--color-accent-warning`, `--color-accent-info`). Zakaz wpisywania kolorów hex lub twardych nazw fontów `monospace` w dedykowanym arkuszu `src/styles/vscode-workflow.css`.
- **Zero inline styles**: Zero atrybutów `style="..."` w wyrenderowanym DOM (wymóg testów regresyjnych `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx`, `tests/sales-sections.test.tsx`).
- **Hierarchia nagłówków**: Sekcja używa wyłącznie `h2` (`#vscode-heading`) oraz `h3` (nagłówki paneli/kart). Zero `h4`, `h5`, `h6` — zapewnia brak przeskoków poziomów i zachowuje istniejący kontrakt liczby `h4` w `tests/landing-page-ui.test.tsx`.
- **Responsywność i brak overflow**: Pełna responsywność w zakresie `375px–1440px+` bez poziomego przewijania; na mobile Split-Screen układa panele pionowo, pasek kroków `01`–`04` mieści się bez rozpychania szerokości, a długie tokeny (`asyncode-worktree://`, `@sfaas/mcp-server`) łamią się bezpiecznie (`min-width: 0`, `overflow-wrap: anywhere`).
- **Reduced motion & kontrast**: Reguła `@media (prefers-reduced-motion: reduce)` wyłącza przejścia w sekcji; wszystkie teksty i odznaki statusu spełniają kontrast WCAG AA (`>= 4.5:1`) w Light i Dark mode.
- **Zero zmyślonych metryk**: Nie wolno dodawać niepotwierdzonych liczb wydajnościowych, cenowych ani statystyk (dopuszczone są wyłącznie fakty ze specyfikacji: 4 kroki `01`–`04`, `5-SECOND DELEGATION`, `7 stdio tools`, `$0`).

## Edge Cases & Regression Impact
- Wszystkie dotychczasowe obejścia forward-declared anchor dla `#vscode` w testach (`tests/page-architecture.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/sales-sections.test.tsx`) muszą zostać usunięte, ponieważ `#vscode` staje się realnym celem kotwicy w DOM.
- Test scroll-spy w `tests/topbar-navigation.test.tsx` musi obserwować prawdziwy element `section#vscode` z `<App />` (zamiast ręcznie wstrzykiwać atrapę do `document.body`, co tworzyłoby duplikat ID `#vscode`).
- Brak jakiejkolwiek regresji w pozostałych 11 sekcjach, w tym w `Hero`, `AiAssistantShowcase`, `HowItWorks`, `Pricing`, `Comparison` oraz `Footer`.

## Verification & Manual QA Checklist (for Visual UI Review / Human QA)
- [ ] Desktop `1440px` & `1280px` (Dark + Light): sekcja `#vscode` pojawia się bezpośrednio po `#ai-assistant`, link `"VS Code & MCP"` w topbarze podświetla się po przewinięciu do sekcji, a kliknięcie `"Explore VS Code Extension"` w Hero przewija dokładnie do `#vscode`.
- [ ] Split-Screen Walkthrough (`01`–`04`): przełączanie myszą oraz klawiaturą (`Tab`, `ArrowLeft`/`ArrowRight`, `Home`/`End`) płynnie aktualizuje oba równoległe panele (Web po lewej, VS Code po prawej), z widocznym pierścieniem `:focus-visible`.
- [ ] Siatka 6 kart możliwości: układ `2×3` (3 kolumny × 2 wiersze) na desktopie, 2 kolumny na tablecie, 1 kolumna na mobile `375px`, równe odstępy i brak uciętych tokenów mono.
- [ ] Mobile `375px` (Dark + Light): zero poziomego przewijania (`scrollWidth <= innerWidth`), czytelny układ pionowy paneli Web i VS Code, CTA `"Start free ($0)"` i `"Book a live demo"` wygodne do kliknięcia (min. 44px wysokości).
- [ ] Automatyczne bramki CLI: `npm run typecheck`, `npm test` oraz `npm run build` przechodzą z kodem wyjścia 0.
