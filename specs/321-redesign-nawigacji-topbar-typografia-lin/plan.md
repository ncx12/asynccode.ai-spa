# Plan techniczny: Redesign nawigacji (topbar)

**Branch**: `321-redesign-nawigacji-topbar-typografia-lin` · **Spec**: `spec.md`

## Kontekst techniczny
- Stack: React 18 + TypeScript 5 + Vite 5; Vitest + jsdom (`npm test`), `npm run typecheck`, `npm run build`. **Brak nowych zależności.**
- Header renderowany inline w `src/App.tsx` (linie ~105–168): `header.topbar` → `.topbar-inner` → `a.topbar-brand` (2 logo), `button.topbar-menu-toggle`, `nav#primary-navigation.topbar-nav` (map `NAV_LINKS` → `a.topbar-link`), `.topbar-actions` (`ThemeToggle`, `a.topbar-login`, `a.topbar-cta`).
- Style: `src/styles/sections.css` blok `/* ── Top-Bar (sticky nawigacja) ── */` (linie ~1228–1398, w tym `.theme-toggle`) + reguły responsywne `.topbar*` w media queries: `max-width: 1199px` (~4105), `1024–1279px` (~4125), `max-width: 1023px` (~4152–4198), `max-width: 639px` (~4329–4340, logo), `max-width: 400px` (~4410–4422).
- Tokeny: `src/styles/tokens.css` (`:root` dark, `:root[data-theme='light']`); globalny `:focus-visible` i globalna reguła reduced-motion w `src/styles/globals.css` — **bez zmian**.
- `src/components/ThemeToggle.tsx` — **bez zmian** (zmiana wyłącznie CSS klasy `.theme-toggle`; klasa jest używana tylko w topbarze).

## Drabinka decyzyjna (Reuse-First)
1. **Potrzebne dla FR?** Typografia/hierarchia/kontrolki/separacja → tylko CSS + 2 tokeny. Aktywna sekcja (FR-008) wymaga JS — zgłoszenie dopuszcza „jeśli pasuje do designu”; pasuje (7 pozycji jednostronicowej nawigacji), więc w zakresie.
2. **Istnieje w repo?** Kolory/odstępy/radius/transition — istniejące tokeny (`--color-fg*`, `--color-bg-card-hover`, `--color-border*`, `--radius-pill`, `--space-*`, `--transition-fast`). Kształt pill i 44px już używany przez `.topbar-menu-toggle` — ujednolicamy do niego. Wzorzec hooka z guardem `IntersectionObserver` — jak w `App.tsx` (efekt `.section-fade`) i `src/hooks/useScrollParallax.ts`. Brak istniejącego scroll-spy → nowy hook.
3. **Natywne API?** `IntersectionObserver` z `rootMargin` (bez listenerów scroll i pomiarów `getBoundingClientRect`); `aria-current="location"` dla semantyki; CSS `::after` dla wskaźnika.
4. **Zainstalowane zależności?** Nic nie potrzeba.
5. **Nowy kod**: jeden plik `src/hooks/useActiveSection.ts` (hook + czysta funkcja wyboru). Bez nowego komponentu `TopBar` — wydzielanie headera z `App.tsx` nie jest wymagane przez FR i powiększyłoby blast radius testów.

## Projekt — CSS (`src/styles/sections.css`, blok Top-Bar)

### `.topbar`
```css
.topbar {
  --topbar-control-h: 44px;
  /* position/top/z-index/height/width bez zmian */
  background-color: transparent;
  background-image: linear-gradient(to bottom, var(--color-topbar-rest-scrim), transparent);
  border-bottom: 1px solid var(--color-topbar-rest-border);
  transition: background-color var(--transition-mid), border-color var(--transition-mid);
}
.topbar.is-scrolled,
.topbar.is-menu-open { /* jak dotychczas */ background-image: none; }
```

