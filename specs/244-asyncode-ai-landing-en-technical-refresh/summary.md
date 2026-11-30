Wdrożyłem rozwiązanie dla zadania „asyncode.ai landing: EN technical refresh per /docs/landing-page-brief.md + enforce Designer opus-5-5 (CLI) + login link to panel.asyncode.ai”:

### Co zostało naprawione i dodane

1. **Kanoniczna nawigacja i powłoka strony** (`src/constants/navigation.ts`, `src/App.tsx`, `index.html`)

   - Zaktualizowano tablicę `NAV_LINKS` do docelowych angielskich pozycji nawigacji z briefu oraz kontraktu UI/UX (`specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`): `How it works` (`#how`), `Capabilities` (`#capabilities`), `Comparison` (`#comparison`) oraz `Use cases` (`#use-cases`).

   - Dodano w `src/App.tsx` trwały link `Log in` otwierający `https://panel.asyncode.ai` w tej samej karcie, główne CTA `Book a live demo` (`#contact`), angielski skip-link (`Skip to content`), obsługę mobilnego menu (`Open menu` / `Close menu`) i respektowanie `prefers-reduced-motion: reduce`, a w `index.html` ustawiono `lang="en"` oraz angielskie metadane SEO i Open Graph.

2. **Angielska sekcja Hero, The Shift, Capabilities, How It Works i Multi-LLM** (`src/components/Hero.tsx`, `src/components/TheShift.tsx`, `src/components/USP.tsx`, `src/components/HowItWorks.tsx`, `src/components/MultiLlmCostControl.tsx`)

   - Przebudowano `Hero` z jedynym nagłówkiem `H1` (`Stop babysitting AI in your IDE. Delegate tickets. Ship reviewed PRs.`), przyciskami `See it on your backlog` i `Explore the pipeline`, pięcioma monospacowymi elementami architektury (`HERO_ARCHITECTURE_ITEMS`) oraz planszą `public/assets/img/asyncode-logo-board.png` z rzetelnym angielskim opisem alternatywnym.

   - Dodano sekcję `TheShift` (`#shift`) zestawiającą narzędzia synchroniczne z asynchroniczną fabryką oprogramowania, rozbudowano `USP` (`#capabilities`) do 8 kart wyróżników w 4-kolumnowej siatce, przepisano 4 etapy `HowItWorks` (`#how`) z jawnym przepływem ról `Architect → Designer → Developer → Reviewer` oraz wdrożono `MultiLlmCostControl` (`#multi-llm`) z 4 blokami kontroli kosztów (`NO VENDOR LOCK-IN`, `10-LEVEL COMPLEXITY SCALE`, `TIERED ESCALATION & LOOP CAPS`, `KV-CACHE + CLI-FIRST HYBRID`).

3. **Sekcja Product Showcase, Comparison, Use Cases, Final CTA, Footer i LiveChat FAB** (`src/components/ProductVisuals.tsx`, `src/components/Comparison.tsx`, `src/components/UseCases.tsx`, `src/components/FinalCta.tsx`, `src/components/Footer.tsx`, `src/components/LiveChatFab.tsx`)

   - Zaktualizowano `ProductVisuals` (`#showcase`) do sekcji `FULL VISIBILITY` z 4 kartami telemetrii (`Lifecycle Timeline`, `Live Agent Stream`, `Cross-Model Verdict`, `Token & Cost Ledger`), rzetelnym opisem planszy marki oraz notą `Asyncode builds Asyncode.`

   - Wdrożono semantyczną tabelę `Comparison` (`#comparison`, 4 kolumny narzędzi × 7 wierszy możliwości z mobilnym przełamaniem kart `data-label`), 3 karty grup docelowych w `UseCases` (`#use-cases`), sekcję `FinalCta` (`#contact`) ze statycznymi akcjami `mailto:` i `#how`, angielską stopkę `Footer` z usuniętym zduplikowanym `id="contact"`, linią `Autonomous Spec-to-PR Software Factory.` i prawami autorskimi `© 2026 asyncode.ai. All rights reserved.`, a także nieaktywny placeholder `LiveChatFab` (`aria-label="Live chat (coming soon)"`, dymek `Live chat coming soon`, zero wywołań sieciowych).

