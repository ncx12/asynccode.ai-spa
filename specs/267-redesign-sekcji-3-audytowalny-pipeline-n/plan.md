# Plan — 267 Redesign sekcji 3 („audit rail on a blueprint grid”)

## 1. Kontekst z Code Graphu
- `src/components/USP.tsx` (używany przez 1: `src/App.tsx`) — dziś tablica `USP_ITEMS` (8 pozycji) + render siatki kafli. Eksporty `UspItem`, `UspIcon`, `UspIconProps` nie mają konsumentów (zweryfikowane `grep`) → można je usunąć.
- `src/components/icons/StrokeIcon.tsx` (używany przez 3: USP, Pricing, UseCases) — **reużywamy bez zmian** (prop `size` już istnieje). Brak nowego komponentu ikon.
- `src/constants/navigation.ts` — wzorzec dla stałych danych (`NAV_LINKS`, interfejsy `readonly`). Nowe dane sekcji idą obok, w `src/constants/`.
- `src/styles/tokens.css` — jedyne miejsce na kolory/hexy (test palety); `sections.css` tylko `var(--...)`.
- `src/styles/sections.css` — blok „Section 3: Capabilities / USP” (ok. l. 675–733) + reguły `.usp-grid` w 3 media queries: `@media (max-width: 1199px)` (ok. l. 1481), `@media (max-width: 1023px)` (ok. l. 1556), `@media (max-width: 639px)` (ok. l. 1691).
- `src/App.tsx` — `<USP />` i animacja `.section-fade`/`.will-animate`/`.is-visible` (reużywana do pauzowania impulsu). **Bez zmian** (import `USP` zostaje).
- `tests/landing-page-ui.test.tsx` — kontrakty: sekcja 3 (l. ~296–312: 8×`.usp-card`, 8×`.usp-icon-box svg` 24×24), tokeny `<code>` w sekcji 3 (l. ~481–495), zero `[style]` (l. 106), palety hex (l. ~894–948), blok light tokenów (`:root[data-theme='light'] { ... }` dopasowywany non-greedy do pierwszego `}` — nowe tokeny nie mogą zawierać `}`).

## 2. Architektura docelowa (SRP, modularność)
```
src/constants/auditPipeline.tsx        ← DANE (copy, ikony jako ścieżki SVG, artefakty)
src/components/audit-pipeline/
  AuditRail.tsx                        ← <ol> + modyfikator liczby kroków (layout)
  AuditStep.tsx                        ← jeden checkpoint: numer, węzeł z ikoną, h3, p, chipy
  AuditArtifactChip.tsx                ← chip artefaktu (code | text)
src/components/USP.tsx                 ← kontener sekcji: header + <AuditRail steps={AUDIT_PIPELINE_STEPS} />
```
Edycja treści w przyszłości = edycja wyłącznie `src/constants/auditPipeline.tsx`.

### 2.1 Typy (`src/constants/auditPipeline.tsx`)
```ts
export type AuditArtifactKind = 'code' | 'text';
export interface AuditArtifact { readonly label: string; readonly kind: AuditArtifactKind; }
export interface AuditPipelineStep {
  readonly id: string;              // stabilny klucz React, kebab-case
  readonly title: string;           // ≤ 7 słów
  readonly description: string;     // ≤ 26 słów, plain text
  readonly artifacts: readonly AuditArtifact[];
  readonly icon: ReactNode;         // dzieci <StrokeIcon> (path/circle/rect), viewBox 24
}
export const AUDIT_PIPELINE_MIN_STEPS = 3;
export const AUDIT_PIPELINE_MAX_STEPS = 5;
export const AUDIT_PIPELINE_STEPS: readonly AuditPipelineStep[] = [ /* 4 wpisy z spec.md §4 */ ];
```
Copy i artefakty 1:1 ze `spec.md` §4 (checkpoint 1: trzy artefakty `code` `spec.md`, `plan.md`, `tasks.md`; 2: `APPROVED` code; 3: `*.asyncode.dev` code; 4: `per-step cost log` text).
Ikony (stroke, 24×24 viewBox):
1. dokument: `<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/>`, `<path d="M14 3v5h5"/>`, `<path d="M9 13h6"/>`, `<path d="M9 17h4"/>`
2. tarcza ✓ — reużyj ścieżek z obecnego `cross-model-review`.
3. okno + oko: `<rect x={3} y={4} width={18} height={14} rx={2}/>`, `<path d="M3 8h18"/>`, `<path d="M7.5 13s1.8-2.5 4.5-2.5 4.5 2.5 4.5 2.5-1.8 2.5-4.5 2.5-4.5-2.5-4.5-2.5z"/>`, `<circle cx={12} cy={13} r={1}/>`, `<path d="M8 21h8"/>`
4. log: `<circle cx={5} cy={6} r={1}/>`, `<circle cx={5} cy={12} r={1}/>`, `<circle cx={5} cy={18} r={1}/>`, `<path d="M9 6h11"/>`, `<path d="M9 12h11"/>`, `<path d="M9 18h7"/>`

