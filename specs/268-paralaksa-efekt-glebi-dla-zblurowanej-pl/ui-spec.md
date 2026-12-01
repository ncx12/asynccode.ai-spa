# Kontrakt UI/UX: Paralaksa zblurowanej plamy światła w sekcji 2 (`#shift`)

- **Branch**: `268-paralaksa-efekt-glebi-dla-zblurowanej-pl`
- **Powiązane artefakty**: `spec.md`, `plan.md`, `tasks.md` (ten katalog), `specs/264-hero-section-2-gradientowe-przejscie-w-t/ui-spec.md`
- **Zakres wizualny**: wyłącznie pseudo-element `.section-shift .shift-grid::before` (`src/components/TheShift.tsx`, `src/styles/sections.css`)
- **Charakter zmiany**: dekoracyjny ruch. Bez nowej treści, elementów DOM, kontrolek, tokenów kolorów i zasobów graficznych.

---

## 1. Kierunek wizualny

Prompt wymaga zachowania stylu plamy, więc obowiązuje istniejący język sekcji w wariancie *simple & modern*. Ruch ma być wyczuwalny jako głębia, a nie jako „element goniący kursor”.

| Zasada | Kontrakt |
|---|---|
| Głębia | Plama porusza się, karty i tekst stoją. Karty czytają się jako plan pierwszy, światło jako tło. |
| Kierunek | Plama przesuwa się **w stronę** kursora lub palca, a przy tilcie ku niżej położonej krawędzi. To ten sam znak co w `HeroDotField`. |
| Charakter | Miękkie dojście i powrót, bez przeskoków, sprężynowania i overshootu. |
| Hierarchia | Plama nadal wspiera kartę *Asynchronous Software Factory*. Nie powstaje nowy akcent ani CTA. |

### 1.1 Świadoma subtelność efektu

Maksimum ±4,5 px na plamie z `blur(64px)` (40 px poniżej 640 px), która jednocześnie dryfuje o kilka procent własnego rozmiaru (`shiftGlowDrift`), będzie **ledwie zauważalne**. To wartość zgodna ze zgłoszeniem („domyślnie jak HeroDotField”).

- Audyt wizualny nie odrzuca implementacji za słabą widoczność efektu. Działanie potwierdza się przez wartość obliczoną `translate` (§9).
- Jeśli właściciel produktu uzna efekt za zbyt słaby, zmienia się tylko `PARALLAX_MAX_OFFSET_PX` używaną przez nowy hook. Wartości Hero pozostają bez zmian. Jest to osobna decyzja, poza tym kontraktem.

---

## 2. Anatomia warstw

```
section#shift                  OBSZAR WEJŚCIA (mysz, dotyk, normalizacja pozycji), overflow: hidden
 ├─ ::before                   pas kropek-echo                 NIERUCHOMY
 └─ .container
     ├─ header.shift-header    eyebrow + h2                    NIERUCHOMY
     └─ div.shift-grid         NOŚNIK zmiennych --parallax-x / --parallax-y, NIERUCHOMY
         ├─ ::before           plama                           JEDYNY RUCHOMY ELEMENT TEJ FUNKCJI
         └─ article.shift-card ×2  nieprzezroczyste, z = 1     NIERUCHOME
```

### 2.1 Składanie ruchu

| Warstwa ruchu | Właściwość | Źródło | Zmiana |
|---|---|---|---|
| Dryf „oddychający” | `transform`, `opacity` | `@keyframes shiftGlowDrift` | brak |
| Paralaksa | `translate` | `--parallax-x`, `--parallax-y` | nowa |

```css
@media (prefers-reduced-motion: no-preference) {
  .section-shift .shift-grid::before {
    translate: var(--parallax-x, 0px) var(--parallax-y, 0px);
  }
}
```

- Regułę dodać po istniejącym bloku `prefers-reduced-motion: reduce` plamy, bez edycji istniejących reguł.
- `translate` składa się na zewnątrz animowanego `transform`, więc przesunięcie nie jest skalowane ani obracane przez dryf.
- **Zakaz** `transition` na `translate`: wygładzanie wykonuje JS, a podwójne wygładzanie daje „gumowe” opóźnienie.
- **Zakaz** `transform` dla paralaksy, a także `will-change`, `perspective` i stylów inline innych niż dwie zmienne CSS.

