# UI Spec #322: Pricing — ambientowy odblask w tle sekcji, wygaszany po najechaniu na plan

Kontrakt wizualny i interakcyjny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Rozszerza
`specs/313-pricing-4-plany-z-cenami-przelacznik-byo/ui-spec.md` (odblask kart) i go nie zmienia.
Gdy ten dokument doprecyzowuje `plan.md`, obowiązuje ten dokument. Wszystkie takie miejsca są
wypisane w §11.

## 1. Kierunek

- **Jedno źródło światła, które się przenosi.** Gdy nic nie jest najechane, sekcja ma miękką, rozmytą
  plamę akcentu za siatką planów. Gdy kursor wjeżdża na plan, plama gaśnie, a światło „ląduje” na
  karcie (istniejący `.pricing-card::before` za kursorem). W żadnym momencie użytkownik nie widzi
  dwóch konkurujących, równie mocnych świateł.
- **Ambient, nie neon.** Plama ma być ledwo zauważalna. Czytamy ją jako „ta sekcja jest
  podświetlona”, a nie jako kolorowe tło. Nie ma krawędzi, pierścienia ani pasm. Nie obniża
  kontrastu żadnego tekstu.
- **Tylko istniejący design system.** Kolory: `--color-accent-brand` i `--color-accent-brand-soft`.
  Czas i krzywa: `ease-out`, jak w `--transition-*`. Warstwa tła jest zbudowana tak samo jak w
  `.section-speckit::before` (`isolation: isolate` + `z-index: -1` + `pointer-events: none`).
- **Zakazy:** nowe hexy i nowe tokeny w `tokens.css`, `--brand-*` / `--hero-*` / `--audit-*` w nowych
  regułach, nowy JS, hook, stan React lub atrybut `style`, zmiany w `usePricingGlow`, `Pricing.tsx`
  i `.pricing-card::before`, `overflow: hidden` na sekcji, `filter: blur()` lub `backdrop-filter`
  (koszt GPU na dużej sekcji), animowanie czegokolwiek poza `opacity`.

## 2. Warstwy (z-order)

```
section#pricing.section-pricing   position: relative; isolation: isolate  ← nowy stacking context
│  (0) background-color: --color-bg-soft            ← tło sekcji (bez zmian)
│  (1) ::before  z-index:-1  ambientowy odblask     ← NOWE: nad tłem, pod całą treścią
│  (2) .container → header, przełącznik, hint       ← treść w normalnym przepływie, nad (1)
│  (3) ul.pricing-grid → li.pricing-card            ← nieprzezroczyste --color-bg-card
│        └─ .pricing-card::before (z-index 0)       ← odblask karty z #313, bez zmian
│        └─ .pricing-card > * (z-index 1)           ← treść karty
│  (4) .pricing-ai-bar, .pricing-compare            ← bez zmian
```

- Karty są nieprzezroczyste, więc ambient widać **wokół** kart: w przerwach (`gap: 24px`), nad
  siatką (za headerem i przełącznikiem) i po jej bokach. Światło nie przechodzi przez karty. Dzięki
  temu wrażenie „przejścia” na kartę jest czytelne.
- `z-index: -1` działa tylko dlatego, że sekcja ma `isolation: isolate`. Pseudo-element nie wychodzi
  poza sekcję ani pod nią. Nie wpływa na nawigację, `LiveChatFab` ani sąsiednie sekcje.
- `.section-fade` (opacity/transform przy wejściu) obejmuje cały host, więc odblask pojawia się
  razem z sekcją. Nie potrzeba osobnej logiki.

## 3. Kontrakt CSS

Wszystko w bloku „Section 8: Pricing” pliku `src/styles/sections.css`.

### 3.1 Tokeny lokalne (custom properties na sekcji, nie w `tokens.css`)