### Linki
```css
.topbar-nav { display:flex; align-items:center; justify-content:center; flex:1 1 auto; min-width:0; gap:var(--space-4); }
.topbar-link {
  position: relative;
  min-height: var(--topbar-control-h);
  display: inline-flex; align-items: center;
  padding: 0 var(--space-12);
  border-radius: var(--radius-pill);
  font-size: var(--text-small); font-weight: 500; line-height: 1;
  letter-spacing: normal;            /* brak text-transform */
  white-space: nowrap;
  color: var(--color-fg-muted);
  transition: color var(--transition-fast), background-color var(--transition-fast);
}
.topbar-link:hover, .topbar-link:active { color: var(--color-fg); background-color: var(--color-bg-card-hover); }
.topbar-link::after {
  content: ''; position: absolute;
  left: var(--space-12); right: var(--space-12); bottom: var(--space-8);
  height: 2px; border-radius: var(--radius-pill);
  background-color: currentColor;
  opacity: 0; transform: scaleX(0.4);
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}
.topbar-link.is-active { color: var(--color-fg); }
.topbar-link.is-active::after { opacity: 1; transform: scaleX(1); }
```
Focus: globalny `:focus-visible` (2px `--color-accent`, offset 3px) — kontener nie ma `overflow: hidden`, więc outline nie jest przycinany; nie dodajemy osobnej reguły dla linku.

### Akcje
```css
.topbar-actions { display:flex; align-items:center; gap:var(--space-8); flex-shrink:0; }
.topbar-actions .theme-toggle { margin-inline-end: var(--space-4); }
.topbar-cta, .topbar-login {
  display:inline-flex; align-items:center; justify-content:center;
  min-height: var(--topbar-control-h); min-width: 44px;
  padding: 0 var(--space-16);
  border: 1px solid transparent; border-radius: var(--radius-pill);
  font-size: var(--text-small); font-weight: 500; line-height: 1; letter-spacing: normal;
  white-space: nowrap;
  transition: color var(--transition-fast), background-color var(--transition-fast), border-color var(--transition-fast), transform var(--transition-fast);
}
.topbar-login { color: var(--color-fg); background-color: transparent; border-color: transparent; }
.topbar-login:hover, .topbar-login:active { background-color: var(--color-bg-card-hover); color: var(--color-fg); }
.topbar-cta { padding-inline: var(--space-20); font-weight: 600; color: var(--color-fg-inverse); background-color: var(--color-fg); border-color: var(--color-fg); }
.topbar-cta:hover { background-color: var(--color-fg-muted); border-color: var(--color-fg-muted); color: var(--color-fg-inverse); }
.topbar-cta:active { transform: translateY(1px); }
```

### Kontrolki ikonowe (wspólna reguła)
```css
.theme-toggle,
.topbar-menu-toggle {
  width: var(--topbar-control-h); height: var(--topbar-control-h);
  align-items:center; justify-content:center;
  border: 1px solid var(--color-border); border-radius: var(--radius-pill);
  background: transparent; color: var(--color-fg); cursor:pointer; flex-shrink:0;
  transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
}
.theme-toggle { display: inline-flex; }
.topbar-menu-toggle { display: none; font-size: 20px; }
.theme-toggle:hover, .topbar-menu-toggle:hover { background: var(--color-bg-card-hover); border-color: var(--color-border-hover); }
.theme-toggle:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; } /* zachowane */
```
**Ważne (kontrakt testów)**: powyższy zapis pokazuje wartości, ale w kodzie **nie łączyć selektorów** — test w `landing-page-ui` wyszukuje pierwsze dopasowanie `/\.theme-toggle\s*\{/` oraz `/\.theme-toggle:hover\s*\{/`. Zapisać osobno: `.theme-toggle { … }`, `.theme-toggle:hover { … }`, `.theme-toggle:focus-visible { … }` i analogiczne reguły `.topbar-menu-toggle` (duplikacja 6 deklaracji — czytelność i jednoznaczny cel testu > DRY). Bazowa reguła `.theme-toggle {` musi wystąpić w pliku **przed** `.topbar-actions .theme-toggle {` (spacing).

### Reduced motion (w bloku Top-Bar)
```css
@media (prefers-reduced-motion: reduce) {
  .topbar, .topbar-link, .topbar-link::after, .topbar-login, .topbar-cta, .theme-toggle, .topbar-menu-toggle { transition: none; }
  .topbar-cta:active { transform: none; }
}
```

