Wdrożyłem rozwiązanie dla zadania „Redesign sekcji 3 (audytowalny pipeline): nowy motyw, boxy i lepsza prezentacja korzyści”:

### Co zostało naprawione i dodane

1. **Dane sekcji audytowalnego pipeline'u (copy, typy i ikony)** (`src/constants/auditPipeline.tsx`)

   - Zdefiniowano niemutowalne typy danych `AuditArtifactKind` (`'code' | 'text'`), `AuditArtifact` oraz `AuditPipelineStep` ze wszystkimi polami oznaczonymi jako `readonly`.

   - Dodano stałe konfiguracyjne `AUDIT_PIPELINE_MIN_STEPS = 3` i `AUDIT_PIPELINE_MAX_STEPS = 5` oraz tablicę `AUDIT_PIPELINE_STEPS` zawierającą 4 punkty kontrolne (`plan-on-record`, `independent-review`, `visible-changes`, `full-trail`) z tytułami, opisami, artefaktami oraz ikonami SVG (jako fragmenty JSX dla `<StrokeIcon>`) zgodnie ze specyfikacją `spec.md` §4 oraz `plan.md` §2.1.

2. **Tokeny motywu `--audit-*`** (`src/styles/tokens.css`)

   - Dodano sekcję komentarza `/* ── Sekcja 3: audit rail ── */` w `:root` (motyw ciemny) oraz `:root[data-theme='light']` (motyw jasny) z 8 zmiennymi CSS: `--audit-grid-line`, `--audit-glow`, `--audit-rail`, `--audit-node-bg`, `--audit-node-ring`, `--audit-node-halo`, `--audit-node-icon` oraz `--audit-pulse`.

   - Zastosowano wyłącznie wartości `rgba(...)` oraz dozwolone kolory hex z palety projektu (`#09090b`, `#ffffff`, `#2f5bff`) zgodnie z tabelą w `spec.md` §5.3.

3. **Komponenty prezentacyjne audit rail** (`src/components/audit-pipeline/AuditArtifactChip.tsx`, `src/components/audit-pipeline/AuditStep.tsx`, `src/components/audit-pipeline/AuditRail.tsx`)

   - Utworzono `AuditArtifactChip` renderujący element `<li class="audit-artifact">` z semantycznym znacznikiem `<code>` dla `kind === 'code'` oraz `<span>` dla `kind === 'text'`.

   - Utworzono `AuditStep` realizujący strukturę DOM węzła kontrolnego: `.audit-node` z reużytym komponentem `StrokeIcon` (`size={32}`), dekoracyjny numer kroku `.audit-step-num` (`aria-hidden="true"`) wyliczany dynamicznie z indeksu (`String(index + 1).padStart(2, '0')`), nagłówek `h3.audit-step-title`, opis `p.audit-step-desc` oraz warunkowo renderowaną listę `ul.audit-artifacts` z `aria-label="Artifacts"`.

   - Utworzono `AuditRail` renderujący uporządkowaną listę `<ol>` (z obsługą pustej tablicy kroków przez zwrot `null`) oraz wyeksportowano czystą funkcję pomocniczą `getAuditRailClassName(count)` zwracającą `'audit-rail audit-rail--steps-N'` dla liczby kroków z przedziału 3–5 oraz `'audit-rail'` poza tym zakresem — bez hard-coded copy i bez atrybutów `style`.

4. **Kontener sekcji 3 (`USP.tsx`)** (`src/components/USP.tsx`)

   - Usunięto przestarzałą tablicę kafli `USP_ITEMS`, interfejs `UspItem` oraz nieużywane re-eksporty `UspIcon` i `UspIconProps`.

   - Zachowano domyślny eksport `USP`, identyfikator `section#capabilities`, atrybut dostępności `aria-labelledby="capabilities-heading"` oraz klasy `section-pad section-fade` (bez modyfikacji `src/App.tsx`), podmieniając klasę motywu `section-usp` na `section-audit`.

   - Pozostawiono dotychczasowy eyebrow i nagłówek `h2`, zaktualizowano `p.section-lead` na nowy tekst ze `spec.md` §4 oraz osadzono pod nagłówkiem komponent `<AuditRail steps={AUDIT_PIPELINE_STEPS} />`.