### 2.2 Komponenty
- `AuditArtifactChip({ artifact })` → `<li className="audit-artifact">` z `<code>{label}</code>` dla `kind==='code'`, inaczej `<span>{label}</span>`.
- `AuditStep({ step, index })` →
  ```html
  <li class="audit-step">
    <div class="audit-node"><svg …32×32 aria-hidden/></div>   <!-- StrokeIcon size={32} -->
    <div class="audit-step-body">
      <span class="audit-step-num" aria-hidden="true">01</span>  <!-- String(index+1).padStart(2,'0') -->
      <h3 class="audit-step-title">…</h3>
      <p class="audit-step-desc">…</p>
      <ul class="audit-artifacts" aria-label="Artifacts">…chips</ul>
    </div>
  </li>
  ```
- `AuditRail({ steps })` → `<ol className={classes}>` gdzie `classes = 'audit-rail' + (3≤n≤5 ? ' audit-rail--steps-'+n : '')`. Eksportuje helper `getAuditRailClassName(count: number): string` (czysta funkcja, testowalna).
- `USP()` → zachowuje `section#capabilities`, `aria-labelledby="capabilities-heading"`, `section-pad section-fade`; klasa sekcji `section-usp` → `section-audit`; header (eyebrow + h2 bez zmian, nowy lead ze spec §4) + `<AuditRail steps={AUDIT_PIPELINE_STEPS} />`. Usuwa `USP_ITEMS`, `UspItem`, re-eksport `UspIcon`.

### 2.3 Style
`src/styles/tokens.css`: 8 tokenów `--audit-*` w `:root` (dark) i `:root[data-theme='light']` — wartości ze spec §5.3 (hexy tylko `#09090b`, `#ffffff`, `#2f5bff` — wszystkie w palecie).