### Media queries (modyfikacja istniejących bloków — nie dodawać duplikatów)
- `@media (max-width: 1199px)` (~4105): **usuń** reguły `.topbar-link` (`--text-xs`, `0.04em`) i `.topbar-cta, .topbar-login` (padding) — zastąpione przez blok 1024–1279; `.topbar-inner`/`.topbar-nav` gap usuń (bazowe wartości obowiązują).
- `@media (min-width: 1024px) and (max-width: 1279px)` (~4125): `.topbar-logo-desktop { display:none }`, `.topbar-logo-mobile { display:block }`, `.topbar-link { padding-inline: var(--space-8) }` (bez `font-size`/`letter-spacing`), `.topbar-link::after { left/right: var(--space-8) }`, `.topbar-login { padding-inline: var(--space-12) }`, `.topbar-cta { padding-inline: var(--space-16) }`; usuń `font-size: var(--text-xs)` przycisków i `--text-eyebrow` linków.
- `@media (max-width: 1023px)` (~4152): `.topbar-inner { gap: var(--space-8) }`; `.topbar-nav` (panel) bez zmian pozycjonowania + `justify-content: flex-start`, `flex: none`; `.topbar-link { font-size: var(--text-body); padding: var(--space-12) var(--space-16); border-radius: var(--radius-sm); }` (**bez** `letter-spacing: 0.08em`); `.topbar-link::after { left: 0; right: auto; top: var(--space-12); bottom: var(--space-12); width: 2px; height: auto; transform: scaleY(0.4); }`, `.topbar-link.is-active { background-color: var(--color-bg-card-hover); }`, `.topbar-link.is-active::after { transform: scaleY(1); }`; `.topbar-cta, .topbar-login { padding-inline: var(--space-12) }`.
- `@media (max-width: 400px)` (~4410): `.topbar-actions { gap: var(--space-4) }`, `.topbar-actions .theme-toggle { margin-inline-end: 0 }`, `.topbar-login { padding-inline: var(--space-8) }`, `.topbar-cta { padding-inline: var(--space-12) }`, oba `font-size: var(--text-xs)`.
- Nowy `@media (max-width: 359px)`: `.topbar-login { padding-inline: var(--space-4) }`, `.topbar-cta { padding-inline: var(--space-8) }`.

Uzasadnienie szerokości (≥1280): sentence case 14px bez trackingu jest ~30% węższy niż obecny UPPERCASE + 0.08em, więc nav mieści się w 1104px kontenera (`--container-max` 1200 − 2×48). W 1024–1279 znak logo (23px zamiast 155px) zostawia zapas dla 14px zamiast schodzić do 11px.

## Projekt — tokeny (`src/styles/tokens.css`)
Dodać obok `--color-bg-topbar` w obu blokach:
- `:root`: `--color-topbar-rest-border: rgba(255, 255, 255, 0.08);` `--color-topbar-rest-scrim: rgba(0, 0, 0, 0.55);`
- `:root[data-theme='light']`: `--color-topbar-rest-border: rgba(15, 23, 42, 0.08);` `--color-topbar-rest-scrim: rgba(255, 255, 255, 0.72);`

## Projekt — hook `src/hooks/useActiveSection.ts`
```ts
export const ACTIVE_SECTION_ROOT_MARGIN = '-64px 0px -60% 0px';
export function resolveActiveSection(orderedIds: readonly string[], intersecting: ReadonlySet<string>): string | null
  // pierwsze id z orderedIds obecne w intersecting, inaczej null
export function useActiveSection(ids: readonly string[]): string | null
```
- `useState<string | null>(null)`; `useEffect` z guardem `typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'` → return.
- Lokalny `Set<string>` przecinających; callback aktualizuje Set wg `entry.isIntersecting` (`entry.target.id`), potem `setActiveId(resolveActiveSection(ids, set))`.
- Obserwuje `ids.map((id) => document.getElementById(id)).filter(Boolean)`; cleanup `observer.disconnect()`.
- Zależność efektu: `ids.join('|')` (stabilna dla stałej `NAV_LINKS`) — brak re-subskrypcji przy każdym renderze.
- `rootMargin` jako stała — `-64px` odpowiada `--topbar-h`; komentarz w kodzie o powiązaniu.

