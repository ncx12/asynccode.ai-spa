# Kontrakt UI/UX: Hero — paralaksa i subtelne 3D

**Gałąź funkcjonalna**: `251-hero-paralaksa-i-subtelne-3d-dla-siatki`  
**Rola**: UI/UX Designer (`design_ui`)  
**Status**: Kontrakt dla etapu implementacji  
**Powiązane artefakty**: [spec.md](./spec.md), [plan.md](./plan.md), [tasks.md](./tasks.md), `specs/250-hero-animowana-siatka-kropek-nad-gradien/ui-spec.md`

## 1. Zasady bazowe i istniejący system

Widok zachowuje istniejącą kompozycję Hero i system wizualny asyncode.ai: ciemne powierzchnie, chłodny niebieski akcent, białą typografię, subtelne obramowania oraz spacing oparty na tokenach w `src/styles/tokens.css`. Nie dodawać biblioteki animacji, nowych kolorów, widocznych sterowników ani elementów DOM. Nie zmieniać copy, hierarchii, geometrii layoutu ani kontrastu.

Tło Hero składa się z istniejącej statycznej warstwy `::before` (noise, scrim i gradienty) oraz dekoracyjnej `::after` z siatką kropek z FR #250. Zachować `--hero-dots`, kafel 24px, `mix-blend-mode: screen`, opacity `0.6`, maskę górną 96px i istniejący keyframe `heroDotsDrift`. Na desktopowym zapytaniu z `spec.md` warstwa kropek otrzymuje `background-attachment: fixed` oraz wolniejszy, 56-sekundowy dryf. Animacja dryfu pozostaje ledwie zauważalna i nie konkuruje z treścią.

Mockup jest już głównym elementem wizualnym po prawej stronie Hero. Efekt polega wyłącznie na bardzo małym pochyleniu obrazu wewnątrz istniejącej ramki: maksymalnie ±3° na oś. Używać istniejącego cienia, tła i promieni; bez dodatkowych ozdobników. `perspective` należy do ramki, a transform obrazu ma zachować ostrość i nie zmieniać wymiarów layoutu.

## 2. Hierarchia i niezmienna treść

Na desktopie `.hero-grid` pozostaje dwukolumnowy: tekst i akcje po lewej, plansza marki po prawej. Na mniejszych ekranach zachowuje istniejące przejście do jednej kolumny. Jedynym Primary CTA pozostaje `See it on your backlog`; `Explore the pipeline` pozostaje akcją drugorzędną. Nie wprowadzać dodatkowego CTA ani tekstu objaśniającego efekt.

Nie zmieniać struktury DOM, nagłówków, atrybutów dostępności, `alt`, podpisu planszy ani listy architektury. Kropki i tilt są dekoracyjne: nie przechwytują kliknięć, fokusu ani gestów i nie dodają semantyki do drzewa dostępności. Mysz poruszana nad sekcją Hero steruje tylko obrazem mockupu.

## 3. Kontrakt zachowania i cztery stany

