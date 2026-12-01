# Spec: Redesign sekcji 3 — „Not a black-box coder. An auditable engineering pipeline.”

**Branch**: `267-redesign-sekcji-3-audytowalny-pipeline-n` · **Role**: architekt + designer przypięci do `claude-opus-5-5`
**Sekcja**: `section#capabilities` (dziś `src/components/USP.tsx`, style `src/styles/sections.css` → blok „Section 3: Capabilities / USP”)

## 1. Problem
Sekcja 3 jest dziś siatką 8 identycznych kafli (`.usp-grid` 4×2 → 2 → 1 kolumna, `.usp-card` z ikoną 24 px w szarym boxie i długim opisem 40–90 słów). Wizualnie jest nieodróżnialna od sąsiadów:
- sekcja 2 `TheShift` — tło `--color-bg-soft`, 2 karty z obramowaniem,
- sekcja 4 `HowItWorks` — tło `--color-bg`, 4 karty z obramowaniem i numerami `01–04`.

Treść dubluje sekcje 4 (`HowItWorks`) i 5 (`MultiLlmCostControl`), a nie odpowiada na obietnicę nagłówka: *co dokładnie klient może zaudytować*.

## 2. Cel
Zastąpić siatkę kafli **„audit rail”** — semi-abstrakcyjną linią pipeline’u na przezroczystej siatce (blueprint grid), z 4 punktami kontrolnymi (checkpointami). Każdy checkpoint to duża ikona w pierścieniu „węzła” na linii przepływu, krótki tytuł, 1–2 zdania i „artefakt-dowód” w formie chipa `<code>` (to, co klient faktycznie może otworzyć i sprawdzić).

## 3. User Stories
- **US1 (odwiedzający, desktop)**: Jako CTO przeglądający stronę na desktopie chcę w ~5 s zobaczyć 4 konkretne punkty audytu połączone linią przepływu, żeby zrozumieć, że pipeline jest przejrzysty, a nie „czarną skrzynką”.
- **US2 (odwiedzający, mobile)**: Jako użytkownik telefonu chcę czytelnej pionowej osi z tymi samymi 4 checkpointami, bez poziomego przewijania i bez ściśniętego tekstu.
- **US3 (motyw)**: Jako użytkownik jasnego lub ciemnego motywu (`html[data-theme]`) chcę, żeby siatka, linia i węzły były czytelne (kontrast tekstu ≥ WCAG AA), a siatka nie konkurowała z tekstem.
- **US4 (zespół marketingu/dev)**: Jako osoba edytująca stronę chcę zmienić tekst, ikonę lub liczbę kroków (3–5) edytując jedną tablicę danych, bez dotykania layoutu/CSS.

## 4. Treść (copy — finalna, EN, jak reszta strony)
Nagłówki sekcji (bez zmian — kontrakt nawigacji i testów):
- eyebrow: `BUILT FOR REAL CODEBASES`
- h2: `Not a black-box coder. An auditable engineering pipeline.`
- lead (NOWY): `Every ticket leaves a trail you can open, question, and verify — from the first plan to the merged Pull Request.`

Checkpointy (kolejność = kolejność na osi):

| # | id | Tytuł (h3) | Opis | Artefakt (chip, `<code>`) | Ikona |
|---|----|-----------|------|---------------------------|-------|
| 1 | `plan-on-record` | Plans you can read before code exists | An Architect maps your repo and commits the spec, plan, and atomic tasks first. You review intent, not a guess. | `spec.md · plan.md · tasks.md` → trzy osobne `<code>`: `spec.md`, `plan.md`, `tasks.md` | dokument z liniami |
| 2 | `independent-review` | A second model reviews every diff | A Reviewer from a different LLM family audits each change, fixes what it flags, and adds missing tests before anything merges. | `APPROVED` | tarcza z ✓ |
| 3 | `visible-changes` | Every change visible — and runnable | Per-branch previews on ephemeral multi-DB environments and live execution streams let owners and clients inspect the result, not just the diff. | `*.asyncode.dev` | okno przeglądarki z okiem/kursorem |
| 4 | `full-trail` | A full trail for every ticket | Models used, reviewer verdicts, and per-step token and USD cost are logged per ticket, behind role-based access. | `per-step cost log` (zwykły tekst w chipie, nie `<code>`) — patrz uwaga | lista / log z znacznikiem czasu |

