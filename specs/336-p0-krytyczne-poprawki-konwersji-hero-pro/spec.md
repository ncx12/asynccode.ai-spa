# Feature Specification: P0 — Krytyczne poprawki konwersji (Hero produktowy, ścieżka „Start building”, /terms i /privacy, Time Points bez Roadmap)

**Feature Branch**: `336-p0-krytyczne-poprawki-konwersji-hero-pro`
**Status**: Ready for implementation
**Input**: Feature Request #336 (P0: konwersja, zaufanie, użyteczność strony `asyncode.ai`)

## Cel biznesowy

Użytkownik od pierwszej sekundy widzi realny produkt (zamiast wewnętrznego brand-boardu), a każde główne CTA prowadzi do samoobsługowej rejestracji (`https://panel.asyncode.ai/register`, z parametrem `?plan=` w Pricing). Demo pozostaje ścieżką drugorzędną. Strona usuwa sprzeczności (Time Points „Roadmap”), martwe elementy (LiveChat FAB) i udostępnia strony prawne `/terms` oraz `/privacy`, do których linkuje formularz rejestracji w panelu.

## User Stories

### US1 — Hero pokazuje produkt w akcji (P0)
Jako odwiedzający chcę w Hero zobaczyć, jak naprawdę działa Asyncode (opis zadania → 4-rolny pipeline → zatwierdzony PR z preview i kosztem), aby od razu zrozumieć wartość i zaufać produktowi.

**Acceptance scenarios**
1. Hero nie renderuje `img[src="/assets/img/board.png"]` ani podpisu „Supplied asyncode.ai brand identity board…”.
2. Hero renderuje okno produktu (`.hero-product-window`) zawierające: krok AI Intake z opisem zadania prostym językiem, pipeline 4 ról `Architect → Designer → Developer → Reviewer` (wszystkie zakończone), zielony status `APPROVED`, link preview `https://app--feat.asyncode.dev` (tekst w `<code>`), koszt `$3.85 · 86% KV-Cache`.
3. Okno produktu jest czytelne w Dark i Light mode (kontrast tekstu ≥ 4.5:1, statusu ≥ 3:1 dla elementów nie-tekstowych), responsywne od 320 px (bez poziomego scrolla strony), a desktopowy efekt tilt (`useHeroTilt`) działa na nowym oknie tak jak wcześniej na obrazie.
4. Nagłówek `h1`: „Describe a feature. Ship a tested, previewed PR—without opening an IDE.”; pasek wartości (lista): `Start in 2 minutes` · `Built-in Factory Constitutions` · `Run 5+ tickets in parallel` · `BYOK (0% markup) or Managed AI`.
5. Primary CTA `Start building now` → `https://panel.asyncode.ai/register`; secondary `Book a live demo` → `#contact`.
6. `index.html`: `og:image` i `twitter:image` = `https://asyncode.ai/assets/img/telemetry-decisions.png` (+ `og:image:alt` po angielsku); żadna meta nie wskazuje `board.png`.

### US2 — Samoobsługowa ścieżka „Start building” (P0)
Jako zdecydowany użytkownik chcę jednym kliknięciem przejść do rejestracji (z wybranym planem), bez umawiania demo.

**Acceptance scenarios**
1. Topbar: `Log in` → `https://panel.asyncode.ai/login`; główne CTA `Start building` → `https://panel.asyncode.ai/register` (kolejność akcji: `Log in`, `Start building`).
2. Pricing — ceny bez zmian ($49 / $149 / $399 / from $999):
   - Starter: `Get started` → `https://panel.asyncode.ai/register?plan=starter` (+ secondary `Book a live demo` → `#contact`, bez zmian),
   - Team: `Get started` → `https://panel.asyncode.ai/register?plan=team` (+ secondary bez zmian),
   - Agency / Scale: primary `Get started` → `https://panel.asyncode.ai/register?plan=agency`, secondary `Book a live demo` → `#contact`,
   - Enterprise: bez zmian (`Contact sales` → `#contact`).
3. Stopka Pricing: `~$0.35–$2` (Fast-Track / Lite fix) · `~$3.50–$5.50` (Full feature with spec, tests & Cross-Model Review) oraz punkt odniesienia ROI: `~20 shipped PRs/month ≈ $45–$75 in raw API tokens`.
4. Final CTA (`#contact`): primary `Start building now` → `https://panel.asyncode.ai/register`; secondary `Book a live demo` → `mailto:hello@asyncode.ai?subject=asyncode.ai%20Live%20Demo%20Request`.
5. Wszystkie linki do panelu otwierają się w tej samej karcie (spójnie z dotychczasowym `Log in`).

### US3 — Telemetry bez sprzeczności (P0)
Jako odwiedzający nie chcę widzieć „Roadmap” przy funkcji, którą plan Team już sprzedaje.

**Acceptance scenarios**
1. Sekcja `#telemetry` nie zawiera tekstu `Roadmap`, `Planned feature, not yet available.` ani klasy `.roadmap-badge`.
2. Karta tytułowana `Config Checkpoints (Time Points)` z opisem: „Before vs. After Config Checkpoints — measure exact Δ cost, P95 latency, success rate, and review loops after every settings change.”
3. `alt` obrazu `telemetry-decisions.png` i `aria-label` figury są po angielsku (brak polskich znaków w atrybutach), np. alt: „asyncode.ai telemetry dashboard showing the detailed history of AI decisions with per-step token and cost accounting”.