### 2.2 Styl plamy (niezmienny)

Gradienty, tokeny `--shift-glow-*` (Dark i Light), `blur`, `border-radius`, `opacity`, `transform-origin`, animacja oraz `inset` dla wszystkich trzech breakpointów pozostają identyczne. W spoczynku (offset 0) render jest nieodróżnialny od stanu sprzed zmiany.

---

## 3. Parametry ruchu

| Parametr | Wartość | Źródło parytetu |
|---|---|---|
| Maks. przesunięcie | ±4,5 px na oś (`3 × 1.5`) | `HERO_TILT_MAX_DEG × PARALLAX_PX_PER_DEG` |
| Wygładzanie | wykładnicze, τ = 180 ms (ok. 95% drogi po ~540 ms) | `PARALLAX_SMOOTH_MS` |
| Normalizacja | `-1…1` względem prostokąta `#shift`, z clampem | `HeroDotField` |
| Pierwsza klatka po bezczynności | `dt = 1000/60` ms | brak skoku |
| `dt` maksymalne | 100 ms | `HeroDotField` |
| Próg zatrzymania pętli | < 0,05 px na obu osiach | zero pracy w bezczynności |
| Strażnik mysz po dotyku | 800 ms | `TOUCH_MOUSE_GUARD_MS` |
| Zakres tiltu | ±15° od pozycji bazowej = pełne przesunięcie | `plan.md` §2.2 |

---

## 4. Interakcje według wejścia

| Wejście | Warunek | Zachowanie | Zakończenie |
|---|---|---|---|
| Mysz / trackpad | `mousemove` nad `#shift` | Cel = pozycja kursora względem sekcji. Środek = 0, narożnik = (±4,5, ±4,5) px. | `mouseleave`: płynny powrót do 0 |
| Dotyk | `touchstart` / `touchmove`, każda szerokość | Jak kursor, pierwszy palec. Listenery `passive`, przewijanie bez blokad. | `touchend` / `touchcancel`: płynny powrót do 0 |
| Tilt | `(pointer: coarse)` i dostępne `deviceorientation` | Cel względem pierwszego odczytu, z mapowaniem kąta ekranu (0/90/180/270). | Wyjście sekcji z viewportu: reset i nowa kalibracja |

**Priorytety i przejścia**

1. Aktywny dotyk ma pierwszeństwo przed tiltem.
2. Po puszczeniu palca kolejny odczyt czujnika przejmuje cel. Przejście jest wygładzane tym samym τ, bez skoku.
3. Zmiana orientacji ekranu kalibruje punkt bazowy od nowa.
4. Brak `requestPermission()`, banerów, przycisków „włącz efekt” i monitów. Na iOS/iPadOS bez zgody działa tylko dotyk.

---

## 5. Cztery stany

Efekt nie pobiera danych i nie ma akcji asynchronicznych użytkownika, więc stany odnoszą się do cyklu życia ruchu. Nie dodaje się spinnerów, komunikatów ani toastów.

| Stan | Kiedy | Render |
|---|---|---|
| **Loading / Pending** | Przed montażem hooka, poza viewportem, przed pierwszym wejściem lub odczytem czujnika | Plama w pozycji bazowej z dryfem. Brak migotania i skoku przy aktywacji. |
| **Empty** (brak wejścia) | Brak ruchu, kursor poza sekcją, brak żyroskopu | Offset 0, właściwości `--parallax-*` usunięte, 0 klatek rAF hooka. |
| **Error / Unsupported** | Brak `matchMedia` lub `IntersectionObserver`, brak zgody, `beta`/`gamma` = `null`, brak obsługi `translate` | Cicha degradacja do statycznej pozycji (dryf nadal działa). Bez błędów w konsoli i UI. |
| **Populated / Overflow** | Aktywny ruch, w tym skrajne wartości | Offset zawsze w ±4,5 px. Gwałtowne ruchy i przechyły są clampowane i wygładzane. |

---

## 6. Responsywność i integralność układu

