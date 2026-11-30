# Kontrakt UI/UX: Hero — płynna fala przyciągająca się i podążająca za kursorem / palcem

**Branch**: `257-hero-plynna-fala-przyciagajaca-sie-i-pod`
**Etap**: `design_ui` · Źródła: `specs/257-hero-plynna-fala-przyciagajaca-sie-i-pod/spec.md`, `specs/257-hero-plynna-fala-przyciagajaca-sie-i-pod/plan.md`, `specs/257-hero-plynna-fala-przyciagajaca-sie-i-pod/tasks.md`
**Autorstwo designu interakcji**: parametry animacji, choreografia ruchu i decyzje UX wynikają z architektury przygotowanej przez agenta na modelu **Claude Opus 5.5 (`claude-opus-5-5`) w Claude Code CLI** (wymóg zgłoszenia). Niniejszy kontrakt przekłada je na wiążące reguły wizualne i kryteria audytu `visual_ui_review`.
**Zakres wizualny**: wyłącznie warstwa dekoracyjna `<canvas class="hero-dot-field">` w `src/components/HeroDotField.tsx` (sekcja `#hero` w `src/components/Hero.tsx`). **Brak zmian** w typografii, CTA, mockupie 3D, CSS i tokenach (`src/styles/tokens.css`, `src/styles/sections.css`).

---

## 1. Zasady nadrzędne (Design System First)

1. **Zero nowych stylów**: efekt jest realizowany wyłącznie w canvasie, z kolorem/alfą/promieniem/odstępem czytanymi przez istniejący `readCssTokens()` z tokenów:
   | Token | Dark (domyślny) | Light (`[data-theme='light']`) |
   |---|---|---|
   | `--hero-dot-field-color` | `#ffffff` | `#000` |
   | `--hero-dot-field-alpha` | `0.2` | `0.14` |
   | `--hero-dot-field-radius` | `1.25` | `1.25` |
   | `--hero-dot-field-gap` | `var(--hero-dots-size)` = `24px` | jw. |
   Interakcja **nie zmienia** koloru, alfy ani promienia kropek (żadnego „podświetlenia” kursora, żadnego koloru akcentu `--brand-primary`). Efekt wyrażony jest wyłącznie **ruchem i gęstością** — zgodnie z monochromatycznym charakterem „dark enterprise” i zasadą 60-30-10 (kropki pozostają w warstwie 60% tła, akcent 10% zostaje zarezerwowany dla CTA).
