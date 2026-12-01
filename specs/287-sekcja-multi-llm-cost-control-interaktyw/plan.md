# Plan #287: Multi-LLM Cost Control — AI Cost & Routing Control Plane

## Kontekst
Stos: React 18 + Vite + TypeScript, czysty CSS (`src/styles/{tokens,sections,globals}.css`), Vitest + jsdom. Testy piszemy bez testing-library, we wzorcu `createRoot` + `act`, jak w `tests/how-it-works.test.tsx`. Jeśli w worktree brakuje `node_modules`, zaczynamy od `npm ci`.

`MultiLlmCostControl.tsx` jest liściem grafu: importuje go tylko `src/App.tsx`, a sam nie importuje nic. Promień rażenia ogranicza się więc do tej sekcji, `src/styles/sections.css` i asercji w `tests/landing-page-ui.test.tsx`.

## Drabinka decyzyjna (reuse-first)
| Potrzeba | Decyzja |
| :--- | :--- |
| Suwak 1–10 + klawiatura | natywny `<input type="range">`: klawiatura i ARIA `slider` są wbudowane, bez własnego `role="slider"` |
| Ogłaszanie zmian | natywny `<output aria-live="polite">` |
| Stan | `useState` w `MultiLlmCostControl` (jeden stan = spójność wszystkich wskaźników); bez kontekstu i reducera |
| Ikona Intake | `src/components/icons/StrokeIcon.tsx` (reuse) |
| Ramka raportu | reuse klas CSS `.how-window`, `.how-window-bar`, `.how-window-dots`, `.how-window-dot`, `.how-window-title`, `.how-window-note`, `.how-window-body` z sekcji 4. **Nie** reużywamy komponentu `ArtifactPanel`, bo jest typowany na `HowArtifact` i zmiana jego kontraktu poszerzyłaby promień rażenia |
| Nazwy ról | reuse typu `HowRole` z `src/constants/howItWorks.tsx` (+ `'Intake'`), bez duplikowania literałów |
| Styl chipów aktywnych | wzorzec `.how-role[data-active]` (obramowanie + waga + odwrócone kolory) powtórzony w nowych klasach `.cost-*` (osobne selektory, żeby nie sprzęgać sekcji) |
| Pasek KV bez inline `style` | atrybut `data-kv="85..90"` + 6 reguł CSS `inline-size` (inline style złamałby asercję `[style]` = 0) |
| Nowe zależności | brak |

## Pliki
| Plik | Zmiana |
| :--- | :--- |
| `docs/landing-page-brief.md` | Section 4B: dopisać copy Intake (etap `00`), ścieżek Fast Track/Lite/Full Spec, KV cache 85–90%, Full Agents Report, decision cues; usunąć „60–75%” z subheadingu; notka o prezentacji (suwak, 2 kolumny / 1 kolumna, reduced motion) |
| `src/constants/costControl.tsx` | **nowy**: typy + dane (copy) + czyste funkcje mapujące tier |
| `src/components/cost-control/IntakeAssistantCard.tsx` | **nowy** (FR-002, FR-003) |
| `src/components/cost-control/TierControl.tsx` | **nowy**: label + range + podziałki + wskaźnik 3 ścieżek (FR-004–FR-007) |
| `src/components/cost-control/RoleRoutingList.tsx` | **nowy** (FR-008) |
| `src/components/cost-control/KvCacheMeter.tsx` | **nowy** (FR-009) |
| `src/components/cost-control/AgentsReportPreview.tsx` | **nowy** (FR-010) |
| `src/components/MultiLlmCostControl.tsx` | kontener: stan tieru, układ, `<output>`, zachowane `MECHANISMS` (FR-001, FR-011, FR-012) |
| `src/styles/sections.css` | nowe style `.cost-*` w bloku „Multi-LLM routing and cost controls”, media queries, `no-preference`/`forced-colors` |
| `tests/multi-llm-cost-control.test.tsx` | **nowy** |
| `tests/landing-page-ui.test.tsx` | aktualizacja asercji sekcji 4B |

## Architektura