| Viewport | Układ (bez zmian) | Wejścia |
|---|---|---|
| `1440×900` | 2 kolumny, `inset: -12% -8% -18% 30%` | mysz |
| `768×1024`, `1024×768` (tablet) | 1 kolumna poniżej 1024 px, 2 od 1024 px | dotyk, tilt; trackpad jak mysz |
| `390×844` | 1 kolumna, `inset: 40% -6% -8% -6%`, blur 40 px | dotyk, tilt |
| `320×568` | jak wyżej | jak wyżej |

- Zero poziomego scrolla w zakresie 320–1920 px. `.section-shift` zachowuje `overflow: hidden`.
- Zero layout shift: wymiary i pozycje nagłówka, siatki i kart są identyczne przed ruchem i w trakcie.
- Plama zachowuje `pointer-events: none`. Linki, zaznaczanie tekstu i przewijanie działają jak wcześniej.
- Przy maksymalnym offsecie nie może pojawić się nowa, twarda krawędź obcięcia plamy przy granicach sekcji.

---

## 7. Dostępność

- `prefers-reduced-motion: reduce` (także włączone w locie): brak listenerów ruchu, usunięte właściwości, brak `translate` i dryfu.
- `forced-colors: active`: plama pozostaje ukryta (istniejąca reguła).
- Pseudo-element nie istnieje dla czytników ekranu. Brak zmian w semantyce, kolejności fokusu i obsłudze klawiatury; efekt nie reaguje na fokus ani scroll.
- Kontrast: karty mają kryjące tła i leżą nad plamą. Przesunięcie o 4,5 px nie zmienia czytelności nagłówka w Light i Dark Mode.

---

## 8. Wydajność (wymagania odczuwalne)

- Jedna pętla rAF na żądanie, najwyżej jedna zaplanowana klatka, bez `setState` i re-renderów Reacta.
- `getBoundingClientRect` tylko w klatce i tylko dla wejścia wskaźnikowego.
- Poza viewportem: brak listenerów ruchu i klatek. Ukryta karta: brak klatek.
- Czujnik emituje zdarzenia stale, więc po osiągnięciu celu (różnica < 0,05 px) nie wolno podtrzymywać pętli. Drobne drgania czujnika mogą ją krótko wznawiać.
- Płynność przy `filter: blur` potwierdza się ręcznie na tablecie. Brak widocznych przycięć dryfu i przewijania.

---

## 9. Checklista `visual_ui_review`

| # | Scenariusz | Oczekiwany wynik |
|---|---|---|
| 1 | `1440×900`, kursor w prawym dolnym narożniku widocznej, mieszczącej się w sekcji strefy | `getComputedStyle(grid, '::before').translate` ma obie wartości dodatnie, każda ≤ 4,5 px; dla dokładnego narożnika `#shift` ≈ `4.5px 4.5px` |
| 2 | Kursor w lewym górnym narożniku `#shift` | wartości ujemne, do ≈ `-4.5px -4.5px` |
| 3 | `mouseleave` | płynny powrót do 0, zmienne usunięte z `.shift-grid` |
| 4 | W trakcie ruchu | `transform` plamy nadal się animuje; karty, nagłówek i pas kropek bez zmian pozycji |
| 5 | `390×844` z emulacją dotyku | plama reaguje, przewijanie płynne, brak poziomego scrolla |
| 6 | DevTools Sensors (`pointer: coarse`) | pierwszy odczyt = 0; zmiana β/γ o 15° = 4,5 px we właściwym kierunku |
| 7 | Reduced motion przełączony w locie | offset znika, plama statyczna |
| 8 | Light i Dark, offset 0 | wygląd identyczny z gałęzią bazową (porównywać przy wyłączonej animacji, np. reduced motion) |
| 9 | Hero | paralaksa kropek i tilt mockupu bez zmian |

Zrzuty ekranu nie wystarczą do oceny ruchu o tej skali: punkty 1–7 weryfikuje się wartościami obliczonymi.

## 10. Ograniczenia akceptowane

- Przewijanie bez ruchu wskaźnika nie przelicza pozycji do następnego zdarzenia.
- Przy telefonie trzymanym niemal pionowo kąty czujnika mogą się przeskoczyć; skutek jest ograniczony clampem (maks. 9 px między skrajami) i wygładzony.
- Urządzenia hybrydowe z `(pointer: fine)` nie używają tiltu.
