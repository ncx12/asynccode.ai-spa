# Specyfikacja: Hero — asynchroniczna mikrodynamika kropek (canvas)

**Branch**: `252-hero-asynchroniczna-mikrodynamika-kropek`
**Zakres**: frontend (React + Vite), sekcja `#hero`. Kontynuacja FR #251 (`src/hooks/useHeroTilt.ts`, `tests/hero-parallax-tilt.test.tsx`).

## 1. Cel

Uwiarygodnić motyw asynchroniczności: niezależne mikro-animacje pojedynczych kropek (mikroruch + losowe pulsy) nad istniejącym globalnym dryfem CSS i paralaksą/tilt.

## 2. Stan obecny (z kodu)

- `src/components/Hero.tsx`: `Hero()` z `sectionRef` (`<section id="hero" class="section-hero has-gradient section-fade">`), `boardImgRef`, `useHeroTilt(sectionRef, boardImgRef)`.
- `src/hooks/useHeroTilt.ts`: eksportuje `HERO_TILT_MEDIA_QUERY` (desktop + hover + fine pointer + `prefers-reduced-motion: no-preference`) i `HERO_TILT_MAX_DEG = 3`; nasłuchuje `mousemove`/`mouseleave` na sekcji tylko gdy MQ pasuje i sekcja jest w viewport (IntersectionObserver).
- `src/styles/sections.css`: `::before` (gradienty), `::after` (kropki CSS, `z-index:-1`, `mix-blend-mode:screen`, maska 96 px, `heroDotsDrift`); sekcja ma `isolation:isolate; overflow:hidden`; reguła RMW wyłącza animację (opacity .4); reguła desktopowa (`HERO_TILT_MEDIA_QUERY`) dodaje `background-attachment: fixed` i wolniejszy dryf.
- `src/styles/tokens.css`: `--hero-dots`, `--hero-dots-size: 24px`, `--hero-dots-speed: 28s`, `--hero-dots-speed-parallax: 56s`.
- `tests/hero-parallax-tilt.test.tsx` twardo asertuje: brak atrybutów `style` w DOM, dokładne liczby wywołań rAF/cancelAnimationFrame, liczbę instancji IntersectionObserver oraz że `will-change`/`perspective`/`background-attachment` występują wyłącznie w `HERO_TILT_MEDIA_QUERY`. Nowa funkcja nie może tego złamać.

## 3. User Story

**US1 (P1)** — Jako odwiedzający na desktopie widzę, że pojedyncze kropki tła Hero poruszają się i pulsują niezależnie na tle powolnego dryfu, co wzmacnia przekaz „asynchronicznej fabryki”, bez chaosu i bez wpływu na czytelność.

## 4. Wymagania funkcjonalne