4. **Monochromatyczny system stylów, konfiguracja Vite Preview oraz weryfikacja buildu i testów regresyjnych (T016–T017)** (`src/styles/tokens.css`, `src/styles/globals.css`, `src/styles/sections.css`, `vite.config.ts`, `tests/landing-page-ui.test.tsx`, `tests/project-setup.test.ts`, `specs/244-asyncode-ai-landing-en-technical-refresh/plan.md`)

   - Dostosowano tokeny i arkusze CSS do ścisłej palety monochromatycznej (`#000000`, `#09090B`, `#18181B`, `#27272A`, `#FFFFFF` bez niebieskiego akcentu i gradientów), wyraźnych stanów `:focus-visible`, celów dotykowych `>= 44px`, responsywności `375px–1440px+` bez przepełnienia poziomego oraz dodano obsługę `allowedHosts: ['.asyncode.dev']` w `vite.config.ts`.

   - Zweryfikowano pełny zestaw testów regresyjnych Vitest (`tests/project-setup.test.ts` i `tests/landing-page-ui.test.tsx` — 11/11 testów zakończonych sukcesem), kontrolę typów TypeScript (`tsc --noEmit`), konfigurację `preview.allowedHosts: ['.asyncode.dev']` dla subdomen `*.asyncode.dev` oraz produkcyjny build statyczny `vite build` (`dist/`), zapisując wyniki weryfikacji w `specs/244-asyncode-ai-landing-en-technical-refresh/plan.md`.

5. **Egzekwowanie polityki providerów Designer (`cli:opus-5-5`) i Reviewer oraz limitu pętli naprawczych (T018)** (`specs/244-asyncode-ai-landing-en-technical-refresh/plan.md`, `specs/244-asyncode-ai-landing-en-technical-refresh/tasks.md`)

   - Udokumentowano w `specs/244-asyncode-ai-landing-en-technical-refresh/plan.md` sekcję `Agent Provider & Review Policy Record (T018)` potwierdzającą wymuszenie providera `cli:opus-5-5` (lokalne CLI Opus 5.5) dla roli UI/UX Designera przy tworzeniu `specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`.

   - Zarejestrowano dobór rodzin modeli (Developer z routingu złożoności C:1–C:10 z prefiksem KV-cache oraz Reviewer z odmiennej rodziny LLM niż wszystkie uruchomienia Developera) wraz z limitem maksymalnie 2 automatycznych pętli naprawczych (`max_loops = 2`, licznik `0 / 2` przed finalnym review) i przejściem w stan `awaiting_user_input` w przypadku nierozwiązania uwag po drugiej iteracji.

6. **Audyt publicznego copy względem kanonicznego briefu i kontraktu UI/UX (T019)** (`src/components/Hero.tsx`, `src/components/TheShift.tsx`, `src/components/USP.tsx`, `src/components/HowItWorks.tsx`, `src/components/MultiLlmCostControl.tsx`, `tests/landing-page-ui.test.tsx`)

   - Przeprowadzono audyt treści sekcji `Hero`, `TheShift`, `USP`, `HowItWorks` oraz `MultiLlmCostControl` względem `docs/landing-page-brief.md` i sekcji 6 w `specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`; wyeliminowano niepoparte dowodami w repozytorium twierdzenie procentowe (`wastes 60–75% of your token budget`) z podtytułu `src/components/MultiLlmCostControl.tsx`, zachowując rzeczowy przekaz o drenażu budżetu tokenów i ślepych punktach pojedynczego modelu (`drains your token budget and creates blind spots`) oraz wyeksportowano interfejs `CostControlMechanism` z modyfikatorami `readonly`.

   - Uzupełniono opis karty `multi-llm-cost` w `src/components/USP.tsx` o pełne brzmienie mechanizmu routingu złożoności z briefu (`fast, economical models handle triage, chat, and first-pass fixes, while flagship models escalate only when real architectural complexity requires it`) oraz rozszerzono testy regresyjne w `tests/landing-page-ui.test.tsx` o asercję wykluczającą niepotwierdzone deklaracje procentowe w sekcji Multi-LLM.