| Stan | Oczekiwane zachowanie |
| --- | --- |
| **Loading / pierwsze malowanie** | Bez dodatkowych żądań, skeletonów i przesunięć layoutu. Kropki pochodzą z istniejącego data URI. Obraz zachowuje jawne `width`, `height` oraz eager loading. Początkowe style inline nie są dodawane; tilt jest neutralny. |
| **Empty / wyciszony ruch** | Dla `prefers-reduced-motion: reduce` nie ma ani scroll-paralaksy, ani dryfu, ani tilt. Siatka pozostaje statyczna z opacity `0.4`. Obraz jest neutralny. Nie dodaje się osobnego empty state, bo Hero nie jest widokiem danych. |
| **Error / fallback** | Gdy brakuje `matchMedia` lub `IntersectionObserver`, tilt jest wyłączony bez błędu i bez ostrzeżenia; obraz pozostaje neutralny. Gdy przeglądarka ignoruje `background-attachment: fixed`, akceptowalny jest zwykły dryf kropek. Brak wsparcia efektów nie może ukrywać ani blokować treści. |
| **Populated / overflow** | Na desktopie, wyłącznie przy `(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, widoczna sekcja może aktywować oba efekty. Tilt jest ograniczony do ±3°, aktualizowany najwyżej raz na klatkę i płynnie wraca do zera po opuszczeniu sekcji. Poza viewportem nasłuch jest odpinany i tilt zerowany. Resize lub zmiana preferencji/urządzenia natychmiast dostosowuje tryb. |

CSS `fixed` musi być aktywne tylko w tym samym desktopowym zakresie. Na szerokości poniżej 1024px i dla coarse pointer siatka zachowuje dokładnie bazowy dryf 28s z FR #250, bez `fixed` i bez tiltu. `prefers-reduced-motion` wyłącza wszystkie nowe ruchy. Warstwa dekoracyjna nie może wychodzić poza Hero ani powodować poziomego scrolla.

## 4. Ruch, wydajność i degradacja

- Efekt paralaksy jest CSS-only. Nie dodawać scroll listenera ani logiki JS do siatki.
- Tilt używa lekkiego handlera z `requestAnimationFrame`, bez stanu React i re-renderów na ruch myszy. Nasłuch działa tylko, gdy Hero przecina viewport i warunki desktopowe są spełnione.
- Przejście obrazu używa łagodnego `ease-out`; powrót do neutralnego ułożenia ma być płynny, krótki i bez sprężynowania.
- Ruch ograniczyć do transformacji kompozytowanej; nie animować wymiarów, pozycji layoutu, cienia ani gradientu. Zachować brak nowych zasobów, stabilne wymiary obrazu oraz brak CLS/LCP regresji.
- Jeżeli maska, blend lub `fixed` nie są obsługiwane, treść zachowuje kontrast i pozostaje w pełni czytelna. Efekt wizualny może ulec degradacji bez błędu funkcjonalnego.

## 5. Responsywność i A11y

Weryfikować 1440×900 i 1024px dla desktopowych efektów oraz 390×844, 768px i 375px dla układu mobilnego/tabletowego. Nie zmieniać istniejących breakpointów ani wymiarów obrazka. Mockup i CTA muszą mieścić się w kontenerze; długie treści pozostają zawijane według obecnych reguł.

Preferencja `prefers-reduced-motion` ma pierwszeństwo nad szerokością i typem urządzenia: statyczne kropki o opacity `0.4`, neutralny obraz, bez przejść wywoływanych ruchem. Nie dodawać sterowania klawiaturą dla efektu dekoracyjnego ani nie modyfikować kolejności fokusu. Fokus CTA pozostaje widoczny zgodnie z globalnym `:focus-visible`.

Kropki zachowują niskie krycie i istniejący blend mode; mockup nie może przykrywać tekstu ani CTA. Kontrast istniejących elementów pozostaje bez zmian (co najmniej WCAG AA). Oba efekty muszą być wizualnie subtelne, bez migotania, szarpnięć i odczuwalnego opóźnienia.

## 6. Język wizualny i kryteria odbioru UI

Kierunek pozostaje prosty i nowoczesny, zgodny z dark enterprise i motywem technicznej siatki. Paralaksa ma być zauważalna podczas przewijania, ale wtórna wobec treści; tilt jest ograniczony i powinien sprawiać wrażenie lekkiego ruchu powierzchni, nie obrotu całej kompozycji.

Kontrakt wizualny jest spełniony, gdy:

- desktopowy scroll ujawnia delikatną różnicę ruchu kropek względem treści, a ich dryf jest wolniejszy niż w #250;
- ruch myszy nad Hero daje płynny tilt obrazu do ±3°, a wyjście kursora lub Hero z viewportu przywraca neutralność;
- mobile, tablet, coarse pointer i reduced motion nie uruchamiają nowych efektów wbrew warunkom powyżej;
- treść, CTA, obraz, układ i kontrast pozostają niezmienione, bez poziomego przepełnienia i widocznych przesunięć layoutu.

Wizualny przegląd powinien objąć krawędzie i narożniki mockupu, zachowanie tła przy przewijaniu oraz widoki 1440×900 i 390×844. Rzeczywiste 60 fps, konsola, Lighthouse oraz pomiary LCP/CLS są kontrolami implementacyjnymi, nie dodatkowymi elementami projektu UI.
