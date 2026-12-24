# Plan 633: Zamiana długich pauz (—) na `-`

## Analiza (Code Graph + grep)
- Wystąpienia U+2014: ok. 90 linii w ok. 28 plikach: `src/components/*` (Pricing, RealProof, Comparison, QualityGate, ProductVisuals, HeroProductWindow, FinalCta, AiAssistantShowcase, HowItWorks, Footer, ContactModal, telemetry/TelemetryAnalyst), `src/constants/*` (pricing, legal, howItWorks, vscodeWorkflow), `src/lib/*` (contactForm, telemetryDotSparkles), `src/styles/*` (sections.css L512 `content`, tokens.css, legal.css, differentiators.css), `index.html`, `public/assets/brand/asyncode-loader.svg`, testy w `tests/`.
- Hub files: `src/constants/pricing.ts` (używany przez Pricing), `src/constants/howItWorks.tsx` (importedBy 8) — zmiana wyłącznie tekstowa, bez zmian kontraktów eksportów i typów.
- Blast radius: zmiana nie zmienia sygnatur ani eksportów; konsumenci odczytują te same stałe, więc regresja ogranicza się do asercji testów (uwzględnione w tasks).

## Drabinka decyzyjna
1. Wymagane przez FR-001..FR-005 — tak.
2. Istniejące narzędzie: prosta zamiana znaku (`sed`/edytor) w już istniejących plikach; brak nowych plików, helperów ani abstrakcji.
3. Biblioteka standardowa / platforma — nie dotyczy.
4. Zależności — brak nowych.
5. Nowy kod: brak.

## Kolejność i ryzyko
- Zamiana U+2014 → `-` jednolicie w plikach wymienionych wyżej (spacje wokół znaku zostają bez zmian).
- Testy: asercje ze zmienionymi literałami aktualizowane tym samym przebiegiem; pakiet testów + typecheck jako bramka regresji.
- Pliki < 800 linii; żaden Hub File nie rośnie — nie ma ryzyka God-Object.
- Ryzyko: `—` jako placeholder w tabeli cennika (`PRICING_NOT_INCLUDED`) — zamiana spójna z testami tabeli.

## Weryfikacja
- `grep -r $'—' src tests index.html public` → pusto; pakiet testów zielony; build przechodzi.