## Projekt — `src/App.tsx`
- Moduł-poziom: `const NAV_SECTION_IDS = NAV_LINKS.map((link) => link.href.slice(1));`
- W `App`: `const activeSectionId = useActiveSection(NAV_SECTION_IDS);`
- W mapie linków: `const isActive = link.href === \`#${activeSectionId}\`;` → `className={\`topbar-link${isActive ? ' is-active' : ''}\`}` oraz `aria-current={isActive ? 'location' : undefined}`.
- Nic więcej w `App.tsx` się nie zmienia (efekty scroll/menu/section-fade bez zmian).

## Blast radius
- `src/App.tsx` (hub, importuje 17 modułów; renderowany przez `tests/landing-page-ui.test.tsx`, `tests/sales-sections.test.tsx`): zmiana wyłącznie w mapie `NAV_LINKS` + 1 hook. Testy renderujące `App` nie mockują `IntersectionObserver` → hook jest no-op, istniejące asercje DOM (teksty/href/kolejność, `is-open`, `is-scrolled`) bez zmian.
- `src/styles/sections.css`: zmiany ograniczone do selektorów `.topbar*`, `.theme-toggle` i jednego nowego media query; inne testy CSS (`hero-parallax-tilt` — zakaz `will-change`/`background-attachment` poza hero, `how-stepper` — `--topbar-h`) nie są dotknięte, bo nie dodajemy tych właściwości i nie zmieniamy `--topbar-h`.
- `src/styles/tokens.css`: 2 nowe tokeny × 2 motywy; test `sales-sections` sprawdza tylko `--color-accent-*` — brak konfliktu.
- `tests/landing-page-ui.test.tsx` test „mounts ThemeToggle first…”: asercje `width: 32px`, `height: 32px`, `background: var(--color-bg-card)`, `not.toContain('min-height: 44px')` — **muszą zostać zaktualizowane** (zamierzona zmiana kontraktu).

## Ryzyka
- **Szerokość nav 1024–1279 / ≥1280**: jsdom nie mierzy layoutu — zabezpieczenie: kompaktowe logo w 1024–1279 + `min-width: 0` na nav; ostateczna weryfikacja w etapie `visual_ui_review` (checklista w `spec.md`).
- **320px**: suma kontrolek blisko szerokości kontenera — reguła ≤359px z minimalnymi paddingami; jeśli wizualnie nadal ciasno, designer może zmniejszyć `.topbar-inner` gap do `--space-4` (tylko CSS).
- **Scroll-spy przy krótkich sekcjach**: wybór „pierwsza w kolejności” w pasku górnych ~40% viewportu — deterministyczne, pokryte testem jednostkowym `resolveActiveSection`.
- **Gradient scrim nad hero** może przyciemniać górę hero-canvas: niskie alfa i zanik do `transparent` w obrębie 64px; łatwe strojenie tokenem.

## Strategia testów
- Nowy `tests/topbar-navigation.test.tsx`:
  - `resolveActiveSection` (pusty set → `null`; jeden; kilka → pierwszy wg kolejności; id spoza listy ignorowane).
  - Integracja z `App` + mock `IntersectionObserver` (wzorzec `installIntersectionObserverMock` jak w `tests/how-stepper.test.tsx`, lokalnie w pliku; wybór obserwatora po `options.rootMargin === ACTIVE_SECTION_ROOT_MARGIN`, bo `App` tworzy też observer `.section-fade` i inne komponenty mogą tworzyć własne) — AC-7; brak `IntersectionObserver` → brak `aria-current`; unmount → `disconnect`.
  - Kontrakt CSS (AC-2…AC-6): parsowanie `sections.css`/`tokens.css` regexami po usunięciu komentarzy (wzorzec `stripCssComments` z innych testów, skopiowany lokalnie — istniejąca konwencja repo, brak współdzielonego helpera).
- `tests/landing-page-ui.test.tsx`: aktualizacja kontraktu `.theme-toggle` (44px/`--topbar-control-h`, pill, `background: transparent`); reszta bez zmian (kontrakt `NAV_LINKS`, akcje, menu mobilne).
- Bramki: `npm run typecheck`, `npm test`, `npm run build`.