- **FR-1 Komponent**: `src/components/HeroDotField.tsx`, prop `areaRef: RefObject<HTMLElement>` (sekcja Hero). Renderuje `<canvas className="hero-dot-field" aria-hidden="true">` jako pierwsze dziecko `<section id="hero">`; `position:absolute; inset:0; pointer-events:none`; bez inline `style`.
- **FR-2 Siatka**: okręgi w regularnej siatce (rozstaw z `--hero-dot-field-gap`, domyślnie 24 px, min 12 px), jitter startowy ±25% rozstawu, margines 1 komórki poza obszarem, twardy limit 4000 kropek (większy rozstaw przy przekroczeniu).
- **FR-3 Globalny dryf**: wektor sinusoidalny `x=A·sin(2πt/Tx)`, `y=A·sin(2πt/Ty+φ)`, A=8 px, `Tx` z `--hero-dots-speed-parallax` (clamp 28–56 s), `Ty=clamp(0.8·Tx, 28, 56 s)`.
- **FR-4 Mikroruch**: proces Ornsteina–Uhlenbecka 2D per kropka, τ∈[1.5 s, 4 s] losowe per kropka, odchylenie stacjonarne ≈2 px, losowa faza startowa, **clamp |ox|,|oy| ≤ 6 px**, Euler–Maruyama, `dt ≤ 100 ms`.
- **FR-5 Impulsy Poissona**: globalna intensywność λ=1.2 zdarzeń/s (zakres 0.5–2) wybiera losową kropkę; czas 180–300 ms, ease-in-out `e=0.5−0.5·cos(2πp)`; alfa ×(1+0.4e), promień +0.5·e px; maks. 8 aktywnych impulsów (stała pula), nadmiar pomijany.
- **FR-6 Paralaksa kursora**: ten sam obszar nasłuchu (sekcja) i ten sam warunek `HERO_TILT_MEDIA_QUERY`; pozycja znormalizowana `n∈[-1,1]` → przesunięcie `n·HERO_TILT_MAX_DEG·1.5 px` (max ±4.5 px), wygładzanie wykładnicze (~180 ms), `mouseleave` → 0. Nie zapisuje `--hero-tilt-*` i nie dotyka mockupu 3D.
- **FR-7 Wydajność**: rAF z capem 60 FPS; bufor = rozmiar CSS × `min(devicePixelRatio, 2)`, resize przez `ResizeObserver` (jeśli dostępny); dane kropek w `Float32Array` alokowanych przy inicjalizacji, **zero alokacji w pętli**; batch draw (jeden `beginPath`/`arc`/`fill` dla bazy, ≤8 osobnych dla impulsów); pauza (cancel rAF) poza viewportem (IntersectionObserver) i gdy `document.hidden` (Page Visibility), wznowienie po powrocie.
- **FR-8 Aktywacja**: tylko gdy `matchMedia(HERO_TILT_MEDIA_QUERY).matches`, dostępny `IntersectionObserver` i `canvas.getContext('2d') !== null`. Zmiana MQ w trakcie (np. włączenie reduced-motion) dezaktywuje pole: cancel rAF, czyszczenie canvasu, odłączenie nasłuchów. W RMW brak mikro-animacji, zostaje statyczna warstwa CSS.
- **FR-9 Fallback CSS**: gdy canvas nieaktywny — bez zmian (widoczne `::after` + `heroDotsDrift`). Gdy aktywny: komponent ustawia na sekcji atrybut `data-dot-field="active"` (nie `style`), a CSS `.section-hero[data-dot-field='active']::after { opacity:0; animation:none }` ukrywa warstwę CSS (brak podwójnej siatki). Atrybut usuwany przy dezaktywacji/unmount.
- **FR-10 Konfiguracja CSS custom properties** (odczyt `getComputedStyle(canvas)` przy init i resize; niepoprawne → domyślne z clampem): `--hero-dot-field-color` (#ffffff), `--hero-dot-field-alpha` (0.2), `--hero-dot-field-radius` (1.25), `--hero-dot-field-gap` (var(--hero-dots-size)). Brak zmian API innych komponentów.
- **FR-11 Sprzątanie**: unmount → cancel rAF, disconnect IO/RO, usunięcie wszystkich nasłuchów (`mousemove`, `mouseleave`, `visibilitychange`, MQ `change`), usunięcie `data-dot-field`. Poprawne w `StrictMode`.

## 5. Wymagania niefunkcjonalne

- **NFR-1** Brak wpływu na layout/CLS i klikalność (`pointer-events:none`, `overflow:hidden` sekcji).
- **NFR-2** Stacking: `z-index:-1` w `isolation:isolate`; canvas nad `::before` (gradient), pod treścią; ta sama maska górna 96 px co `::after`. Canvas w DOM po `::before` i przed `::after` w kolejności malowania nie ma znaczenia, gdyż `::after` jest ukryty w trybie aktywnym.
- **NFR-3** `aria-hidden`, niefokusowalny.
- **NFR-4** `will-change`, `perspective`, `background-attachment` tylko w `HERO_TILT_MEDIA_QUERY`; brak inline `style` w DOM.
- **NFR-5** Świadoma zmiana: przy aktywnym canvasie paralaksa scrollowa `background-attachment: fixed` warstwy `::after` nie jest widoczna (zastępuje ją paralaksa kursora, FR-6).

## 6. Kryteria akceptacji

1. Desktop: `data-dot-field="active"`, działa rAF, widoczne nieregularne mikro-ruchy i pulsy, brak chaosu (≤6 px).
2. RMW/mobile: brak animacji canvasu i brak rAF z komponentu; widoczna warstwa CSS jak dotąd.
3. Hero poza viewportem lub karta w tle: brak oczekującego rAF komponentu; powrót wznawia animację.
4. Overlay nie przechwytuje zdarzeń; brak zmian layoutu.
5. Unmount/StrictMode: brak wycieków nasłuchów/observerów/rAF.
6. Brak `getContext('2d')` (np. jsdom), `IntersectionObserver` lub `matchMedia`: komponent nic nie robi, nie rzuca błędów.
7. Istniejące `tests/hero-parallax-tilt.test.tsx` i `tests/landing-page-ui.test.tsx` przechodzą bez osłabiania asercji.
8. Struktura i copy `Hero.tsx` bez zmian poza dodaniem `<HeroDotField areaRef={sectionRef} />`.

## 7. Poza zakresem

Zmiany tilt/mockupu 3D, gradientów, copy, nowe zależności npm, WebGL/OffscreenCanvas, inne sekcje.

## 8. Ryzyka

- Kolizja z asercjami liczby IO/rAF w istniejących testach (jsdom nie ma `getContext('2d')` → `null`): komponent wychodzi wcześnie, zanim utworzy IO/rAF/nasłuch. Nowe testy podstawiają stub kontekstu 2D.
- Wydajność: limit kropek, cap DPR=2, batch draw, pauzy.
