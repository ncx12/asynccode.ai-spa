# Spec 295: #how — poświata świetlna pod boxami artefaktów

## Cel
Pod boxami artefaktów w sekcji #how (desktop: `.how-panel` w `.how-panel-stack`; mobile/fallback: `.how-window` w `HowStageList`) widać miękką poświatę. Kropki tła (`--hero-dots`) w jej obszarze wyglądają na pojaśniałe.

## Wymagania
- FR-1: Poświata leży pod boxem, nad bazową siatką `.how-backdrop`. Wystaje ok. 32 px poza krawędź i zanika bez twardego obrysu.
- FR-2: Efekt realizowany warstwą kropek (`--hero-dots`) z wyższym kryciem i maską radialną. Bez kolorowego blura.
- FR-3: Statyczna: bez `animation`, `transition`, własnego parallaxu i bez JS. Na desktopie podąża za sticky panelem, bo jest dzieckiem `.how-panel-stack`.
- FR-4: Kolory wyłącznie z istniejących tokenów. Nowa jest tylko wartość krycia `--how-glow-dots-opacity` (ciemny: 0.7, jasny: 0.4).
- FR-5: `pointer-events: none`. Poświata nie zmienia układu, nie tworzy poziomego scrolla (sekcja zachowuje `overflow: clip`) i nie jest przycinana.
- FR-6: Ukryta w `forced-colors: active`. `prefers-reduced-motion` bez zmian.

## Ograniczenia
- Bez zmian w regule `.section-how .how-backdrop` (inset, transform z parallaxem) i w pseudo-elementach fali (FR #293).
- Bez zmian `overflow` i struktury `.how-panel` (`overflow-x: hidden`, przewijanie wewnątrz).
- Nie obniża kontrastu boxów, steppera ani listy etapów (box ma nieprzezroczyste tło, poświata leży pod nim).

## Kryteria akceptacji
1. Pod boxem artefaktu widać poświatę, a kropki wyglądają na pojaśniałe w ciemnym i jasnym motywie.
2. Brak animacji i parallaxu poświaty.
3. `tests/how-it-works.test.tsx` i `tests/how-stepper.test.tsx` przechodzą; nowy test kontraktu CSS poświaty przechodzi.
4. Brak regresji układu sekcji, sticky panelu i przewijania wewnątrz panelu.

## Checklista ręcznego QA (wyłącznie dla człowieka, nie dla Developera)
- [ ] Desktop ≥1024px, motyw ciemny: poświata widoczna pod boxem, sticky panel nie zmienia pozycji.
- [ ] Desktop, motyw jasny: poświata stonowana, tekst boxów czytelny.
- [ ] Mobile <1024px: poświata pod każdym boxem, brak poziomego scrolla.
- [ ] Przewijanie wewnątrz `.how-panel` działa bez zmian.
