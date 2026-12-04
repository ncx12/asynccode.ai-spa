# Implementation Plan: 336-p0-krytyczne-poprawki-konwersji-hero-pro

## Kontekst techniczny

- Stack: React 18 + TypeScript + Vite 5 (statyczny SPA, brak routera i backendu), Vitest + jsdom. Brak nowych zależności.
- Motywy: `html[data-theme='dark'|'light']`, tokeny w `src/styles/tokens.css`.
- `src/styles/sections.css` ma ~5470 linii (Hub CSS) → **filar 8**: nowe samodzielne style (okno produktu Hero, strony prawne) trafiają do nowych plików `src/styles/hero-product.css` i `src/styles/legal.css` importowanych w `src/main.tsx`; w `sections.css` tylko usuwamy martwe reguły (`.hero-board-*`, `.livechat-fab*`, `.roadmap-badge`, `.telemetry-roadmap*`).
- `src/components/Pricing.tsx` ma 927 linii → zmieniamy tylko dane (`PRICING_PLANS[].ctas`, `PRICING_TYPICAL_TOKEN_SPEND`) oraz jedną linię renderu ROI w stopce; bez nowej logiki.

## Drabinka reuse (filar 2)

| Potrzeba | Decyzja |
| --- | --- |
| Lista ról pipeline w Hero | Reużyć `HOW_ROLES` z `src/constants/howItWorks.tsx` |
| Tilt okna produktu | Reużyć `useHeroTilt(areaRef, targetRef)` — `targetRef` to `RefObject<HTMLElement>`, więc wskazujemy `div.hero-product-window` zamiast `img` |
| Ikony (check) | Reużyć `StrokeIcon` z `src/components/icons/StrokeIcon.tsx` |
| Routing `/terms` `/privacy` | Natywne `window.location.pathname` (bez react-router) — mała czysta funkcja `resolveRoute()` |
| Przełącznik motywu na stronach prawnych | Reużyć `ThemeToggle` |
| Stopka stron prawnych | Reużyć `Footer` z nowym propsem `sectionHrefPrefix` |
| Deep-link w statycznym hostingu | Natywny hook Vite `closeBundle` + `node:fs` w `vite.config.ts` (kopiuje `dist/index.html` → `dist/terms/index.html`, `dist/privacy/index.html`); dev/preview Vite mają domyślny SPA fallback |
| Grafika OG | Istniejący `public/assets/img/telemetry-decisions.png` (2588×1774) |

## Projekt rozwiązania

### 1. Hero (FR-001..003)
- **Nowy** `src/components/HeroProductWindow.tsx` — czysto prezentacyjny komponent (bez stanu), `forwardRef<HTMLDivElement>` na korzeń `div.hero-product-window`. Struktura:
  - pasek okna (`.hero-product-chrome`, 3 kropki `aria-hidden`, tytuł `asyncode.ai — feat/checkout-coupons`),
  - blok `AI Intake` (`.hero-product-intake`): etykieta + cytat zadania, np. „Add coupon codes to checkout with server-side validation and a success toast.”,
  - `ol.hero-product-pipeline` z `HOW_ROLES` — każda rola z ikoną check (`StrokeIcon`, `aria-hidden`) i stanem `done` (separator `→` jako CSS/`aria-hidden`),
  - wiersz wyniku (`.hero-product-result`): badge `.hero-product-status` z tekstem `APPROVED` (zielony token `--color-success` lub nowa zmienna lokalna w `hero-product.css` z wartościami osobno dla dark/light, AA), adres preview `https://app--feat.asyncode.dev` renderowany jako nieklikalny `<code>` (domena przykładowa — nie kierujemy ruchu na nieistniejący host),
  - koszt `.hero-product-cost`: `$3.85 · 86% KV-Cache` (mono, `tabular-nums`).
  - Treść okna pozostaje semantyczna (nie `role="img"`); `figure.hero-visual` z `aria-label="asyncode.ai product preview: a plain-language ticket flows through Architect, Designer, Developer and Reviewer to an approved, previewed pull request"`.
- `src/components/Hero.tsx`:
  - usunąć `img board.png` i `figcaption`; `boardImgRef` → `productWindowRef = useRef<HTMLDivElement>(null)`; `useHeroTilt(sectionRef, productWindowRef)`.
  - `h1#hero-heading`: „Describe a feature. `<span class="hero-title-line">`Ship a tested, previewed PR—without opening an IDE.`</span>`”.
  - `hero-lead`: skrócić do 1–2 zdań o multi-LLM, izolowanym worktree, cross-model review i live preview.
  - `HERO_ARCHITECTURE_ITEMS` zastąpić eksportem `HERO_VALUE_ITEMS` (4 pozycje z US1.4); `ul.hero-arch-strip` → `aria-label="Why teams start today"` (zachowujemy klasy `.hero-arch-strip/.hero-arch-item`, by nie duplikować CSS).
  - CTA: `a.cta-btn` `Start building now` → `https://panel.asyncode.ai/register`; `a.cta-btn-secondary` `Book a live demo` → `#contact`.
