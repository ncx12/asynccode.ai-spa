# Plan ujednolicenia tła kropek hero

## Wzorzec i kontrakt

- Źródło: [publiczny pakiet ekranu logowania](https://panel.asyncode.ai/_next/static/chunks/4312-f39969f0885feacf.js), moduł 36319, eksport K. SHA-256 pakietu: `f3815cd5631f1d2f15977f7adcf9d899a3465613af15252aaae1f172f1e290e1`. Przenieść wyłącznie samodzielny efekt canvas.
- Wzorzec korzysta z ostatniego `pointermove` przed rAF i wygładzania wykładniczego `1 - exp(-8 * dt)`, z limitem kroku 50 ms. Promień 150 px, maksymalna siła 10 px, gładki spadek do zera na granicy. Kod używa pasywnych `pointermove` i `pointerleave` na oknie, bez filtra typu urządzenia, osobnych zdarzeń Touch Events ani timera debounce. Ukrycie dokumentu dezaktywuje wejście i zatrzymuje klatki.
- Przed: `Hero` montuje `HeroDotField` z `enableParallax={false}` i `mouseInteractionMode="bulge"`, a CSS dostarcza osobną animację awaryjną. Po: `Hero` montuje dedykowany canvas logowania. Dostosowanie osadzenia obejmuje wymiary sekcji, przeliczenie `clientX/Y` względem bieżącego położenia canvas oraz przycięcie do hero. Przeliczać ostatni surowy punkt względem aktualnej geometrii także po przesunięciu sekcji podczas przewijania.

## Pliki i odpowiedzialności

- `src/lib/loginDotSimulation.ts` — przenieść inicjalizację, resize ze stanem, krok i obliczanie parametrów punktu. Zachować parametry źródła, m.in. siatkę 28 px z limitem 2200 punktów, falę 8 px / 280 px / 35°, trzy impulsy z cyklem 7,5 s i dokładne formuły koloru oraz krycia po stronie renderera.
- `src/components/LoginDotField.tsx` — dekoracyjny `canvas.hero-dot-field`, Canvas 2D z DPR do 2, `useEffect`, `requestAnimationFrame`, obserwacja rozmiaru sekcji oraz zachowanie źródłowe przy zmianie widoczności i ograniczeniu ruchu. Zachować statyczny rysunek źródła przy ograniczonym ruchu. Odłączyć wszystkie zasoby przy odmontowaniu. Gdy Canvas 2D jest niedostępny, pozostaje bazowy gradient.
- `src/components/Hero.tsx` — podmienić montowany komponent. Paralaksa dotyczy zakresu tła. `useHeroTilt` steruje oddzielną kartą produktu i pozostaje podpięty.
- `src/styles/sections.css` — usunąć sekcyjne reguły `heroDotsDrift`, pseudo-element drugiej siatki przy przejściu i stare selektory `data-dot-field`. Zachować statyczny gradient przejścia i warstwę poniżej treści. Zdjąć maskę samego canvas i jego ukrywanie przy ograniczonym ruchu.
- Szczebel reużycia: wykorzystać osadzenie i klasę canvas z `Hero` oraz natywne API przeglądarki. `HeroDotField` (883 linie) i `heroDotSimulation` (963 linie) mają inne równania i kontrakty używane przez istniejące testy. Dedykowany moduł i komponent pozwalają przenieść wzorzec bez rozbudowy tych plików, przepisywania ich konsumentów i dodawania zależności. W `sections.css` (3959 linii) wykonać wyłącznie lokalne usunięcia i korekty.
- Testy: `tests/login-dot-field.test.tsx` sprawdza port przez publiczny render `Hero` i porównuje próbki klatek z przypiętego wzorca w trybie offline. W `tests/hero-dot-field.test.tsx` zastąpić wyłącznie asercje integracji i CSS opisujące stare tło. W `tests/hero-parallax-tilt.test.tsx` oraz `tests/landing-page-ui.test.tsx` dostosować asercje tła i przejścia, zachowując regresję karty produktu, CTA i układu.
