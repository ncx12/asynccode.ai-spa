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

4. **Monochromatyczny system stylów, konfiguracja Vite Preview oraz testy regresyjne UI (T016)** (`src/styles/tokens.css`, `src/styles/globals.css`, `src/styles/sections.css`, `vite.config.ts`, `tests/landing-page-ui.test.tsx`, `tests/project-setup.test.ts`)

   - Dostosowano tokeny i arkusze CSS do ścisłej palety monochromatycznej (`#000000`, `#09090B`, `#18181B`, `#27272A`, `#FFFFFF` bez niebieskiego akcentu i gradientów), wyraźnych stanów `:focus-visible`, celów dotykowych `>= 44px`, responsywności `375px–1440px+` bez przepełnienia poziomego oraz dodano obsługę `allowedHosts: ['.asyncode.dev']` w `vite.config.ts`.

   - Przebudowano zestaw testów regresyjnych w `tests/landing-page-ui.test.tsx` (oraz zsynchronizowano `tests/project-setup.test.ts`), weryfikując pojedynczy nagłówek `H1` w Hero, semantyczne landmarki i unikalność identyfikatorów sekcji, kotwicę `How it works` (`#how`), link `Log in` do `https://panel.asyncode.ai` otwierany w tej samej karcie, nagłówki `Capabilities` i `Comparison`, etykiety `Multi-LLM`, dokładne liczby elementów we wszystkich sekcjach, rzetelne atrybuty `alt` obrazów, dostępność i brak wywołań sieciowych w `LiveChatFab`, menu mobilne, `prefers-reduced-motion` oraz pomyślny build `tsc --noEmit && vite build`.