- **Nowy** `src/styles/hero-product.css`: styl okna (karta `--color-bg-card`, `--shadow-visual`, border, radius), siatka wierszy, chipy ról, badge statusu, responsywność (≤ 480 px: pipeline zawija się w 2×2, font mono `--text-xs`), warianty `html[data-theme='light']`, przeniesione reguły tilt (`@media (min-width:1024px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)` → `.hero-visual { perspective: 1000px }`, `.hero-product-window { transform: rotateX(var(--hero-tilt-x,0deg)) rotateY(var(--hero-tilt-y,0deg)) translateZ(0); transition: transform 240ms ease-out; will-change: transform; }`), `prefers-reduced-motion: reduce` → `transform: none`.
- `src/styles/sections.css`: usunąć `.hero-board-caption`, `.hero-board-frame*`, `.hero-board-img` (także w bloku `@media` ~4351 i liście reduced-motion ~4535).
- `index.html`: `og:image`, `twitter:image` → `https://asyncode.ai/assets/img/telemetry-decisions.png`; dodać `og:image:width=2588`, `og:image:height=1774`, `og:image:alt` (EN).

### 2. CTA Self-Serve (FR-004..007)
- `src/App.tsx` topbar: `Log in` href `https://panel.asyncode.ai/login`; `.topbar-cta` → `Start building`, href `https://panel.asyncode.ai/register` (zachować `onClick` zamykający menu).
- `src/components/Pricing.tsx` (dane): href Starter/Team → `…/register?plan=starter|team`; Agency `ctas` = `[Get started → …/register?plan=agency (primary), Book a live demo → #contact (secondary)]`. `PRICING_TYPICAL_TOKEN_SPEND` = `~$0.35–$2` / `~$3.50–$5.50`; nowa stała `export const PRICING_TOKEN_SPEND_ROI = '~20 shipped PRs/month ≈ $45–$75 in raw API tokens';` renderowana w tej samej linii stopki po kropce jako `<span className="pricing-compare-roi">` (bez nowego CSS poza ewentualnym `white-space: nowrap` — niewymagane).
- `src/components/FinalCta.tsx`: primary `Start building now` → `…/register`; secondary `Book a live demo` → istniejący `mailto:` (klasa `cta-btn-secondary`).

### 3. Telemetry (FR-008)
- `src/components/ProductVisuals.tsx`: artykuł `.telemetry-roadmap` → `.telemetry-checkpoints` (bez `aria-describedby`, bez badge i `visually-hidden`), `h3` `Config Checkpoints (Time Points)`, opis z US3.2. Angielskie `alt` i `aria-label` figury (US3.3).
- `sections.css`: zmienić selektory `.telemetry-roadmap*` → `.telemetry-checkpoints*` (rename in place, bez nowych reguł), usunąć `.roadmap-badge` (jedyny konsument usunięty).