Uwagi do copy:
- Teksty krótkie: tytuł ≤ 7 słów, opis ≤ 26 słów. Żadnych twierdzeń spoza istniejących funkcji produktu (wszystkie fakty pochodzą z obecnych sekcji 3/4/5/6).
- Chip 4 jest etykietą (`<span>`), nie tokenem technicznym — nie owijać w `<code>`.
- Usunięte z sekcji 3 treści pozostają na stronie w innych sekcjach (zweryfikowane w kodzie): multi-LLM routing, KV-cache, `cli:openai`/`cli:anthropic`, `awaiting_user_input` → `MultiLlmCostControl`; `git worktree`, Epic, Code Graph, intake → `HowItWorks`; RBAC → `Comparison`/`UseCases`. Jedyny fakt obecny wyłącznie w sekcji 3 (efemeryczne środowiska multi-DB) przenosimy do opisu checkpointu 3. Lista nazw silników (MySQL, PostgreSQL, SQLite, MongoDB) świadomie znika (zbyt szczegółowa dla krótkiego copy).

## 5. UI Spec (designer)
### 5.1 Motyw „Audit rail on a blueprint grid”
- **Tło sekcji**: `--color-bg` + przezroczysta siatka 32 px (dwa `linear-gradient` 1 px w `--audit-grid-line`), wygaszana maską radialną do krawędzi (`mask-image: radial-gradient(...)`), plus jedna miękka poświata marki (`--audit-glow`, radial, za osią). Siatka jest dekoracyjna (pseudo-element `::before`, `pointer-events: none`, `aria-hidden` niepotrzebne bo CSS).
- Sekcja wyraźnie inna od sąsiadów: brak kart z obramowaniem, brak `--color-bg-soft`; górna i dolna krawędź 1 px `--color-border` (spójnie z resztą strony).
- **Oś (rail)**: linia 2 px w `--audit-rail` łącząca środki kolejnych węzłów. Realizowana jako **łączniki per krok** (`.audit-step:not(:last-child)::after` — od krawędzi węzła danego kroku do krawędzi węzła następnego), dzięki czemu oś jest poprawna dla dowolnej liczby kroków i dowolnej wysokości tekstu, bez obliczeń w JS. Dekoracyjny „impuls” (krótki gradient `--audit-pulse` → przezroczysty, pseudo-element `::before` łącznika lub `background-position` łącznika) przesuwa się wzdłuż łączników sekwencyjnie (opóźnienia `animation-delay` przez `:nth-child(1..5)`), cykl ~6 s; aktywny tylko w `@media (prefers-reduced-motion: no-preference)`, wstrzymany (`animation-play-state: paused`) dla `.section-fade.will-animate:not(.is-visible)`.
- **Węzeł (node)**: koło 64 px (mobile 48 px), tło `--audit-node-bg`, pierścień 1 px `--audit-node-ring` + zewnętrzny halo 6 px `--audit-node-halo`; ikona `StrokeIcon size={32}` (mobile 24 px przez CSS `width/height`), kolor `--audit-node-icon`. Nad węzłem mono-etykieta kroku `01`…`04` (`--font-mono`, `--text-eyebrow`, `--color-fg-subtle`) — niewielka, by nie konkurować z dużymi numerami z `HowItWorks`.
- **Treść kroku**: h3 (`--text-h3`, 600, `--color-fg`), opis (`--text-small`, `--color-fg-muted`), chip artefaktów: pill `--radius-pill`, obramowanie 1 px dashed `--audit-rail`, tło przezroczyste, `--font-mono` 12 px.
- **Hover/focus-within kroku** (tylko `hover: hover`): pierścień węzła → `--brand-accent`, halo lekko mocniejsze; brak transformacji przy reduced motion.

### 5.2 Layout / breakpointy
- **≥ 1024 px**: `ol.audit-rail` = grid `repeat(var(--audit-step-count, 4), minmax(0, 1fr))`, gap `--space-32`; węzeł wyrównany do lewej kolumny, treść pod nim. Łącznik poziomy: `top` = środek węzła (32 px), `left` = 64 px + `--space-12`, `width` = `calc(100% + var(--space-32) - 64px - 2 * var(--space-12))` (od węzła do węzła następnej kolumny, z 12 px odstępu po obu stronach).
- **< 1024 px**: lista jednokolumnowa, gap `--space-32`; każdy krok = `grid-template-columns: 48px minmax(0, 1fr)` z `column-gap: --space-16` (węzeł po lewej, treść po prawej). Łącznik pionowy: `left` = 24 px − 1 px, `top` = 48 px + `--space-8`, `bottom` = `calc(-1 * var(--space-32) + var(--space-8))` (do górnej krawędzi następnego węzła). Brak poziomego scrolla do 320 px szerokości.
- `--audit-step-count` ustawiany **w CSS** przez klasę modyfikującą `audit-rail--steps-3|4|5` (bez inline `style` — kontrakt testu „zero inline style attributes”). Klasa jest dodawana przez komponent tylko dla 3–5 kroków; dla innych liczb brak modyfikatora → fallback 4 kolumny.

