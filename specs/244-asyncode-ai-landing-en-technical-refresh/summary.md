Wdrożyłem rozwiązanie dla zadania „asyncode.ai landing: EN technical refresh per /docs/landing-page-brief.md + enforce Designer opus-5-5 (CLI) + login link to panel.asyncode.ai”:

### Co zostało naprawione i dodane

1. **Kanoniczna nawigacja i kotwice sekcji** (`src/constants/navigation.ts`)

   - Zaktualizowano tablicę `NAV_LINKS`, zastępując polskie etykiety docelowymi angielskimi pozycjami nawigacji z briefu oraz kontraktu UI/UX (`specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`): `How it works` (`#how`), `Capabilities` (`#capabilities`), `Comparison` (`#comparison`) oraz `Use cases` (`#use-cases`).

   - Zachowano interfejs `NavLinkItem` oraz pojedyncze źródło prawdy współdzielone przez górny pasek nawigacji (`src/App.tsx`) i stopkę (`src/components/Footer.tsx`).

2. **Powłoka strony i górny pasek nawigacji** (`src/App.tsx`, `src/styles/sections.css`)

   - Zaktualizowano angielskie etykiety dostępności dla linku pomijania treści (`Skip to content`), linku marki (`asyncode.ai home`), przycisku menu mobilnego (`Open menu` / `Close menu`) i głównej nawigacji (`Primary navigation`).

   - Dodano trwały link `Log in` kierujący w tej samej karcie do `https://panel.asyncode.ai` oraz główne wezwanie do działania `Book a live demo` prowadzące do kotwicy `#contact`.

3. **Angielska sekcja Hero i pasek architektury** (`src/components/Hero.tsx`, `src/styles/sections.css`)

   - Przebudowano komponent `Hero` zgodnie z sekcją 1 briefu (`docs/landing-page-brief.md`) oraz kontraktem UI/UX (`specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`), dodając monospacowy eyebrow `AUTONOMOUS SPEC-TO-PR ORCHESTRATION`, jedyny na stronie nagłówek `H1` (`Stop babysitting AI in your IDE. Delegate tickets. Ship reviewed PRs.`) oraz pełny podtytuł techniczny opisujący wielomodelowy potok (`Claude, OpenAI, and Gemini`) i izolowane `git worktree`.

   - Dodano parę przycisków akcji: główne CTA `See it on your backlog` (`#contact`) oraz drugorzędne CTA `Explore the pipeline` (`#how`), a poniżej semantyczną listę pięciu monospacowych elementów architektury (`HERO_ARCHITECTURE_ITEMS`) zawijającą się responsywnie na wąskich ekranach bez poziomego przepełnienia.

   - Osadzono dostarczoną grafikę `public/assets/img/asyncode-logo-board.png` w semantycznym znaczniku `<figure>` z rzetelnym angielskim tekstem alternatywnym i podpisem opisującym planszę identyfikacji wizualnej marki (bez fałszywego określania jej jako dashboard), zachowując `loading="eager"`, `decoding="async"` oraz natywne wymiary `1600×1530`, a także usunięto niebieską poświatę z tła i ramki Hero na rzecz czystej, monochromatycznej estetyki `1px`.

4. **Sekcja konwersji końcowej (Final CTA)** (`src/components/FinalCta.tsx`, `src/App.tsx`, `src/styles/sections.css`)

   - Utworzono komponent `FinalCta` realizujący Sekcję 8 briefu (`docs/landing-page-brief.md`) oraz kontrakt UI/UX (`specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`) z semantycznym `<section id="contact">`, monospacowym eyebrow `GET STARTED`, nagłówkiem `Ready to put your backlog on async autopilot?` oraz tekstem zachęcającym do przetestowania trzech rzeczywistych zadań z repozytorium.

   - Dodano dwa statyczne wezwania do działania bez formularzy ani zapytań backendowych: główne CTA `Book a live demo` (link `mailto:hello@asyncode.ai?subject=asyncode.ai%20Live%20Demo%20Request`) oraz drugorzędne CTA `View sample workflow` (kotwica `#how`).

   - Włączono `FinalCta` do głównego przepływu strony w `src/App.tsx` oraz dodano ściśle monochromatyczne style panelu konwersji (`.section-final-cta`, `.final-cta-panel`) w `src/styles/sections.css`.

5. **Pływający placeholder LiveChat FAB** (`src/components/LiveChatFab.tsx`, `src/styles/sections.css`, `src/App.tsx`)

   - Zaktualizowano komponent `LiveChatFab` zgodnie z Sekcją 9 briefu (`docs/landing-page-brief.md`) oraz kontraktem UI/UX (`specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md`), ustawiając `aria-label="Live chat (coming soon)"`, `title="Live chat coming soon"` oraz widoczny monochromatyczny dymek podpowiedzi (`Live chat coming soon`) przy najechaniu lub fokusie klawiatury (`:hover` / `:focus-visible`).

   - Zachowano semantykę nieaktywnego placeholdera (`type="button"`, `aria-disabled="true"`) bez żadnej akcji kliknięcia ani wywołań sieciowych / skryptów zewnętrznych, uzupełniając przy tym brakujące osadzenie `<UseCases />` w `src/App.tsx`, aby kompilacja TypeScript (`tsc --noEmit`) przechodziła bez błędów.

6. **Obsługa domen podglądu gałęzi w Vite Preview** (`vite.config.ts`)

   - Rozszerzono konfigurację w `vite.config.ts` o blok `preview: { allowedHosts: ['.asyncode.dev'] }`, umożliwiający bezpieczne serwowanie podglądów gałęzi pod subdomenami `*.asyncode.dev`.

   - Zachowano w pełni dotychczasową konfigurację statycznego buildu produkcyjnego (`base: '/'`, `publicDir: 'public'`, `outDir: 'dist'`, `assetsDir: 'assets'`, `sourcemap: false`).