### 4. Strony prawne (FR-009..011)
- **Nowy** `src/lib/route.ts`: `export type AppRoute = 'home' | 'terms' | 'privacy'; export function resolveRoute(pathname: string): AppRoute` — normalizuje końcowy `/` i wielkość liter; `/terms` → `terms`, `/privacy` → `privacy`, reszta → `home`. `vite.config.ts` nie importuje z `src/` — trzyma własną listę `['terms', 'privacy']` z komentarzem wskazującym na `src/lib/route.ts`.
- **Nowy** `src/constants/legal.ts`: `interface LegalSection { id; heading; paragraphs: readonly string[]; bullets?: readonly string[] }`, `interface LegalDocument { route; title; documentTitle; lastUpdated; intro; sections }`, `export const LEGAL_LAST_UPDATED = 'December 4, 2026'`, `TERMS_OF_SERVICE`, `PRIVACY_POLICY` z treścią z US4.3–4.4 (zwykły tekst; e-mail renderowany jako `mailto:` przez komponent dla sekcji `contact`).
- **Nowy** `src/pages/LegalPage.tsx` (`{ document: LegalDocument }`): `header.topbar.legal-topbar` (logo `a href="/"`, `ThemeToggle`, `a.cta-btn-secondary href="/"` „Back to home”), `main#main-content.legal-page > article.container.legal-article` z `h1`, `p.legal-updated`, `nav aria-label="On this page"` (lista kotwic `#<section.id>`), sekcje `section > h2`, kontakt `a href="mailto:hello@asyncode.ai"`; `useEffect` ustawia `document.title` i przewija do góry; `<Footer sectionHrefPrefix="/" />`.
- `src/App.tsx`: obecne ciało `App` przenieść do lokalnej funkcji `LandingPage()` w tym samym pliku (zero zmian logiki); `export default function App()` → `const route = resolveRoute(window.location.pathname)`; `terms` → `<LegalPage document={TERMS_OF_SERVICE} />`, `privacy` → `PRIVACY_POLICY`, inaczej `<LandingPage />` (hooki tylko w `LandingPage` — brak warunkowych hooków).
- `src/components/Footer.tsx`: prop `sectionHrefPrefix?: string` (domyślnie `''`) dokładany do `NAV_LINKS[].href` i linku logo (`${prefix}#hero`); w `.footer-bottom` dodać `nav.footer-legal aria-label="Legal"` z `a[href="/terms"]` `Terms of Service` i `a[href="/privacy"]` `Privacy Policy`; tekst copyright w osobnym `span.footer-copyright` (test `.footer-bottom` aktualizujemy).
- **Nowy** `src/styles/legal.css`: `.legal-page` (max-width ~72ch, typografia z tokenów, odstępy `--space-*`), `.legal-toc`, `.legal-updated`, `.footer-legal` (flex, gap, kolor `--color-fg-muted`, hover `--color-fg`), uproszczony topbar (`.legal-topbar .topbar-inner` bez nav). Wszystko na tokenach → Dark/Light automatycznie.
- `vite.config.ts`: inline plugin `spaRouteEntries(routes)` z hookiem `closeBundle()` kopiującym `dist/index.html` do `dist/<route>/index.html` (`mkdirSync({recursive:true})`, `copyFileSync`); `apply: 'build'`.
- `src/main.tsx`: importy `./styles/hero-product.css`, `./styles/legal.css` po `sections.css`.

### 5. Porządki (FR-012)
- `src/App.tsx`: usunąć import i `<LiveChatFab />`; usunąć `src/components/LiveChatFab.tsx`; usunąć reguły `.livechat-fab*` z `sections.css` (w tym z listy reduced-motion).

## Blast radius i testy regresyjne (filar 4)

| Zmiana | Konsumenci / testy do aktualizacji |
| --- | --- |
| `Hero.tsx` (`HERO_ARCHITECTURE_ITEMS` → `HERO_VALUE_ITEMS`, `.hero-board-img` → `.hero-product-window`) | `tests/landing-page-ui.test.tsx` (blok Hero ~194–280, ~1073 binarny `board.png` zostaje — plik nadal istnieje; ~1183 box-shadow → `.hero-product-window` w `hero-product.css`), `tests/hero-parallax-tilt.test.tsx` (`renderHero` selektor, reguły CSS czytane z `hero-product.css` zamiast `sections.css`), `tests/hero-dot-field.test.tsx` (sprawdzić, czy nie odwołuje się do board) |
| `index.html` meta | `tests/project-setup.test.ts` (~54–57; test istnienia `board.png` pozostaje) |
| `App.tsx` topbar / FAB / routing | `tests/landing-page-ui.test.tsx` (~134–191, ~780–815), `tests/topbar-navigation.test.tsx` |
| `Pricing.tsx` dane | `tests/landing-page-ui.test.tsx` (~590–770: oczekiwane `ctas`, liczba destynacji CTA), `tests/sales-sections.test.tsx`, `tests/pricing-glow.test.tsx` (render) |
| `FinalCta.tsx` | `tests/landing-page-ui.test.tsx` (~527–535) |
| `ProductVisuals.tsx` | `tests/sales-sections.test.tsx` (~306–390) |
| `Footer.tsx` | `tests/landing-page-ui.test.tsx` (stopka), nowy `tests/legal-pages.test.tsx` |
| Nowe: `route.ts`, `legal.ts`, `LegalPage.tsx` | nowy `tests/legal-pages.test.tsx` |

## Ryzyka

- Hosting produkcyjny bez SPA fallback → rozwiązane statycznymi `dist/terms/index.html` i `dist/privacy/index.html` (ścieżki assetów absolutne, `base: '/'`).
- Treści prawne to rzetelny szablon SaaS bez nazwy podmiotu prawnego — wymaga akceptacji biznesowej (checklista w `spec.md`).
