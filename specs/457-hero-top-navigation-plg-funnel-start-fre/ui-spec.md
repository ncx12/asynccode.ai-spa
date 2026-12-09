# UI/UX Spec: Hero, Top Navigation & PLG Funnel

**Feature branch:** `457-hero-top-navigation-plg-funnel-start-fre`
**Powiązane:** `spec.md` (FR-001…FR-004), `plan.md`, `tasks.md` (T001–T003)
**Język UI:** EN-US (dokument po polsku, micro-copy po angielsku).
**Kierunek estetyczny:** istniejący język strony (monochromatyczny, pigułkowe CTA, chipy mono, obramowania 1px). Bez nowych kolorów, tokenów, ikon, animacji, komponentów i inline styles.

## 1. Mapa zmian

| Obszar | Plik | Zmiana widoczna dla użytkownika |
|---|---|---|
| Topbar: nawigacja | `src/constants/navigation.ts` | 7. link `VS Code & MCP` po `How it works` (automatycznie także w stopce) |
| Topbar: CTA | `src/App.tsx` | `Start building` → `Start free` |
| Hero: copy, CTA, strip | `src/components/Hero.tsx` | eyebrow, lead, 3 CTA, 5 chipów |
| Style | `src/styles/sections.css` | ciaśniejszy topbar na desktopie, `.hero-demo-link`, eyebrow, kod w leadzie |

**Bez zmian:** H1, `HeroProductWindow` (`hero-demo.webm`, poster), tilt, `LoginDotField`, `aria-label` figury i `ul.hero-arch-strip`, 11 sekcji, GTM, cookie consent, `Pricing`, `FinalCta`, hamburger poniżej 1024px.

## 2. Top Navigation

### 2.1 Treść i kolejność
`How it works` · **`VS Code & MCP`** · `Quality & Cost` · `Telemetry & Proof` · `Comparison` · `Pricing` · `Contact`
Akcje: `ThemeToggle` → `Log in` (ghost) → **`Start free`** (wypełniony, jedyny primary w topbarze).

`Start free` prowadzi do `PANEL_REGISTER_FREE_URL` w tej samej karcie. Pozostaje widoczny także na mobile, obok hamburgera, i zamyka otwarte menu (istniejący `onClick`).

### 2.2 Układ na desktopie: wymagana poprawka CSS
`.container` ma maks. 1104px treści, więc szerszy ekran **nie** daje nawigacji więcej miejsca. Pomiar w Chromium na CSS projektu z fontem Inter (linki: 684px, plus 24px odstępów od 1280px):

| Viewport | Miejsce na nav | Potrzebne dziś | Wynik bez poprawki |
|---|---|---|---|
| 1024 | 684 (ok. 669 z paskiem przewijania) | 684 | brak zapasu, overflow z paskiem |
| 1200 | 812 | 684 | OK |
| 1280–1440+ | 693 | 708 | **overflow 15px** |

Strona nie ładuje Inter jako webfontu, więc szerszy font systemowy pogarsza wynik. Poprawka: zdjąć `gap` i zmniejszyć odstępy, bez skracania etykiet i bez zmiany fontu.

```css
/* bazowo: .topbar-inner gap 16 → 12px; .topbar-nav gap 4px → 0 */
.topbar-inner { gap: var(--space-12); }
.topbar-nav   { gap: 0; }

/* w istniejącym bloku (min-width: 1024px) and (max-width: 1199px) */
.topbar-link        { padding-inline: 6px; }
.topbar-link::after { inset-inline: 6px; }
```

- `6px` to świadomy wyjątek od siatki 4/8; odstęp między etykietami wynosi wtedy 12px, a 16px od 1200px.
- Po zmianie usunąć zbędne `gap` w bloku 1024–1279px. Reguł poniżej 1024px nie ruszać (mają własne `gap`).
- Etykiety pozostają w jednym wierszu (`white-space: nowrap`); bez przewijania i wielokropka.

### 2.3 Stan aktywny `VS Code & MCP`
Istniejący wzorzec: `.is-active` (kolor `--color-fg`, podkreślenie 2px) i `aria-current="location"`; na mobile tło `--color-bg-card-hover` i pionowa kreska 2px. Gdy sekcji `#vscode` nie ma w DOM, link nigdy nie jest aktywny, a pozostałe działają normalnie. Aktywny jest zawsze najwyżej jeden link.

## 3. Hero

### 3.1 Layout

```
Desktop ≥1024                                  Mobile <480
┌ copy ─────────────────────┐ ┌ visual ─────┐  (eyebrow, 2 wiersze)
│ (eyebrow)                 │ │             │  H1
│ H1                        │ │ hero-demo   │  lead
│ lead                      │ │   .webm     │  [██ Start free … ██]  100%
│ [██ Start free — $5… ██]  │ │             │  [ Explore VS Code … ] 100%
│ [ Explore VS Code… ] demo │ │             │     Book a live demo   100%
│ [chip] [chip]             │ └─────────────┘  [chip] × 5
│ [chip] …                  │                  hero-demo.webm
└───────────────────────────┘
```

Na desktopie kolumna copy ma maks. 520px, więc zawinięcie CTA do dwóch wierszy (primary / secondary + demo) jest **zamierzone**. Nie zmniejszać przycisków, aby zmieścić je w jednym.

### 3.2 Micro-copy (dosłownie)

