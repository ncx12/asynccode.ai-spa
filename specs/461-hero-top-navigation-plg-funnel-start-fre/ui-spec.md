# UI/UX Spec: Hero, Top Navigation & PLG Funnel

**Powiązane:** `spec.md` (FR-001…FR-006), `plan.md`, `tasks.md` (T001–T003)
**Język UI:** EN-US. **Kierunek:** istniejący design system bez zmian (monochromatyczna baza, pigułki, jeden akcent). Zero nowych tokenów, kolorów, bibliotek i stylów inline.

Wymiary zmierzono na prototypie w headless Chromium 320–1440 px (Dark; Light na 375 i 1440). Inter nie jest dostarczany jako webfont, więc pomiar użył szerszego fontu zastępczego. To wariant niekorzystny, ale realny także w `visual_ui_review`.

## 1. Najważniejsze ustalenia

| # | Waga | Ustalenie | Rozwiązanie |
|---|------|-----------|-------------|
| 1 | **P1** | Siódmy link **nie mieści się w topbarze**: nachodzi na logo i akcje o 20 px przy ≥1280 px oraz o 16 px przy 1024 px. Plan tego nie obejmuje. | CSS z §2.2 |
| 2 | **P1** | Długi lead spycha Primary CTA pod baner cookies (`Chat cookies`) przy pierwszej wizycie. | Copy z §3.1 (bez wydłużania) |
| 3 | **P1 wydania** | `#vscode` nie istnieje, więc klik w link i Secondary CTA nic nie robi. | §5 |

## 2. Top Navigation

### 2.1 Treść i kolejność
`How it works` · **`VS Code & MCP`** · `Quality & Cost` · `Telemetry & Proof` · `Comparison` · `Pricing` · `Contact`, następnie `ThemeToggle` · `Log in` · **`Start free`**.

- `VS Code & MCP` → `#vscode`, zwykły `.topbar-link`, bez odznaki „New”. Trafia też do stopki (wspólne `NAV_LINKS`).
- `Start free` → `PANEL_REGISTER_FREE_URL`, ta sama karta, klasa `.topbar-cta` bez zmian. Krótka etykieta także na mobile, bez `$5`.
- Aktywny stan: istniejące `.is-active` + `aria-current="location"` (podkreślenie 2 px na desktopie, pionowy pasek w menu mobilnym).

### 2.2 Układ (`src/styles/sections.css`) — obowiązkowe

```css
/* 1. W istniejącym bloku zmień górny próg 1279px → 1359px (sam sygnet zamiast pełnego logo): */
@media (min-width: 1024px) and (max-width: 1359px) { /* zawartość bez zmian */ }

/* 2. Nowe reguły PO istniejących regułach .topbar-link / .topbar-inner: */
@media (min-width: 1360px) {
  .topbar-inner { max-width: 1320px; }
}
@media (min-width: 1024px) and (max-width: 1099px) {
  .topbar-link { padding-inline: var(--space-4); }
  .topbar-link::after { inset-inline: var(--space-4); }
}
```

| Viewport | Logo | Odstęp nav ↔ logo/akcje przed → po |
|---|---|---|
| ≥1360 | pełne | −20 → **40 px** |
| 1280–1359 | sygnet | −20 → **48 px** |
| 1100 | sygnet | 22 px (bez zmian) |
| 1024 | sygnet | −16 → **12 px** |
| ≤1023 | hamburger | 7 pozycji w menu |

- Przy ≥1360 px topbar wystaje o 60 px z każdej strony poza siatkę treści. To świadomy kompromis; nie poszerzać `--container-max`.
- Nie zmieniać progu hamburgera (1024 px): jest zduplikowany w JS i testach. Nie zmniejszać fontu linków poniżej 14 px.

## 3. Hero (`#hero`)

Kolejność DOM: eyebrow → H1 → lead → `.hero-actions` → `.hero-arch-strip` → `figure.hero-visual`. Wideo, poster, tilt, canvas, gradient i `HeroProductWindow` bez zmian.

### 3.1 Copy

| Element | Treść |
|---|---|
| Eyebrow | `AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP` |
| H1 | `Add a ticket. Watch the entire engineering flow run live.` (bez zmian) |
| Lead | **asyncode.ai** runs the full flow on any stack: spec, design, code, tests, and cross-model review across **Claude, OpenAI, and Gemini**. Product owners steer on the web, engineers join the same branch in VS Code. Zero `git stash`. |

Pogrubienia przez `<strong>`, `git stash` przez `<code>`. **Nie wydłużać leadu:** przy tej wersji Primary CTA kończy się nad banerem cookies (1440×900: 684 wobec 711 px; 375×844: 590 wobec 603 px). Wersja o wiersz dłuższa już pod niego wchodzi.

```css
.hero-eyebrow { text-wrap: balance; }      /* bez osieroconego „+ MCP” */
.hero-lead code { white-space: nowrap; }   /* „git stash” nie łamie się na 375 px */
```

### 3.2 CTA

| Ranga | Element | Etykieta | Cel |
|---|---|---|---|
| Primary | `a.cta-btn` | `Start free — $5 GitHub credits` | `PANEL_REGISTER_FREE_URL` |
| Secondary | `a.cta-btn-secondary` | `Explore VS Code Extension` | `#vscode` |
| Tertiary | `a.hero-demo-link` | `Book a live demo` | `#contact` |

Dokładnie jeden `.cta-btn` w Hero. Wszystkie to `<a>` w tej samej karcie, bez ikon i strzałek (testy porównują dokładny tekst).

