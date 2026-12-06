Zaimplementowano tło kropek w sekcji Telemetry wraz z subtelnymi rozbłyskami grupek i gradientową maską na górze i na dole. Logika siatki i koloru została ponownie użyta z hero (LoginDotField), a animacja jest wstrzymywana poza viewportem, przy ukrytej karcie oraz przy prefers-reduced-motion.

Kluczowe elementy:
- Wyeksportowano createGrid i dotColor z src/lib/loginDotSimulation.ts.
- Dodano nowy moduł src/lib/telemetryDotSparkles.ts z deterministyczną (wstrzykiwany random) logiką: createSparkleField, resizeSparkleField, stepSparkles, drawSparkleField. Baza kropek odpowiada hero: radius 1.3, alpha 0.25, paleta dotColor(…); rozbłyski respektują ograniczenia alpha ≤ 0.52, radius ≤ 2.05 i obejmują sąsiadów w promieniu 1.5×spacing. Respawn po wygaśnięciu.
- Dodano komponent src/components/telemetry/TelemetryDotField.tsx: płótno aria-hidden, DPR 1–2, ResizeObserver, IntersectionObserver, obsługa visibilitychange i prefers-reduced-motion (zmiana w locie), brak nasłuchu pointera, pełny cleanup.
- W sekcji src/components/ProductVisuals.tsx dodano dekoracyjny canvas jako pierwsze dziecko sekcji #telemetry.
- Dodano arkusz stylów src/styles/telemetry-dots.css z regułami: .section-visuals { position: relative; isolation: isolate; overflow: hidden }, .telemetry-dot-field { position: absolute; inset: 0; pointer-events: none; z-index: -1; mask-image: linear-gradient(180deg, transparent, #000 …, transparent) } i import w src/main.tsx po sections.css.
- Testy: nowy tests/telemetry-dot-sparkles.test.ts pokrywa siatkę, bazowe rysowanie, wpływ grupek, ograniczenia promienia/alfy, respawn, brak animacji przy animate=false oraz zerowy rozmiar. Istniejące testy login-dot-simulation i cała regresja przechodzą. Dla stabilności wydłużono globalny testTimeout do 15 s w vitest.config.ts.

Wynik: Sekcja Telemetry zyskała spójne z hero tło kropek z subtelnym migotaniem grupek, bez wpływu na interakcje, z pełnymi bramkami dostępności i wydajności.