| Element | Treść |
|---|---|
| Eyebrow | `AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP` |
| H1 | `Add a ticket. Watch the entire engineering flow run live.` (bez zmian) |
| Lead | **asyncode.ai** runs the full spec-to-PR flow on any tech stack: spec, architecture, UI/UX design, code, tests, visual audit, and cross-model review across **Claude, OpenAI, and Gemini**. Product owners steer in **Web**, engineers jump in from **VS Code**. Every ticket gets its own `git worktree`, so there is zero `git stash`. |
| Primary | `Start free — $5 GitHub credits` |
| Secondary | `Explore VS Code Extension` |
| Demo | `Book a live demo` |

Pogrubienie = `<strong>`, kod = `<code>`. Nie dodawać metryk ani obietnic.

Chipy (`HERO_VALUE_ITEMS`, dokładnie w tej kolejności):
1. `Free $0 · BYOK 0% markup`
2. `PO in Web ↔ Engineer in VS Code`
3. `Deterministic Test Gate + Cross-Model Review`
4. `Code Wiki + Blast-Radius Graph`
5. `Per-branch *.asyncode.dev previews`

### 3.3 Hierarchia CTA
Kolejność DOM = wizualna = Tab. Wszystkie to `<a>`, ta sama karta.

| Poziom | Klasa | `href` |
|---|---|---|
| Primary (jedyny wypełniony w Hero) | `cta-btn` | `PANEL_REGISTER_FREE_URL` |
| Secondary (obrys) | `cta-btn-secondary` | `#vscode` |
| Tertiary (link tekstowy) | `hero-demo-link` | `#contact` |

### 3.4 Nowe style

```css
.hero-demo-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding-inline: var(--space-8);
  border-radius: var(--radius-sm);
  font-size: var(--text-small);
  font-weight: 500;
  color: var(--color-fg-muted);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}
.hero-demo-link:hover,
.hero-demo-link:active { color: var(--color-fg); text-decoration-thickness: 2px; }

.hero-eyebrow   { text-wrap: balance; }      /* 2 równe wiersze przy ok. <1180 i na mobile */
.hero-lead code { white-space: nowrap; }     /* bez tego ramka „git worktree” pęka na 2 wiersze */
```

- `:focus-visible` z `globals.css`, nie nadpisywać. Pełną szerokość <480px daje istniejące `.hero-actions > *`.
- `.cta-btn` i `.cta-btn-secondary`: dopisać `text-align: center` w zakresie `.hero-actions`, bo na 320px etykieta primary łamie się na 2 wiersze; jednocześnie `line-height: 1.25` (dziś `1`).
- Kolory wyłącznie z tokenów, więc Light/Dark działa bez osobnych reguł.

## 4. Stany i przypadki brzegowe

Widok jest statyczny, bez danych asynchronicznych, dlatego stany mapują się następująco:

| Stan | Zachowanie |
|---|---|
| Loading | Poster wideo do startu `hero-demo.webm`; CTA klikalne od razu |
| Empty / brak celu | Brak `#vscode` w DOM: patrz §4.1 |
| Error | Brak Canvas 2D lub wideo: copy i CTA w pełni użyteczne (istniejące fallbacki) |
| Overflow | Chipy i CTA zawijają się; brak poziomego przewijania od 320px |

### 4.1 `#vscode` przed wdrożeniem sekcji: warunek publikacji
Do czasu dodania `<section id="vscode">` (osobny feature) klik w link nawigacji i w secondary CTA zmieni hash, ale **nie przewinie strony**. Merge jest dozwolony (zgodnie ze `spec.md`, bez atrapy sekcji), lecz **publikacja produkcyjna powinna nastąpić razem z tą sekcją**. W `visual_ui_review` tego PR nie jest to bloker.
Pozycja linku w nawigacji zakłada, że sekcja znajdzie się bezpośrednio po `#how`; przy innym miejscu należy przesunąć wpis w `NAV_LINKS`.

## 5. Dostępność
- Każdy cel dotykowy ≥ 44px wysokości; nazwa dostępna = widoczna etykieta (bez `aria-label`).
- `Book a live demo` jest podkreślony na stałe: nie odróżnia go sam kolor.
- `--color-fg-muted` na tle Hero: kontrast powyżej 4.5:1 w obu motywach.
- `Escape` nadal zamyka menu mobilne i zwraca fokus na hamburger. Brak nowego ruchu, `prefers-reduced-motion` bez zmian.

## 6. Kryteria wizualnego audytu

Sprawdzić Light i Dark na 375, 390, 768, 1024, 1200, 1280, 1440px:

- [ ] Brak poziomego przewijania: `documentElement.scrollWidth ≤ clientWidth`.
- [ ] Od 1024px: 7 linków w jednym wierszu, mieszczą się w nav (`.topbar-nav` `scrollWidth ≤ clientWidth`), nie stykają się z logo ani akcjami.
- [ ] Poniżej 1024px: menu pokazuje 7 linków; `Log in` i `Start free` widoczne w topbarze.
- [ ] Topbar i Hero primary → `…/en/register?plan=free`; secondary i link nav → `#vscode`; demo → `#contact`.
- [ ] Dokładnie jeden wypełniony przycisk w Hero; demo to podkreślony link.
- [ ] Eyebrow, lead i 5 chipów dosłownie wg §3.2; `<code>` nie pęka między wierszami.
- [ ] Primary CTA nad linią zgięcia: 1440×900 i 390×844.
- [ ] Wideo, poster, tilt i Canvas jak przed zmianą; 11 sekcji w `<main>`; brak `style="…"`.

## 7. Do decyzji właściciela (nie blokuje)
`$5 GitHub credits` można odczytać jako kredyty *na GitHub*, a warunek weryfikacji konta nie jest widoczny w Hero. Wdrażamy copy z zamówienia. Jaśniejsza alternatywa: `Start free — $5 credits with GitHub`.