### Dane i logika: `src/constants/costControl.tsx`
Plik `.tsx` (jak `howItWorks.tsx`), bo copy zawiera `ReactNode` z `<code>`. Funkcje są czyste i trzymane obok danych, które mapują. Jest ich mało, więc nie rozbijamy ich na osobny plik `lib`.
```ts
export type ComplexityTier = 1|2|3|4|5|6|7|8|9|10;
export const COMPLEXITY_TIER_MIN = 1, COMPLEXITY_TIER_MAX = 10, COMPLEXITY_TIER_DEFAULT: ComplexityTier = 5;
export type SpecTrackId = 'fast-track' | 'lite' | 'full-spec';
export interface SpecTrack { id: SpecTrackId; label: 'Fast Track'|'Lite'|'Full Spec'; tierRange: readonly [ComplexityTier, ComplexityTier]; artifacts: readonly string[]; summary: string; }
export const SPEC_TRACKS: readonly SpecTrack[];            // FR-007 (1–3, 4–6, 7–10)
export type CostRole = 'Intake' | HowRole;                 // reuse HowRole
export const COST_ROLES: readonly CostRole[] = ['Intake', ...HOW_ROLES];
export type ModelClass = 'Lightweight' | 'Mid-tier' | 'Flagship' | 'Skipped';
export interface RoleRoute { role: CostRole; modelClass: ModelClass; note?: string; }
export const KV_CACHE_MIN_PCT = 85, KV_CACHE_MAX_PCT = 90, CACHED_INPUT_PRICE_RATIO = 0.1;
export interface TierProfile { tier; track: SpecTrack; routes: readonly RoleRoute[]; kvCachePct: number; inputSavingsPct: number; decisionCues: readonly string[]; }

export function clampTier(value: number): ComplexityTier;          // NaN → DEFAULT, round, clamp
export function resolveSpecTrack(tier): SpecTrack;
export function resolveRoleRoutes(tier): readonly RoleRoute[];      // tabela FR-008
export function resolveKvCachePct(tier): number;                    // 85 + round((t-1)*5/9)
export function resolveInputSavingsPct(kvPct: number): number;      // round(kv*(1-0.1))
export function resolveTierProfile(tier): TierProfile;              // kompozycja powyższych + decision cues (FR-010)
export const INTAKE_STEPS, INTAKE_EXCHANGE, COST_CONTROL_MECHANISMS; // copy z briefu
```
Tabela routingu to deklaratywna mapa: dla każdej roli lista `[maxTierInclusive, ModelClass, note?]`, bez łańcucha `if`. Dzięki temu `resolveRoleRoutes` jest jedną pętlą.

Oczekiwane wartości (do testów): KV `[85,86,86,87,87,88,88,89,89,90]` dla tierów 1–10. Oszczędność: tier 1 → 77, tier 10 → 81.

### Komponenty
- `MultiLlmCostControl` (kontener): `const [tier, setTier] = useState(COMPLEXITY_TIER_DEFAULT)`, `const profile = useMemo(() => resolveTierProfile(tier), [tier])`. Na `<div className="cost-plane" data-tier={tier} data-track={profile.track.id}>` renderuje dwie kolumny (`.cost-plane-intake`, `.cost-plane-metrics`), potem `<output className="cost-summary" aria-live="polite">`, a na końcu dotychczasową listę `.multi-llm-grid` z danymi przeniesionymi do `COST_CONTROL_MECHANISMS`. Nagłówek sekcji bez zmian.
- `IntakeAssistantCard({ tier })`: H3 „Intake AI Assistant”, etykieta `00 · Before the pipeline starts`, `<ol>` 3 kroków, mock wymiany (`<dl>`/`<p>`) i linia „Complexity Tier assigned: {tier}/10”.
- `TierControl({ tier, track, onTierChange })`: `useId()` dla `id` inputu i `aria-describedby`, `<label htmlFor>`, `<input type="range" min max step value aria-valuetext onChange={(e) => onTierChange(clampTier(e.currentTarget.valueAsNumber))}>`, podziałki `aria-hidden`, a pod nimi `<ul className="cost-tracks">` z 3 elementami `data-active` + `visually-hidden` „(active)” i artefaktami w `<code>`.
- `RoleRoutingList({ routes })`: `<ul className="cost-routes">`, każdy `li` ma `data-model-class`, nazwę roli, klasę modelu i opcjonalną notkę. Dla Skipped stosujemy styl przerywanego obramowania, wzorem nieaktywnego `.how-role`.
- `KvCacheMeter({ kvCachePct, inputSavingsPct })`: etykieta, wartość `{kv}%`, opis pasma „Typical range: 85–90%”, tor `.cost-kv-track` z `.cost-kv-fill[data-kv]` (`aria-hidden`), wpływ „≈ −{savings}% input token cost vs. uncached” i przypis o założeniu 10%.
- `AgentsReportPreview({ profile })`: ramka `.how-window` + `<dl className="cost-report">` z 7 wierszami FR-010 i zdanie o świadomych decyzjach pod ramką.

Wszystkie komponenty są prezentacyjne, bez własnego stanu. Jedyny stan żyje w kontenerze.