`src/styles/sections.css` — zastąpić cały blok Section 3 nowym blokiem „Section 3: Auditable pipeline (#capabilities)”:
- `.section-audit { position: relative; isolation: isolate; overflow: hidden; background-color: var(--color-bg); border-top/bottom: 1px solid var(--color-border); }`
- `.section-audit::before` — siatka: `background-image: linear-gradient(var(--audit-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--audit-grid-line) 1px, transparent 1px); background-size: var(--space-32) var(--space-32); mask-image/-webkit-mask-image: radial-gradient(ellipse at center, #000000 40%, transparent 80%)` → **uwaga**: krótkie `#000` nie jest w palecie monochromatycznej sections.css — użyć `#000000` (konwencja z masek Hero, l. ~471); `inset: 0; z-index: -1; pointer-events: none; content: ''`.
- `.section-audit::after` — poświata: `radial-gradient(ellipse 60% 40% at 50% 60%, var(--audit-glow), transparent 70%)`, `z-index: -1`.
- `.audit-rail` (grid, list-style none, `--audit-step-count: 4`), `.audit-rail--steps-3|4|5 { --audit-step-count: N; }`; desktop `grid-template-columns: repeat(var(--audit-step-count), minmax(0, 1fr))`.
- `.audit-step { position: relative; min-width: 0; }`, `.audit-node` (64 px koło, `--audit-node-bg`, `box-shadow: 0 0 0 1px var(--audit-node-ring), 0 0 0 6px var(--audit-node-halo)`, kolor `--audit-node-icon`, `position: relative; z-index: 1`).
- Łącznik `.audit-step:not(:last-child)::after` wg geometrii spec §5.2 (tło `--audit-rail`, `height: 2px`); impuls jako `background-image: linear-gradient(90deg, transparent, var(--audit-pulse), transparent)` na `.audit-step:not(:last-child)::before` z `@keyframes auditPulse` (tylko `transform: translateX(...)`/`opacity`, `overflow` ograniczony przez `clip-path: inset(0)` na pseudo-elemencie łącznika lub osobny wrapper — wybór Developera, warunek: brak zmian layoutu).
- Typografia: `.audit-step-num` (`--font-mono`, `--text-eyebrow`, `--color-fg-subtle`, letter-spacing 0.12em), `.audit-step-title` (`--text-h3`, 600, `--color-fg`, `overflow-wrap: anywhere`), `.audit-step-desc` (`--text-small`, `--lh-body`, `--color-fg-muted`), `.audit-artifacts` (flex wrap, gap `--space-8`), `.audit-artifact` (pill, `1px dashed var(--audit-rail)`, `--font-mono`, `--text-xs`, padding `--space-4 --space-12`, `overflow-wrap: anywhere`).
- Hover: `@media (hover: hover) { .audit-step:hover .audit-node, .audit-step:focus-within .audit-node { box-shadow: 0 0 0 1px var(--brand-accent), 0 0 0 8px var(--audit-node-halo); } }` z `transition: box-shadow var(--transition-mid)`.
- Animacja: `@media (prefers-reduced-motion: no-preference) { … animation: auditPulse 6s linear infinite; nth-child delays 0s/1.5s/3s/4.5s }`; `.section-fade.will-animate:not(.is-visible) .audit-step::before { animation-play-state: paused; }`; w istniejącym bloku `@media (prefers-reduced-motion: reduce)` dodać `.audit-step::before { animation: none; display: none; }`.
- Media queries: z `@media (max-width: 1199px)` usunąć całą regułę `.usp-grid { … }`; z list selektorów w `@media (max-width: 1023px)` i `@media (max-width: 639px)` usunąć tylko `.usp-grid,` (pozostałe selektory bez zmian). W przedziale 1024–1199 px rail pozostaje w `--audit-step-count` kolumnach (min. ~210 px na kolumnę — wystarczające). Nowe reguły mobilne w jednym `@media (max-width: 1023px)` w bloku sekcji: `grid-template-columns: minmax(0, 1fr)`, krok jako grid 48 px + treść, węzeł 48 px, `.audit-node svg { width: 24px; height: 24px; }`, łącznik pionowy, `.audit-step-num` przed tytułem.
- Wariant bez modyfikatora (fallback): `.audit-rail:not([class*='audit-rail--steps-']) > .audit-step:nth-child(4n)::after { display: none; }`.

## 3. Blast radius
| Plik | Konsumenci | Ryzyko | Działanie |
|------|-----------|--------|-----------|
| `src/components/USP.tsx` | `App.tsx` (default import) | niskie | default export zachowany; usunięte nieużywane eksporty |
| `src/components/icons/StrokeIcon.tsx` | 3 | brak | bez zmian, tylko nowy konsument |
| `src/styles/tokens.css` | globalnie | niskie | tylko nowe tokeny `--audit-*`; test palety + test light-bloku |
| `src/styles/sections.css` | globalnie | średnie | usunięcie `.usp-*` z media queries współdzielonych z `.how-grid`, `.multi-llm-grid`, `.showcase-callouts` — **nie naruszyć** pozostałych selektorów |
| `tests/landing-page-ui.test.tsx` | — | — | aktualizacja asercji sekcji 3 i tokenów `<code>` |

Regresja: pełny `npx vitest run` (wszystkie 6 plików testów), `npx tsc --noEmit`, `npm run build`.

## 4. Testy
- `tests/audit-pipeline.test.tsx` (nowy): dane (3–5 kroków, unikalne `id`, limity słów tytuł ≤ 7 / opis ≤ 26, ≥ 1 artefakt), `getAuditRailClassName` (3/4/5 → modyfikator, 2/6 → bez), render `AuditRail` z 3 i 4 krokami (liczba `li.audit-step`, numery `01..`, `h3`, `code` vs `span` w chipach, SVG 32×32 `aria-hidden`, zero `[style]`).
- `tests/landing-page-ui.test.tsx` (aktualizacja): sekcja 3 → 4×`.audit-step`, 4×`.audit-node svg` 32×32, brak `.usp-card`; nowy lead; tokeny `<code>` sekcji 3 = `['spec.md','plan.md','tasks.md','APPROVED','*.asyncode.dev']`; kontrakt CSS: brak `.usp-` w `sections.css`, obecność `@keyframes auditPulse`, reguła reduced-motion dla `.audit-step`, tokeny `--audit-*` w obu blokach `tokens.css`.

## 5. Weryfikacja manualna
QA 1–5 ze `spec.md` §8 w `npm run dev` (1440 / 900 / 375 / 320 px, oba motywy przez ThemeToggle, emulacja `prefers-reduced-motion`).
