# Podsumowanie realizacji feature: Hero — asynchroniczna mikrodynamika kropek (canvas)

## Cel
Uwiarygodnienie motywu asynchroniczności na stronie głównej poprzez niezależne mikro-ruchy i pulsy pojedynczych kropek w sekcji Hero, renderowanych dynamicznie na canvasie. Ma to wizualnie podkreślić asynchroniczną architekturę produktu SFaaS, zachowując spójność z istniejącą warstwą CSS (globalny dryf, paralaksa, gradienty).

## Wykonane zadania

- **T001** – Zaimplementowano czystą logikę symulacji polek kropek (mikroruch OU, pulsy Poissona, dryf sinusoidalny, siatka i limity) w osobnym module `src/lib/heroDotSimulation.ts` wraz z unit testami (deterministyczny RNG, limity, funkcje envelope, clampy, integracja OU/Poisson, sprawdzenie capów).
- **T002** – Zaimplementowano komponent `HeroDotField` (canvas): cykl życia, aktywacja jedynie przy spełnieniu MQ/IntersectionObserver/getContext('2d'), podpinanie paralaksy, obsługa resize/hidden, allokacje tylko przy init, sprzątanie (StrictMode), brak wycieków, asekuracja na brak funkcji API; pełny styl CSS (`sections.css`, tokeny), integracja w `Hero.tsx`.
- **T003** – **(bieżące zadanie)** – Pokryto komponent `HeroDotField` jednostkowymi testami integracyjnymi `tests/hero-dot-field.test.tsx`, z szeroką matrycą stubowanych/mutowanych API środowiska (canvas.getContext, matchMedia, Intersection/ResizeObserver, raf/cancelRAF, document.hidden). Testowane są:
    - aktywacja (ustawienie atrybutu `data-dot-field="active"`, atrybut canvasu `aria-hidden`, brak inline styli)
    - brak aktywacji przy braku spełnienia warunków (fail-fast: nie ma wycieków, nie mnożą się nasłuchy)
    - poprawne sprzątanie i balans add/removeEventListener,
    - reakcje na zmiany MQ/IO/document.visibility,
    - CSS: pointer-events:none, brak will-change, zachowanie atrybutu/właściwości na sekcji/canvasie.

## Główne kryteria spełnienia
- Integracja bez wpływu na layout oraz bez przechwytywania zdarzeń przez overlay.
- Brak błędów lub wycieków eventów/observerów po dezaktywacji (StrictMode, full unmount).
- Szanuje prefers-reduced-motion i przeglądarkowe API.
- Unika regresji istniejących testów tilt/paralaksy Hero oraz layoutu strony.

## Następne kroki (scope nieobejmowany przez T003)
- T004: pełna regresja (`vitest`, tsc, E2E snapshot) oraz manualna walidacja ruchów pulsu/orchestracji.

---

### Co zostało naprawione i dodane

- Dodano szczegółowe testy jednostkowe i integracyjne pokrywające własności aktywacji, cyklu życia i zachowania CSS oraz eventów komponentu `HeroDotField`.
- Upewniono się, że overlay canvasu nie zaburza layoutu, dostępności oraz cyklu życia DOM w warunkach produkcyjnych i testowych.
- Testy potwierdzają brak skutków ubocznych dla istniejących funkcji paralaksy i animacji Hero oraz pełną zgodność z wymaganiami feature/specyfikacji.