| Token | Dark (domyślnie) | Light (`:root[data-theme='light'] .section-pricing`) | Uzasadnienie |
| :--- | :--- | :--- | :--- |
| `--pricing-ambient-strength` | `0.55` | `0.4` | Równe bazowemu `--pricing-glow-strength` zwykłej karty (#313): ambient jest nie mocniejszy niż światło karty, na które się przenosi |

Override dla light stoi obok istniejących override'ów `--pricing-glow-strength` (ok. l. 3325).

### 3.2 Reguły

| Selektor | Deklaracje |
| :--- | :--- |
| `.section-pricing` (dopisać) | `position: relative; isolation: isolate; --pricing-ambient-strength: 0.55;` (dotychczasowe `background-color` i `border-top` zostają) |
| `.section-pricing::before` | `content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none; background-image: <§4>; background-repeat: no-repeat; opacity: var(--pricing-ambient-strength);` **Bez `transition` w tej regule bazowej** |
| W **istniejącym** `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` (ten sam blok co `.pricing-card:hover::before`): `.section-pricing::before` | `transition: opacity 400ms ease-out 120ms;` (powrót: wolniej, z opóźnieniem, patrz §5) |
| tamże: `.section-pricing:has(.pricing-card:hover)::before` | `opacity: 0; transition: opacity 240ms ease-out 0s;` (wygaszanie: od razu, szybciej) |
| W **istniejącym** `@media (forced-colors: active)` sekcji Pricing (ok. l. 3876) | dopisać `.section-pricing::before` do listy selektorów z `display: none` |

Sekcja nie dostaje `overflow: hidden`, bo `inset: 0` i tak przycina gradient do obrysu sekcji.
Nie zmienia się nic w `usePricingGlow`, `Pricing.tsx`, `.pricing-card`, `.pricing-card::before` ani w
`--pricing-glow-strength`.

## 4. Geometria gradientu

Sekcja jest wysoka, bo zawiera tabelę porównania z kilkudziesięcioma wierszami (na desktopie ok.
2500px+, na mobile znacznie więcej). Elipsa w procentach wysokości sekcji (`ellipse 70% 55% at 50% 60%`
z `plan.md`) wylądowałaby za tabelą porównania, a nie za planami. Dlatego **pion jest zakotwiczony
w px od góry sekcji**, a poziom zależy od szerokości:

```css
background-image: radial-gradient(
  ellipse min(720px, 70%) 480px at 50% 600px,
  color-mix(in srgb, var(--color-accent-brand) 18%, transparent) 0%,
  var(--color-accent-brand-soft) 45%,
  transparent 100%
);
```

| Parametr | Wartość | Dlaczego |
| :--- | :--- | :--- |
| Środek | `50% 600px` | Desktop `1440x900`: padding 96 + header ok. 190 + przełącznik ok. 80 → siatka zaczyna się ok. 370px, karta ma ok. 560px wysokości → środek rzędu kart wypada ok. 600–650px |
| Promień poziomy | `min(720px, 70%)` | Na 1440 plama obejmuje środkowe karty i gaśnie przed skrajnymi krawędziami siatki. Na 390 to ok. 273px, czyli pełna szerokość bez ostrej krawędzi |
| Promień pionowy | `480px` | Obejmuje header (górny skraj ok. 120px) i rząd kart, gaśnie przed paskiem AI i tabelą |
| Stopy | `18%` akcentu → `--color-accent-brand-soft` w 45% → `transparent` w 100% | Brak twardej krawędzi. Alfa na krańcu elipsy jest 0 |
| Szczytowa alfa | dark: 0.18 × 0.55 ≈ **0.10**, light: 0.18 × 0.4 ≈ **0.07** | Ambient, nie kolorowe tło (§7) |

Tolerancja: `visual_ui_review` może przesunąć środek w zakresie `520–680px` i promień pionowy w zakresie
`420–560px`, jeśli zrzut `1440x900` pokazuje, że szczyt plamy nie leży za rzędem kart. Nie wolno
zmieniać kolorów, stóp ani siły bez aktualizacji tego dokumentu. Tablet (2×2) i mobile (1 kolumna) nie
mają osobnych wartości: plama podświetla górę siatki i header, co jest zamierzone.

## 5. Stany i przejścia

Na tym elemencie nie ma danych, więc stany Empty i Error z Filaru 2 nie mają tu zastosowania. Odpowiednikami są stany środowiska z §6.

| # | Stan | Warunek | `::before` opacity | Przejście **do** tego stanu |
| :--- | :--- | :--- | :--- | :--- |
| S1 | **Spoczynek** | kursor poza kartami (lub poza sekcją) | `var(--pricing-ambient-strength)` | `400ms ease-out`, **opóźnienie 120ms** |
| S2 | **Światło na karcie** | `:hover` na dowolnej `.pricing-card` w sekcji | `0` | `240ms ease-out`, bez opóźnienia |
| S3 | **Przejazd przez gap** | kursor w 24px przerwie między kartami | cel = S1, ale przez opóźnienie 120ms wartość nadal wynosi `0` | Przy typowym przejeździe (< 120ms) wygaszanie nie zdąży się rozpocząć, więc nie ma mignięcia |
| S4 | **Powolny przejazd przez gap** | kursor > 120ms w przerwie, potem nowa karta | Tło zaczyna wracać od 0, a potem płynnie się cofa | Przeglądarka odwraca przejście od bieżącej wartości. Wartość zmienia się w sposób ciągły, bez skoku do pełnej jasności |

Oś czasu (desktop):

```
kursor:   [nagłówek]──▶[Starter]─────▶gap▶[Pro]────────────▶[pasek AI]
ambient:  ███████████▶▒▒░ 0 ─────────────── 0 ────────────── ··120ms··░▒▓███
            240ms fade-out      (brak zmian w przejeździe)       400ms powrót
karta:              Starter::before ▲      Pro::before ▲ (150ms, #313)
```

- Przejście karty (`--transition-fast`, 150ms) i wygaszanie tła (240ms) nakładają się jak
  przenikanie. Przez chwilę świecą oba, ale żadne nie jest w pełni, więc suma nie daje błysku.
- Odblask karty pozostaje sterowany wyłącznie przez `usePricingGlow` i `:hover` karty. Ambient nie
  ma własnego śledzenia kursora. Nie ma duplikacji odblasku.
- Wyróżniona karta (Pro) dalej ma spoczynkowe `::before` z `opacity: 0.35`. Ambient go nie dotyka.
- Przełącznik BYOK/Managed AI, pasek AI i tabela porównania nie zmieniają stanu ambientu. Najechanie
  na nie oznacza S1.
- **Fokus z klawiatury nie wygasza tła.** Odblask karty z #313 jest wyłącznie efektem wskaźnika,
  więc ambient zachowuje się symetrycznie (`:focus-within` celowo nie jest używane). Fokus jest
  sygnalizowany istniejącymi obrysami `:focus-visible`.

## 6. Macierz środowisk (fallbacki)

| Środowisko | Ambient | Wygaszanie | Animacja |
| :--- | :--- | :--- | :--- |
| Desktop, mysz, `no-preference` | widoczny (S1) | tak (S2) | tak (§5) |
| Dotyk / `hover: none` / `pointer: coarse` | widoczny statycznie | **nie** (reguła `:has` jest tylko w media query, więc „lepki” `:hover` po tapnięciu nie gasi tła) | brak |
| `prefers-reduced-motion: reduce` | widoczny statycznie | **nie** | brak (dodatkowo globalny bezpiecznik w `globals.css`) |
| Przeglądarka bez `:has()` | widoczny statycznie | nie (łagodna degradacja, reguła jest ignorowana) | — |
| `forced-colors: active` | **ukryty** (`display: none`) | — | — |
| Light / Dark | siła `0.4` / `0.55` | jak wyżej | jak wyżej |

Bez względu na środowisko układ jest identyczny: pseudo-element jest `absolute`, `inset: 0` i nie wpływa na
wysokość, przewijanie ani zawijanie żadnego elementu.

## 7. Kontrast i dostępność

- Najgorszy przypadek, czyli tekst bezpośrednio na tle sekcji w szczycie plamy (`.pricing-ai-hint`,
  `--color-fg-subtle`):
  - **Dark:** tło ≈ `#161823` (10% `#8ea2ff` na `#09090b`), tekst ≈ `#b4b4b7` → ok. **9:1**.
  - **Light:** tło ≈ `#e9effc` (7% `#2f5bff` na `#f8fafc`), tekst ≈ `#5b677a` → ok. **5:1**
    (≥ 4.5:1 AA). Lead (`--color-fg`) i H2 mają znacznie wyższy kontrast.
- Treść kart leży na nieprzezroczystym `--color-bg-card`, więc ambient nie wpływa na jej kontrast.
- Pseudo-element nie ma treści ani semantyki. Czytniki ekranu i drzewo dostępności się nie zmieniają.
  Nie przechwytuje zdarzeń (`pointer-events: none`): kliknięcia CTA, przełącznika i przewijanie tabeli
  działają jak dotąd.
- Ruch: animowana jest tylko `opacity`, łagodnie i krótko, a tylko przy `no-preference`.

## 8. Niezmienniki (brak regresji)

1. `usePricingGlow` (pozycjonowanie, rAF, czyszczenie `style`) bez zmian. W initial renderze nie ma
   atrybutu `style` na sekcji ani na kartach.
2. `.pricing-card::before`: gradient, `opacity`, `--pricing-glow-strength` (0.55/1, light 0.4/0.75)
   bez zmian.
3. Układ: 4 → 2 → 1 kolumna, gap, paddingi i brak poziomego scrolla przy 360/390px bez zmian.
4. `.pricing-compare-wrap` (`overflow-x: auto`) i sticky pierwsza kolumna działają tak samo, bo
   sekcja nie dostaje `overflow: hidden`.
5. Brak nowych zależności i plików. Zmiany dotyczą wyłącznie `src/styles/sections.css` i
   `tests/pricing-glow.test.tsx`.

## 9. Pokrycie testowe (doprecyzowanie T002)

`describe('pricing section ambient glow (CSS contract)')` w `tests/pricing-glow.test.tsx`, z odczytem
`src/styles/sections.css` (bez komentarzy, podział na bloki `@media`), sprawdza:

| # | Asercja |
| :--- | :--- |
| a | `.section-pricing` ma `position: relative` i `isolation: isolate`, a nie ma `overflow: hidden` |
| b | `.section-pricing::before` poza media query ma `content`, `position: absolute`, `inset: 0`, `z-index: -1`, `pointer-events: none`, `radial-gradient` z `var(--color-accent-brand)`, `opacity: var(--pricing-ambient-strength)` i **nie ma** `transition` |
| c | `--pricing-ambient-strength: 0.55` na `.section-pricing` i `0.4` w `:root[data-theme='light'] .section-pricing` |
| d | `.section-pricing:has(.pricing-card:hover)::before { opacity: 0 }` występuje **wyłącznie** w bloku `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` |
| e | W tym samym bloku `.section-pricing::before` ma `transition` z `opacity` i niezerowym opóźnieniem, a reguła `:has(...)` ma opóźnienie `0s` (asymetria: szybkie gaszenie, opóźniony powrót) |
| f | `@media (forced-colors: active)` ukrywa `.section-pricing::before` |
| g | Gradient ambientu ma pozycję pionową w `px` (np. `/at 50% \d+px/`), czyli jest zakotwiczony do siatki, a nie do wysokości sekcji (§4) |

Regresja: `npx vitest run tests/pricing-glow.test.tsx tests/landing-page-ui.test.tsx tests/sales-sections.test.tsx`,
pełny `npx vitest run`, `npm run build`.

## 10. Checklista `visual_ui_review`

Viewporty `1440x900` i `390x844`, motywy dark i light:

- [ ] **AC1:** bez hovera za rzędem kart i headerem widać miękką plamę akcentu bez krawędzi, pasm i
      pierścienia. Szczyt leży za kartami, nie za tabelą porównania.
- [ ] **AC2:** najazd na Starter / Pro / Team / Enterprise płynnie gasi tło (ok. ¼ s), a odblask karty
      podąża za kursorem jak w #313. Tło nie gaśnie po najechaniu na przełącznik, pasek AI ani tabelę.
- [ ] **AC3:** zjazd z siatki (w górę na header, w dół na pasek AI, w bok poza siatkę) przywraca tło
      po krótkiej pauzie, bez skoku jasności.
- [ ] **AC4:** szybki i powolny przejazd Starter → Team → … → Enterprise nie daje mignięcia tła.
- [ ] **AC5:** emulacja dotyku i `prefers-reduced-motion: reduce` dają statyczne tło bez animacji.
      Układ jest identyczny, tekst czytelny, brak poziomego scrolla na 390. `forced-colors` ukrywa
      ambient.
- [ ] Kontrast `.pricing-ai-hint` i leada w light w szczycie plamy ≥ 4.5:1.

Blokery P0/P1: plama za tabelą zamiast za kartami, widoczna krawędź gradientu, mignięcie przy przejeździe
między kartami, wygaszanie na dotyku lub przy reduced-motion, spadek kontrastu < 4.5:1, zmiana układu.
Dostrojenie środka i promienia w tolerancji z §4 jest P2.

## 11. Doprecyzowania względem `plan.md`

| Miejsce | `plan.md` | Ten dokument | Powód |
| :--- | :--- | :--- | :--- |
| Geometria | `ellipse 70% 55% at 50% 60%`, stopy 18% / 45% / `transparent 75%` | `ellipse min(720px, 70%) 480px at 50% 600px`, stopy 18% / 45% / `transparent 100%`, `background-repeat: no-repeat` | Sekcja zawiera wysoką tabelę porównania. Elipsa w procentach wysokości lądowała za tabelą, a nie za planami (§4) |
| Czas | jedno `transition: opacity 320ms ease-out 120ms`; w stanie `:has` `transition-delay: 0s` | Powrót `400ms ease-out 120ms`, wygaszanie `240ms ease-out 0s` (pełna deklaracja `transition` w regule `:has`) | Szybsze zgaszenie lepiej oddaje „przejście” światła na kartę (karta: 150ms). Wolniejszy powrót eliminuje wrażenie skoku (AC3). Kontrakt testów (d/e) pozostaje zgodny z T002 |
| Testy | (a)–(f) | + (g) zakotwiczenie w px, + asymetria opóźnień w (e) | Zabezpiecza dwie powyższe decyzje |