### CSS (`src/styles/sections.css`, sekcja Multi-LLM)
- `.cost-plane`: `display: grid; gap: var(--space-24); margin-bottom: var(--space-48)`. Przy `@media (min-width: 1024px)` `grid-template-columns: minmax(0, 5fr) minmax(0, 7fr)`.
- Karty (`.cost-intake`, `.cost-control`, `.cost-metrics`): `border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-bg-card); padding: var(--space-24)`. Etykiety mono jak `.multi-llm-label`.
- Suwak: `.cost-range { inline-size: 100%; block-size: 44px; accent-color: var(--color-fg); }`. Fokus jest globalny.
- `.cost-track[data-active='true']`, `.cost-route[data-model-class='Flagship']`: obramowanie `var(--color-fg)`, `font-weight: 700`, odwrócone kolory jak w `.how-role[data-active='true']`.
- `.cost-kv-fill[data-kv='85'] { inline-size: 85% }` … `'90'` (6 reguł), `background: var(--color-fg)`.
- `@media (prefers-reduced-motion: no-preference)`: `transition` dla `.cost-track`, `.cost-route`, `.cost-kv-fill` (`var(--transition-mid)`). Poza tym blokiem nie ma `transition` dla `.cost-*`.
- `@media (forced-colors: active)`: `.cost-track[data-active='true'], .cost-kv-fill { border: 2px solid CanvasText; }` (lub `forced-color-adjust` wg istniejącego wzorca ~linia 1989/2756).
- `@media (max-width: 639px)`: mniejsze paddingi, a `.multi-llm-grid` dostaje 1 kolumnę (sprawdzić istniejące reguły i nie dublować).
- Bez nowych hexów (test palety w `landing-page-ui.test.tsx` ~l. 905–990) i bez gradientów.

## Blast radius i testy
- `tests/landing-page-ui.test.tsx` (sekcja 4B, ~l. 347–365, 514–518):
  - zachować etykiety 4 kart, eyebrow i tokeny `<code>`,
  - **zastąpić** `expect(multiLlmSection.textContent).not.toMatch(/\d+%/)` asercją, że każde dopasowanie `/\d+%/g` w sekcji należy do dozwolonego zbioru (wartości 85–90, oszczędność 77–81, `10%` z przypisu, pasmo „85–90%”), oraz zachować `not.toContain('60–75%')`,
  - globalne `[style]` = 0, `form` = 0, `h4–h6` = 0, liczba H2 i paleta hex pozostają bez zmian i muszą przejść.
- `tests/multi-llm-cost-control.test.tsx` (nowy):
  1. czyste funkcje: `clampTier` (0, 11, 4.6, NaN), `resolveSpecTrack` na granicach 3/4 i 6/7, `resolveKvCachePct` dla 1–10 (tablica oczekiwana, monotoniczność, zakres 85–90), `resolveInputSavingsPct`, `resolveRoleRoutes` zgodne z tabelą FR-008 (snapshot tabeli jako literał), decision cues (9–10 zawiera Epic split);
  2. render: domyślnie tier 5 / Lite, `aria-valuetext`, `min`/`max`/`step`, label powiązany z inputem;
  3. interakcja: zmiana wartości przez natywny setter (`Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set`) + `dispatchEvent(new Event('input', { bubbles: true }))` w `act` dla tierów 1, 4, 7, 10. Asercje: `data-tier`, aktywna ścieżka, klasy modeli 5 ról, `data-kv` i tekst KV, wiersze raportu, linia Intake „N/10” i treść `<output>`;
  4. a11y: `<output aria-live="polite">` jest jedyny w sekcji, aktywna ścieżka ma `data-active="true"` + „(active)”;
  5. kontrakt CSS (wzorzec parsowania z `tests/how-it-works.test.tsx`: `stripCssComments`, `parseCssRules`): `transition` dla `.cost-` tylko wewnątrz `prefers-reduced-motion: no-preference`, reguły `data-kv` 85–90, brak gradientów w regułach `.cost-`.
- Pozostałe pliki nie importują sekcji, więc innych konsumentów nie trzeba aktualizować.

## Ryzyka
- Asercja `\d+%` była celową ochroną przed niezweryfikowanymi liczbami. Wprowadzamy 85–90% na wyraźne życzenie właściciela produktu i dokumentujemy to w briefie jako typowy zakres z telemetrii SFaaS. Test pilnuje białej listy wartości.
- jsdom nie symuluje klawiatury na `range`. Obsługa klawiatury jest natywna, więc testujemy tylko ścieżkę `input`/`change` i atrybuty, a resztę pokrywa checklista QA w spec.md.