```css
.hero-demo-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding-inline: var(--space-4);
  font-size: var(--text-small);
  font-weight: 500;
  line-height: 1;
  color: var(--color-fg-muted);
  text-decoration: underline;
  text-underline-offset: 4px;
  transition: color var(--transition-fast);
}
.hero-demo-link:hover { color: var(--color-fg); }

/* Ochrona przed zawijaniem etykiety przy 320 px */
.hero-actions .cta-btn,
.hero-actions .cta-btn-secondary { text-align: center; line-height: 1.2; }

@media (max-width: 400px) {
  .hero-actions .cta-btn,
  .hero-actions .cta-btn-secondary { padding-inline: var(--space-16); }
  .hero-arch-item { padding-inline: var(--space-8); }
}
@media (prefers-reduced-motion: reduce) {
  .hero-demo-link { transition: none; }
}
```

`:focus-visible` dziedziczy globalny pierścień. Nie wyłączać go.

Oczekiwany układ:
- **≥1024 px:** wiersz 1 Primary; wiersz 2 Secondary + link demo. To zamierzone.
- **768–1023 px:** Primary + Secondary w wierszu, link obok lub pod spodem.
- **480–767 px:** Primary; niżej Secondary + link.
- **≤479 px:** trzy elementy w kolumnie na pełną szerokość, link wyśrodkowany.

### 3.3 Architecture Strip
`ul.hero-arch-strip` + `li.hero-arch-item`, istniejące style mono 12 px. `aria-label` zmienić na `Platform highlights` (obecne „Why teams start today” nie pasuje do treści). Pięć pozycji w kolejności:

1. `Free $0 · BYOK 0% markup`
2. `PO in Web ↔ Engineer in VS Code`
3. `Deterministic Test Gate + Cross-Model Review`
4. `Code Wiki + Blast-Radius Graph`
5. `Per-branch *.asyncode.dev previews`

Pozycje są informacyjne: bez hovera, linków i `cursor: pointer`.

## 4. Stany i dostępność

Widok jest statyczny, bez żądań asynchronicznych, więc Loading/Empty nie dotyczą nawigacji i CTA.

| Stan | Zachowanie |
|---|---|
| Ładowanie wideo | Poster (bez zmian) |
| Błąd: brak Canvas 2D / IntersectionObserver | Treść i CTA działają; brak podświetlenia nawigacji |
| Przepełnienie | Zawijanie; brak poziomego przewijania od 320 px |
| Hover / focus / active | Istniejące stany klas + §3.2 |
| Reduced motion | Wideo zapauzowane, brak tiltu i przejść |

Klawiatura: kolejność focusu = DOM; `Escape` zamyka menu i zwraca focus na przycisk. Cele dotykowe ≥44 px. Kolory wyłącznie z tokenów, więc Light/Dark działają bez osobnych reguł.

## 5. Zależność wydania: `#vscode`

Zgodnie z FR-006 sekcja powstanie w osobnym zadaniu; tu zostaje 11 sekcji.

- **Nie wdrażać na produkcję przed sekcją `#vscode`** (albo razem z nią). Nie jest to bloker tego PR ani powód do `CHANGES_REQUESTED`.
- Nie dodawać pustej kotwicy, duplikatu ID ani przekierowania na niepowiązaną sekcję.
- Przyszła sekcja musi być `<section id="vscode">` renderowaną od razu z `LandingPage`. `useActiveSection` szuka elementów tylko przy montowaniu, więc sekcji doładowanej później nie podświetli.

## 6. Testy do aktualizacji (T003)

Poza plikami z `tasks.md` (`landing-page-ui`, `page-architecture`) zmiana łamie:

| Plik | Powód |
|---|---|
| `tests/topbar-navigation.test.tsx` (~296) | oczekuje 6 linków, będzie 7 |
| `tests/login-dot-field.test.tsx` (~266) | szuka `Start building now` w Hero |
| `tests/sales-sections.test.tsx` (~996) | każda kotwica musi istnieć; potrzebny wyjątek `#vscode` |

W `tests/landing-page-ui.test.tsx` zmienia się też `aria-label` paska. `FinalCta` zachowuje `Start building now` i `PANEL_REGISTER_URL`.

## 7. Checklista `visual_ui_review`

Viewporty: 375, 390, 768, 1024, 1280, 1360, 1440; Light i Dark na 390 i 1440.

- [ ] Żaden link nawigacji nie nachodzi na logo ani akcje; brak poziomego scrolla.
- [ ] Topbar: 7 linków w kolejności z §2.1; `Start free` → `?plan=free`; `Log in` i `ThemeToggle` obecne.
- [ ] Hero: teksty i cele z §3 co do znaku; jeden Primary; układ CTA zgodny z §3.2.
- [ ] Primary CTA w całości widoczny przy otwartym banerze cookies (1440×900, 375×844).
- [ ] Wideo, poster, tilt i kropki działają jak wcześniej.
- [ ] Menu mobilne pokazuje 7 pozycji i zamyka się po kliknięciu oraz `Escape`.

**Blokery P0/P1:** nachodzenie lub overflow, zły cel CTA, brak elementu z §2–3, regresja mediów lub motywu. Brak sekcji `#vscode` nie jest blokerem. Różnice pikselowe względem pomiarów to P2.

## 8. Do decyzji Product Ownera (nie blokuje)

`$5 GitHub credits` może sugerować kredyty na koncie GitHub, a nie kredyty asyncode.ai po weryfikacji przez GitHub. Etykieta zostaje zgodnie z zakresem; jaśniejszy wariant: `Start free — $5 in credits with GitHub`.