2. **Zakaz**: nowych bibliotek animacji/WebGL, inline `style`, zmiany `cursor`, `touch-action`, `pointer-events`, `z-index`, nowych elementów DOM (np. „kursorowego kółka”, glow, ripple).
3. **Styl**: *Simple & Modern* — efekt ma być odczuwalny, ale cichy: „soczewka grawitacyjna” w spokojnym polu kropek, nie fajerwerk. Jeden ruch na raz, bez szumu losowego (mikropulsy i dryf pozostają wyłączone w ścieżce fali, jak na produkcji od FR #255).

## 2. Język ruchu (Motion Language)

### 2.1 Metafora

„**Grawitacyjna soczewka na fali**”: wskaźnik (kursor/palec) jest masą, ku której zbiegają grzbiety fali. Fala nie znika — owija się wokół wskaźnika (poziomice stożkowe z ogniskiem w punkcie wskazania) i zachowuje 15% bazowego przepływu NE→SW (`maxEngagement = 0,85`), dzięki czemu kierunek marki jest zawsze czytelny.

### 2.2 Warstwy ruchu (kolejność percepcyjna)

| # | Warstwa | Co widzi użytkownik | Zasięg | Wartości |
|---|---|---|---|---|
| 1 | Fala bazowa (bez zmian) | Podłużna fala płynąca po siatce NE→SW | całe pole | A = 8 px, λ = 280 px, ω = 1,5 rad/s, θ = 35° |
| 2 | Zbieżność grzbietów | Grzbiety zaginają się i „wpływają” w punkt wskazania | całe pole, najsilniej ~1–2 λ od wskaźnika | `m ≤ 0,85` |
| 3 | Pęcznienie amplitudy | Fala przy wskaźniku jest nieco wyraźniejsza | `R = 140 px` (~6 komórek) | 8 → maks. 10 px (cap `WAVE_MAX_AMPLITUDE_PX`) |
| 4 | Lens pull | Pierścień kropek wokół wskaźnika delikatnie zagęszcza się ku środkowi; środek pozostaje spokojny | maks. przy `d = R`, zanik ~`1/d` | ≤ 6 px (< ¼ gap) |
| 5 | Skręt kierunku | Przy energicznym ruchu przepływ fali skręca w stronę ruchu | całe pole | do ≈ 64°, τ = 600 ms |
| 6 | Paralaksa (bez zmian) | Całe pole przesuwa się lekko przeciwnie/zgodnie z kursorem | globalnie | ±4,5 px, 180 ms |

**Reguła czytelności**: kropki w samym punkcie wskazania mają **zerowe** przyciągnięcie (brak „zapadania się w punkt”), a maksymalne przesunięcie dowolnej kropki ≤ 16 px < gap 24 px → **siatka nigdy się nie przecina, kropki nie zamieniają się miejscami, symetria `baseX/baseY` pozostaje nietknięta**.

### 2.3 Choreografia czasowa

| Zdarzenie | Zachowanie | Czas / krzywa |
|---|---|---|
| Wejście kursora/palca w Hero | Punkt skupienia **teleportuje się** pod wskaźnik (nie „przylatuje” z poprzedniego miejsca); efekt narasta | `m`: wykładniczo, τ = 220 ms (~0,5 s do 90%) |
| Ruch myszy | Focus podąża sprężyną krytycznie tłumioną (bez overshootu, bez skoku prędkości) | smoothTime 90 ms |
| Ruch palca | jw., łagodniej (filtrowanie drżenia palca i rzadszego próbkowania) | smoothTime 120 ms |
| Szybki, energiczny ruch | Kierunek fali skręca w stronę ruchu; geometria przestawia się z ograniczoną prędkością fazy | skręt τ = 600 ms; slew ≤ ω + 6 rad/s (≈ 1 Hz dodatkowej oscylacji maks.) |
| Zatrzymanie wskaźnika (nadal nad Hero) | Kierunek wraca do 35°, owinięcie wokół wskaźnika trwa | τ = 600 ms |
| Wyjście kursora / oderwanie palca | Efekt łagodnie, „premium” wygasa; focus dochodzi do ostatniego celu; fala wraca **co do wartości** do bazowej | `m`: τ = 700 ms; snap przy `m < 0,001` |
| Skok wskaźnika (np. 600 px w klatce) | Brak teleportacji kropek — maks. ≤ 3 px zmiany pozycji kropki na klatkę | ogranicznik slew |

Zakaz: easing typu „bounce/elastic”, overshoot, migotanie, nagłe przeskoki fazy przy wejściu/wyjściu, resize, zmianie DPR, powrocie z tła karty.

## 3. Kompletność stanów (Filar 2 — adaptacja dla warstwy dekoracyjnej)

Warstwa nie ma danych ani akcji asynchronicznych użytkownika, więc 4 stany mapujemy na stany cyklu życia efektu:

| Stan | Definicja | Kontrakt wizualny |
|---|---|---|
| **Loading / Pending** | Przed aktywacją canvasu (SSR/hydracja, brak `matchMedia`/`IntersectionObserver`, kontekst 2D niedostępny) | Widoczny istniejący fallback CSS `.section-hero::after` (`--hero-dots`, animacja CSS). Brak „pustej dziury” i brak mrugnięcia przy przełączeniu: atrybut `data-dot-field="active"` ustawiany dopiero przy aktywacji, pierwsza klatka rysowana w `syncSize()` (`stepDots(field, 0, …)`). |
| **Empty (brak wskaźnika)** | Kursor poza Hero / brak dotyku / urządzenie bez wskaźnika | Fala bazowa FR #255 1:1 (szybka ścieżka `applyWave`, zero dodatkowego kosztu). To jest stan domyślny i musi wyglądać identycznie jak dziś. |
| **Error / Degradacja** | Brak Canvas 2D, wyjątek `getContext`, NaN/Infinity na wejściu, `prefers-reduced-motion: reduce` | Canvas niewidoczny (`display:none` przy RMW) → statyczny fallback siatki. Wejście niepoprawne → sanityzacja (kropki zostają na fali bazowej, nigdy nie znikają ani nie „wybuchają”). Brak komunikatów dla użytkownika (warstwa dekoracyjna) i brak logów w konsoli. |
| **Populated / Overflow** | Aktywna interakcja; duże viewporty (do `MAX_DOTS = 4000`), wskaźnik przy krawędzi lub w rogu, długie sesje | Soczewka przy krawędzi jest po prostu obcięta przez obrys sekcji (bez „odbić”). Przesunięcia kropek ≤ 16 px → brak wyjścia kropek poza canvas w sposób widoczny (canvas = obrys sekcji). Precyzja fazy chroniona `wrapPi` — brak degradacji po wielu minutach. |

## 4. Responsywność (Filar 4)

| Viewport | Wejście | Oczekiwany obraz |
|---|---|---|
| **Desktop `1440x900`** | mysz (`mousemove`/`mouseleave`, passive) | Pełny efekt + paralaksa + tilt mockupu (bez zmian). Soczewka `R = 140 px` ≈ 10% szerokości — wyraźna, ale lokalna. |
| **Mobile `390x844`** | dotyk (`touchstart`/`touchmove` passive, `touchend`/`touchcancel`) | Canvas **aktywny** (nowa MQ `HERO_DOT_FIELD_MEDIA_QUERY = (prefers-reduced-motion: no-preference)`). Soczewka `R = 140 px` ≈ ⅓ szerokości ekranu — efekt czytelny pod palcem, nie zasłonięty kciukiem (pierścień maks. przyciągnięcia leży poza obrysem opuszki). Tilt mockupu nadal tylko desktop. |
| **Tablet** | dotyk lub mysz | Jak wyżej; guard 800 ms ignoruje emulowany `mousemove` po tapnięciu (efekt nie „zawisa”). |

Reguły:
- **Przewijanie jest święte**: żadnego `preventDefault`, żadnej zmiany `touch-action`; przeciągnięcie palcem w pionie przewija stronę normalnie, a efekt podąża za palcem w trakcie scrolla (współrzędne odświeżane leniwie po `scroll`, ≤ 1×/klatkę — focus nie „ucieka” od palca).
- Multi-touch: śledzony wyłącznie pierwszy punkt (`touches[0]`); pinch-zoom nienaruszony.
- Tekst, CTA i mockup Hero nie przesuwają się — ruch dotyczy tylko kropek pod scrimem (`--hero-scrim-*`), więc kontrast i układ treści pozostają bez zmian na obu viewportach.
- Wydajność wizualna: 60 FPS desktop, ≥ 50 FPS średni telefon; DPR ≤ 2; 1 `fill()` na klatkę.

## 5. Dostępność i ergonomia (Filar 5)

- `aria-hidden="true"` i `pointer-events:none` na canvasie — bez zmian; zdarzenia trafiają do `<section>`, więc **wszystkie linki/CTA w Hero pozostają klikalne i fokusowalne** jak dotąd; efekt nie przechwytuje fokusu ani klawiatury.
- `prefers-reduced-motion: reduce`: brak canvasu, brak rAF, brak listenerów wskaźnika i scroll; statyczna siatka. Zmiana preferencji w trakcie → natychmiastowa dezaktywacja.
- Brak migotania > 3 Hz: ograniczenie slew gwarantuje dodatkową oscylację ≤ ~1 Hz (WCAG 2.3.1 bezpiecznie spełnione).
- Kontrast: kropki zachowują alfę 0,2 (dark) / 0,14 (light) — efekt nie podnosi jasności tła pod tekstem nagłówka; kontrast H1/lead/CTA niezmieniony.
- Ruch jest wyłącznie dekoracyjny i nie niesie informacji — brak potrzeby alternatywy tekstowej ani micro-copy (Filar 6: **brak nowych tekstów w UI**).
- Pauza: pętla zatrzymuje się poza viewportem (IO) i w ukrytej karcie (bez zmian) — oszczędność baterii na mobile.

## 6. Hierarchia wizualna (Filar 3)

- Efekt nie może konkurować z Primary CTA Hero: amplituda max 10 px, pull 6 px, kolor bez akcentu. W audycie: przy aktywnym kursorze wzrok nadal ma trafiać najpierw w H1 i Primary CTA.
- Najsilniejsza zmiana gęstości (pierścień `d ≈ R`) ma być zauważalna z odległości ekranu, ale nie tworzyć „dziury” ani „kuli” — brak twardej krawędzi soczewki (profil Lorentzowski, płynny zanik).

## 7. Parametry wiążące (stałe eksportowane, strojenie wyłącznie przez stałe)

| Stała | Wartość | Moduł |
|---|---|---|
| `maxEngagement` | 0,85 | `src/lib/heroPointerFollower.ts` (`POINTER_FOLLOWER_DEFAULTS`) |
| `engageTauMs` / `releaseTauMs` | 220 / 700 | jw. |
| `smoothTimeMouseMs` / `smoothTimeTouchMs` | 90 / 120 | jw. |
| `steerGain` / `steerRefSpeedPxPerSec` / `steerTauMs` | 0,9 / 900 / 600 | jw. |
| `lensRadiusPx` / `pullPx` | 140 / 6 | `src/lib/heroDotSimulation.ts` (`WAVE_INTERACTION_DEFAULTS`) |
| `amplitudeSwell` | 0,25 | jw. |
| `maxPhaseSlewRadPerSec` | 6 | jw. |
| `softeningPx` | 12 | jw. |
| Paralaksa | 180 ms, ±4,5 px | `src/components/HeroDotField.tsx` (bez zmian) |

Zmiana dowolnej wartości poza tą tabelą wymaga ponownej akceptacji designu.

## 8. Checklista audytu `visual_ui_review`

Renderuj: Desktop `1440x900` i Mobile `390x844`, motyw dark i light.

1. Bez wskaźnika obraz jest identyczny z FR #255 (fala 35° NE→SW, symetryczna siatka, wycentrowana).
2. Kursor/palec nad Hero: widoczne zagięcie grzbietów ku wskaźnikowi oraz subtelne zagęszczenie pierścienia ~140 px; środek spokojny; brak koloru/glow.
3. Szybki „zamaszysty” ruch: brak szarpania, brak przeskoków kropek; kierunek przepływu skręca w stronę ruchu i wraca po ~0,6 s.
4. Wolny ruch: efekt „przyklejony” do wskaźnika bez odczuwalnego opóźnienia.
5. Wyjście/oderwanie palca: łagodny powrót (~0,7 s), bez skoku na końcu.
6. Mobile: scroll pionowy działa w pełni, efekt podąża za palcem w trakcie przewijania; canvas aktywny (`data-dot-field="active"`), fallback `::after` ukryty.
7. Krawędzie i rogi: soczewka obcięta czysto, brak artefaktów.
8. Light/dark: przełączenie motywu w trakcie interakcji zmienia tylko kolor/alfę kropek, ruch trwa nieprzerwanie.
9. RMW: brak canvasu, statyczna siatka, zero ruchu.
10. Treść Hero (H1, lead, CTA, mockup) — bez przesunięć, kontrast i klikalność bez zmian; brak nowych elementów DOM i inline `style`.