7. **Audyt linków, zasobów graficznych i pełnej kolejności sekcji (T020)** (`src/App.tsx`, `src/constants/navigation.ts`, `src/components/ProductVisuals.tsx`, `src/components/Comparison.tsx`, `src/components/UseCases.tsx`, `src/components/FinalCta.tsx`, `src/components/Footer.tsx`, `src/styles/sections.css`, `tests/landing-page-ui.test.tsx`)

   - Zweryfikowano i ujednolicono kolejność akcji w górnym pasku nawigacji `src/App.tsx` zgodnie z kontraktem `specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md` (drugorzędny link `Log in` prowadzący w tej samej karcie do `https://panel.asyncode.ai` przed głównym przyciskiem `Book a live demo` prowadzącym do `#contact`) oraz podkreślono wizualną hierarchię głównego CTA w `src/styles/sections.css`.

   - Ujednolicono w `src/components/Comparison.tsx` nadtytuł sekcji do kanonicznego `HOW WE COMPARE` z briefu i wyeksportowano niemutowalny interfejs `ComparisonRow`; potwierdzono poprawność rozwiązywania wszystkich kotwic (`#hero`, `#shift`, `#capabilities`, `#how`, `#multi-llm`, `#showcase`, `#comparison`, `#use-cases`, `#contact`), rzetelny opis alternatywny planszy `public/assets/img/asyncode-logo-board.png` w `Hero` i `ProductVisuals`, prawdziwy link społecznościowy LinkedIn (`https://www.linkedin.com/company/asyncode`) w `src/components/Footer.tsx` oraz pełną reprezentację wszystkich 10 sekcji (Sections 0–9) potwierdzoną testami regresyjnymi w `tests/landing-page-ui.test.tsx`.

8. **Przegląd responsywności (375px, 768px, 1024px, 1440px+) oraz dostępności WCAG AA (T021)** (`src/App.tsx`, `src/main.tsx`, `src/styles/tokens.css`, `src/styles/globals.css`, `src/styles/sections.css`, `tests/landing-page-ui.test.tsx`)

   - Rozszerzono obsługę klawiatury i mobilnego menu w `src/App.tsx`: zamykanie otwartego menu klawiszem `Escape` z przywróceniem fokusu na przycisk `.topbar-menu-toggle`, zamykanie menu po kliknięciu logo lub głównego CTA w nagłówku oraz automatyczny reset stanu przy rozszerzeniu viewportu do `>= 1024px`, wraz z klasą `.is-menu-open` zapewniającą kontrastowe tło paska przy `scrollY === 0` (dodatkowo ujednolicono komunikat błędu startowego w `src/main.tsx` na język angielski).

   - Dopracowano responsywność i brak poziomego przepełnienia na progach `375px`, `768px`, `1024px` i `1440px+` w `src/styles/tokens.css`, `src/styles/globals.css` i `src/styles/sections.css`: dopasowano odstępy paska nawigacji z `white-space: nowrap` oraz 2-kolumnowy układ `.usp-grid` poniżej `1200px` (`1024px–1199px`), poprawiono czytelność tabeli `Comparison` na `768px` (łamanie na granicach słów `overflow-wrap: break-word` i skompaktowane wypełnienia) oraz układ kart porównania poniżej `768px` (`@media (max-width: 767px)` z rozdzieleniem wierszy narzędzi i wyróżnieniem `asyncode.ai`), ujednolicono paletę do ścisłych neutralnych barw z briefu (`--color-fg-subtle: rgba(228, 228, 231, 0.78)` o kontraście `> 7.6:1`) i obramowań kontrolek spełniających WCAG 1.4.11 (`>= 3:1`), zapewniono cele dotykowe `>= 44px`, pełne wygaszenie transformacji w `prefers-reduced-motion: reduce` oraz bezpieczny dolny margines stopki z `env(safe-area-inset-bottom)` dla pływającego przycisku `LiveChatFab`, potwierdzając całość rozszerzonym zestawem testów `tests/landing-page-ui.test.tsx` i buildem `vite build`.
