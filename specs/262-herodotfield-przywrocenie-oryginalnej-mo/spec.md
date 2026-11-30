# Spec (delta): HeroDotField — przywrócenie oryginalnej modulacji koloru, przyciemnienie nizin, smooth touch

**Branch**: `262-herodotfield-przywrocenie-oryginalnej-mo` · **Tryb**: Spec-Lite · **Role**: architekt + designer wymuszone na `claude-opus-5-5`

## Problem
1. Commit #260 (`93293a7`) zastąpił oryginalny, jednolity kolor kropek (jeden `fillStyle = --hero-dot-field-color` @ `--hero-dot-field-alpha` dla całej siatki, poza pulsami) interpolacją base→crest w 24 kubełkach wysokości fali (crest jaśniejszy/inny kolor). Efekt nie jest akceptowany — wracamy do oryginalnego algorytmu koloru.
2. W najniższych punktach fali („niziny”) kropki są za jasne — tło wygląda na rozjaśnione. Niziny mają być wyraźnie ciemniejsze niż dziś.
3. Reakcja fali na kursor/dotyk (desktop + mobile) jest „naprężona”: szybki spring, silne przyciąganie/swell, szybki slew fazy. Ma być miękko i subtelnie.

## Zakres
- `src/components/HeroDotField.tsx`, `src/lib/heroDotSimulation.ts`, `src/lib/heroPointerFollower.ts`, `src/styles/tokens.css` + testy. Bez zmian publicznego API komponentu (`HeroDotField({ areaRef })`), bez refaktoru architektury (kubełkowanie `HERO_DOT_ELEVATION_BUCKETS` i `waveElevation` zostają i są reużyte).

## Business Invariants
- INV-1 (oryginalny kolor): każda kropka poza pasmem nizin i poza aktywnym pulsem rysowana jest dokładnie `--hero-dot-field-color` @ `--hero-dot-field-alpha` (jak przed #260). Brak jakiegokolwiek rozjaśniania/zmiany odcienia na grzbietach. Tokeny `--hero-dot-field-crest-*` i interpolacja crest są usunięte.
- INV-2 (niziny ciemniejsze): kropki w paśmie nizin (znormalizowana wysokość `elev < TROUGH_BAND_END = 0.3`) mają płynnie (smoothstep, bez skoków między kubełkami) zmieniany wyłącznie alpha od `--hero-dot-field-trough-alpha` (dno, `elev = 0`) do `--hero-dot-field-alpha` (granica pasma). Kolor RGB bez zmian.
  - Dark theme (białe kropki): trough-alpha **0.08** < base 0.2 → dno ciemniejsze.
  - Light theme (czarne kropki): trough-alpha **0.36** > base 0.26 → dno ciemniejsze (bardziej kryjąca czerń); brak efektu „wyblakłego” tła.
  - Brak/niepoprawny token trough → fallback: dark `alpha * 0.4`, light `min(1, alpha * 1.4)` (rozpoznanie wg luminancji koloru bazowego, jak dziś).
- INV-3 (neutralność przy braku fali): przy `waveAmplitude <= 0`, `prefers-reduced-motion: reduce` lub `ENABLE_WAVE = false` wszystkie kropki mają `elev = 0.5` (neutralne) → 100% kropek w kolorze oryginalnym; żadna kropka nie jest przyciemniona.
- INV-4 (pulsy): pulsy jak przed #260 — `fillStyle = base color`, `globalAlpha = min(1, alpha * (1 + PULSE_ALPHA_BOOST * env))`.
- INV-5 (smooth touch): wolniejszy, krytycznie tłumiony follower i łagodniejsza deformacja (wartości w plan.md). Brak overshootu (`criticallyDampedStep` bez zmian), brak „szarpnięcia” przy `touchstart` i przy puszczeniu palca (zanik engagement ≥ 1 s).
- INV-6 (wydajność): nadal ≤ 24 batchowanych ścieżek + ≤ 8 pulsów na klatkę; zero alokacji w pętli rAF.

## Edge Cases
- Swell pod kursorem zwiększa lokalną amplitudę → `elev` clamp do `[0, 1]`; niziny pod palcem mogą być nieco ciemniejsze (dozwolone, subtelne).
- Zmiana motywu (`data-theme`) w trakcie animacji przelicza paletę (LUT) bez ResizeObserver (jak dziś).
- Resize / `transferDotFieldState` zachowuje `elev` w tej samej (neutralnej-centrowanej) semantyce.
- Multi-touch: tylko pierwszy dotyk (bez zmian).

## QA Scenarios
1. **Snapshot palety (dark)**: inline snapshot 24 par `(fillStyle, globalAlpha)` — kubełki `elev ≥ 0.3` = `#ffffff`/0.2; kubełek 0 = 0.08; pośrednie monotonicznie rosnące.
2. **Snapshot palety (light)**: kubełki ≥ 0.3 = `#000`/0.26; kubełek 0 = 0.36; monotonicznie malejące do 0.26.
3. **Brak crest**: żaden `fillStyle` w klatce nie jest `rgb(...)` interpolowanym kolorem; tokens.css nie zawiera `--hero-dot-field-crest-`.
4. **Neutralność**: `waveAmplitude = 0` → wszystkie `waveElevation === 0.5`, jedna ścieżka w kolorze/alpha bazowym.
5. **Smooth follower (snapshot odpowiedzi skokowej)**: skok celu o 200 px, kroki 1/60 s — snapshot pozycji focus po 50/100/200/400 ms dla mouse i touch; brak overshootu; `engagement` po 220 ms < 0.5·max.
6. **Manual desktop**: ruch myszą po hero — fala „płynie” za kursorem z wyraźnym opóźnieniem, bez napięcia/drgań; po zjechaniu kursora powrót ~1 s.
7. **Manual mobile (iOS Safari / Chrome Android)**: tap + przeciąganie — brak skoku przy dotknięciu, miękkie podążanie, brak blokady scrolla.
8. **Manual oba motywy**: niziny wyraźnie ciemniejsze, grzbiety identyczne jak przed #260 (porównanie z `git show 1664a52`).