5. **Style audit rail (desktop, mobile, motywy i animacja impulsu)** (`src/styles/sections.css`)

   - Zastąpiono blok „Section 3: Capabilities / USP” nowym blokiem „Section 3: Auditable pipeline (#capabilities)” z tłem opartym na zmiennych projektu, dekoracyjną siatką blueprint `.section-audit::before` wygaszaną maską radialną (`#000000`) oraz poświatą marki `.section-audit::after`.

   - Wdrożono responsywny grid `.audit-rail` ze zmienną `--audit-step-count` i modyfikatorami `.audit-rail--steps-3|4|5`, okrągłe węzły `.audit-node` (64 px na desktopie, 48 px i ikony SVG 24 px poniżej 1024 px) z pierścieniem i halo oraz podświetleniem hover/focus-within w `@media (hover: hover) and (pointer: fine)`.

   - Dodano geometryczne łączniki osi `.audit-step:not(:last-child)::after` (poziome na desktopie i pionowe w układzie mobilnym `< 1024 px` z `max-width: 640px`), regułę fallbacku `:nth-child(4n)` dla wariantów bez modyfikatora liczby kroków, typografię kroków oraz chipy artefaktów `.audit-artifact` z przerywanym obramowaniem i resetem zagnieżdżonego znacznika `code`.

   - Zaimplementowano animację przepływu impulsu `@keyframes auditPulse` (oraz pionowy wariant `@keyframes auditPulseY` na mobile) aktywną wyłącznie w `@media (prefers-reduced-motion: no-preference)` z opóźnieniami sekwencyjnymi `:nth-child(1..5)`, wstrzymywaniem poza widokiem dla `.section-fade.will-animate:not(.is-visible)` oraz całkowitym wyłączeniem `.audit-step::before` w bloku `@media (prefers-reduced-motion: reduce)`.

   - Usunięto wszystkie odniesienia do `.usp-*` z `src/styles/sections.css`, w tym regułę `.usp-grid` z `@media (max-width: 1199px)` oraz selektory `.usp-grid` z `@media (max-width: 1023px)` i `@media (max-width: 639px)`, bez naruszania współdzielonych selektorów `.how-grid`, `.multi-llm-grid` i `.showcase-callouts`.

6. **Testy jednostkowe modułu audytowalnego pipeline'u** (`tests/audit-pipeline.test.tsx`)

   - Dodano zestaw testów jednostkowych opartych na `createRoot` + `act` w środowisku `jsdom` weryfikujący inwarianty danych `AUDIT_PIPELINE_STEPS`: liczbę kroków w przedziale `[3, 5]`, unikalne identyfikatory `id` w formacie kebab-case, limity długości tekstów (tytuł ≤ 7 słów, opis ≤ 26 słów) oraz obecność co najmniej jednego niepustego artefaktu na każdy krok.

   - Pokryto testami funkcję pomocniczą `getAuditRailClassName` dla wartości `2`, `3`, `4`, `5` i `6` (oraz przypadków brzegowych `0`, `-1`, `3.5`).

   - Zweryfikowano renderowanie komponentu `AuditRail` dla 4 domyślnych kroków, dla 3-elementowego wycinka oraz dla stanów brzegowych (pusta tablica kroków, krok bez artefaktów, 6 kroków bez modyfikatora): liczbę `li.audit-step`, dynamiczne numery `01..0N` z `aria-hidden="true"`, zgodność nagłówków `h3` i opisów, semantyczne chipy `<code>` dla `kind === 'code'` i `<span>` dla `kind === 'text'`, wymiary ikon SVG `32×32` z `aria-hidden="true"`, brak jakichkolwiek atrybutów `style` w DOM oraz poprawne klasy modyfikatorów na elemencie `<ol>`.

7. **Testy regresji UI strony docelowej** (`tests/landing-page-ui.test.tsx`)

   - Zaktualizowano asercje DOM dla sekcji 3 (`section#capabilities.section-audit`): weryfikacja 4 punktów kontrolnych `li.audit-step` wewnątrz `ol.audit-rail.audit-rail--steps-4`, 4 ikon węzłów `.audit-node svg` o wymiarach `32×32` z `aria-hidden="true"`, nowego tekstu `.section-lead` oraz całkowitego braku przestarzałych klas `.usp-card`, `.usp-grid` i `.usp-icon-box` w DOM.

   - Zaktualizowano kontrakt semantycznych tokenów `<code>` w sekcji 3 do zestawu `['spec.md', 'plan.md', 'tasks.md', 'APPROVED', '*.asyncode.dev']` przy zachowaniu istniejących asercji tokenów w sekcjach `#how` oraz `#multi-llm`.

   - Dodano kontrakty CSS i tokenów motywu: potwierdzenie braku selektorów `.usp-` w `src/styles/sections.css`, obecności animacji `@keyframes auditPulse` i reguły wygaszania `.audit-step::before` w bloku `@media (prefers-reduced-motion: reduce)`, zawężenia gradientów wyłącznie do `.section-hero` i `.section-audit` oraz zdefiniowania wszystkich 8 tokenów `--audit-*` zarówno w `:root`, jak i w `:root[data-theme='light']` w `src/styles/tokens.css`.