### 5.3 Tokeny motywu (tokens.css, scoped prefix `--audit-*`)
Wartości wyłącznie `rgba(...)` lub hexy z dozwolonej palety tokens.css (test palety!).

| Token | Dark | Light |
|-------|------|-------|
| `--audit-grid-line` | `rgba(255, 255, 255, 0.06)` | `rgba(15, 23, 42, 0.06)` |
| `--audit-glow` | `rgba(47, 91, 255, 0.18)` | `rgba(47, 91, 255, 0.08)` |
| `--audit-rail` | `rgba(255, 255, 255, 0.18)` | `rgba(15, 23, 42, 0.16)` |
| `--audit-node-bg` | `#09090b` | `#ffffff` |
| `--audit-node-ring` | `rgba(255, 255, 255, 0.24)` | `rgba(15, 23, 42, 0.18)` |
| `--audit-node-halo` | `rgba(91, 123, 255, 0.12)` | `rgba(47, 91, 255, 0.08)` |
| `--audit-node-icon` | `#ffffff` | `#2f5bff` |
| `--audit-pulse` | `rgba(91, 123, 255, 0.9)` | `rgba(47, 91, 255, 0.7)` |

### 5.4 Dostępność
- `ol` (semantyczna kolejność), każdy `li` zawiera `h3` + `p`; ikony SVG `aria-hidden="true"`; numer kroku dekoracyjny (`aria-hidden="true"`), bo `ol` niesie kolejność.
- Kontrast: h3/opis używają istniejących tokenów tekstowych (już AA na `--color-bg` w obu motywach); siatka ≤ 6% krycia.
- Animacja impulsu: tylko `prefers-reduced-motion: no-preference`; żadnych zmian layoutu przy animacji (tylko `transform`/`opacity`).

## 6. Business Invariants
- INV-1: `section#capabilities` z `aria-labelledby="capabilities-heading"`, eyebrow i h2 bez zmian (anchor nawigacji `#capabilities`, lista h2 w teście).
- INV-2: Dokładnie tyle kroków, ile wpisów w tablicy danych `AUDIT_PIPELINE_STEPS` (domyślnie 4, dozwolone 3–5); komponenty prezentacyjne nie zawierają hard-coded copy (numer kroku wyliczany z indeksu).
- INV-3: Zero inline `style` w DOM; zero nowych hexów w `sections.css` (tylko `var(--...)`); nowe hexy w `tokens.css` wyłącznie z dozwolonej palety.
- INV-4: Brak klas `.usp-grid`, `.usp-card`, `.usp-icon-box` w DOM i w CSS po zmianie (stare „kafle” usunięte, nie ukryte).
- INV-5: Strona pozostaje bez nowych zależności npm i bez JS dla animacji (czysty CSS).

## 7. Edge Cases
- 3 lub 5 kroków w danych → layout poprawny dzięki `audit-rail--steps-N`; liczba spoza 3–5 jest błędem treści wykrywanym testem jednostkowym (`AUDIT_PIPELINE_STEPS.length` w zakresie 3–5); gdyby trafiła do builda, komponent renderuje fallback 4 kolumn (bez crasha), a łącznik ostatniej kolumny w wierszu jest ukrywany przez `:nth-child(4n)::after { display: none }` tylko w wariancie bez modyfikatora.
- Długie słowa / tokeny (`*.asyncode.dev`) → `overflow-wrap: anywhere` w treści i chipie.
- Przełączenie motywu w locie → wszystko oparte na zmiennych CSS, brak JS.
- `prefers-reduced-motion: reduce` → brak impulsu, brak transition transform.
- Brak obsługi `mask-image` → siatka widoczna bez wygaszenia (akceptowalne, nadal 6% krycia).

## 8. QA Scenarios
1. Desktop 1440 px, dark: 4 węzły na jednej poziomej osi, siatka ledwie widoczna, impuls biegnie po osi; brak kart z obramowaniem.
2. Desktop 1440 px, light: ikony w `--brand-primary`, siatka szara 6%, tekst czytelny.
3. Tablet 900 px i mobile 375/320 px: pionowa oś po lewej, węzły 48 px, zero poziomego scrolla.
4. `prefers-reduced-motion: reduce`: brak animacji impulsu.
5. Zmiana `AUDIT_PIPELINE_STEPS` na 3 wpisy: layout 3 kolumny, oś nadal od pierwszego do ostatniego węzła.
6. `npx vitest run` i `npx tsc --noEmit` zielone.

## 9. Poza zakresem
Zmiany w innych sekcjach, nawigacji, Hero; nowe zależności; tłumaczenia PL.