### US4 — Strony prawne /terms i /privacy (P0)
Jako użytkownik rejestrujący się w panelu chcę przeczytać Terms of Service i Privacy Policy pod `https://asyncode.ai/terms` i `https://asyncode.ai/privacy`.

**Acceptance scenarios**
1. Wejście bezpośrednie (deep link / odświeżenie) na `/terms` i `/privacy` (także z końcowym `/`) renderuje odpowiednią stronę prawną zamiast landing page — zarówno w `vite dev/preview`, jak i w statycznym buildzie (`dist/terms/index.html`, `dist/privacy/index.html`).
2. Strona prawna: uproszczony nagłówek (logo → `/`, `ThemeToggle`, link `Back to home` → `/`), `h1`, data „Last updated”, spis sekcji z `h2`, stopka; `document.title` = `Terms of Service — asyncode.ai` / `Privacy Policy — asyncode.ai`.
3. Treść Terms obejmuje co najmniej: akceptację warunków, konto i bezpieczeństwo dostępu, plany i rozliczenia (flat team fee, nie per-seat), AI usage: BYOK (0% markup, płatność bezpośrednio u dostawcy) i Managed AI (transparentne rozliczanie tokenów, bez ukrytych marż), własność kodu i wyników, dopuszczalne użycie, dostępność i ograniczenie odpowiedzialności, rozwiązanie umowy, zmiany warunków, kontakt `hello@asyncode.ai`.
4. Treść Privacy obejmuje co najmniej: jakie dane zbieramy (konto, repozytoria/kod w izolowanych worktree, telemetria użycia), cel przetwarzania, klucze API BYOK szyfrowane at-rest i nigdy nieujawniane w UI/logach, podprocesorzy (dostawcy LLM wybrani przez użytkownika: Anthropic, OpenAI, Google; hosting), retencja i usunięcie danych, prawa użytkownika (GDPR), przechowywanie lokalne (`localStorage` tylko dla motywu), kontakt `hello@asyncode.ai`.
5. Stopka (na landing i na stronach prawnych) zawiera linki `Terms of Service` → `/terms` i `Privacy Policy` → `/privacy`. Na stronach prawnych linki sekcji stopki prowadzą do `/#…` (nie do nieistniejących kotwic).
6. Nieznane ścieżki renderują landing page (zachowanie bez zmian).

### US5 — Porządki jakościowe (P0)
1. `LiveChatFab` usunięty z `src/App.tsx`, plik komponentu i reguły CSS `.livechat-fab*` usunięte; na stronie brak `button.livechat-fab`.

## Wymagania funkcjonalne

- **FR-001**: Hero bez `board.png` i podpisu brand-boardu; nowe statyczne okno produktu (US1.2–1.3).
- **FR-002**: Nowy copy Hero + pasek wartości + CTA (US1.4–1.5).
- **FR-003**: Meta `og:image`/`twitter:image` → `telemetry-decisions.png` (US1.6). Plik `public/assets/img/board.png` pozostaje w repo (asset marki), lecz nie jest renderowany ani linkowany z meta.
- **FR-004**: Topbar `Log in` → `/login`, `Start building` → `/register` (US2.1).
- **FR-005**: Pricing CTA z `?plan=` + nowe CTA Agency (US2.2).
- **FR-006**: Zaktualizowane widełki kosztu tokenów + ROI (US2.3).
- **FR-007**: Final CTA (US2.4).
- **FR-008**: Time Points jako wdrożona funkcja + angielskie `alt`/`aria-label` (US3).
- **FR-009**: Routing `/terms`, `/privacy` po `window.location.pathname` + statyczne wejścia w buildzie (US4.1–4.2, 4.6).
- **FR-010**: Treści prawne (US4.3–4.4).
- **FR-011**: Linki prawne w stopce (US4.5).
- **FR-012**: Usunięcie `LiveChatFab` (US5).

## Wymagania niefunkcjonalne

- WCAG AA w obu motywach; okno produktu dekoracyjne elementy `aria-hidden`, a treść znacząca dostępna dla czytników (lista ról, status, koszt).
- Brak nowych zależności npm; brak zapytań sieciowych.
- `prefers-reduced-motion: reduce` — brak tilt/animacji w oknie produktu.
- `npm test`, `npm run typecheck`, `npm run build` — zielone.

## Poza zakresem

- Zmiany cen, tabeli porównawczej Pricing (poza CTA i stopką spend), sekcji innych niż wymienione.
- Backendowy routing / konfiguracja serwera hostingu (rozwiązane statycznymi plikami `dist/<route>/index.html`).
- Formalna weryfikacja prawna treści (patrz checklista QA).

## Checklist ręcznego QA (dla człowieka — nie dla Developera)

- [ ] Hero: okno produktu czytelne w Dark i Light mode, na 375 px / 768 px / 1440 px; tilt działa na desktopie z myszą.
- [ ] Udostępnienie linku `https://asyncode.ai` w Slack/LinkedIn/X pokazuje grafikę produktu (nie brand-board).
- [ ] `https://asyncode.ai/terms` i `/privacy` otwierają się po bezpośrednim wejściu i po odświeżeniu na produkcji.
- [ ] Rejestracja z Pricing przekazuje właściwy `plan` w panelu.
- [ ] Treści Terms/Privacy zatwierdzone przez właściciela biznesu / prawnika (nazwa podmiotu, jurysdykcja).
