# UI/UX Design Contract — asyncode.ai Landing Page
**Feature branch:** `242-landing-page-asyncode-ai-nowoczesny-onep`
**Autor:** Agent UI/UX Designer (SFaaS)
**Status:** Design Contract — gotowy do implementacji

---

## 1. Filozofia wizualna i klimat projektu

Landing page asyncode.ai to **ciemna, monochromatyczna strona produktowa klasy enterprise** — minimalistyczna, zerozbędnych ozdobników, z dokładnie jednym akcentem barwnym (niebieski z marki `#2F5BFF`). Klimat: *profesjonalny narzędnik AI*, nie startup-kolorowy, nie korporacyjny-szary. Całość mówi: *precision tool for serious builders*.

**Zasada 60-30-10 kolorów:**
- 60% — głęboka czerń `#000000` / `#0A0A0A` (tła, przestrzenie)
- 30% — ciemna szarość `#111111`–`#1A1A1A` (powierzchnie kart, top-bar po scroll)
- 10% — biały tekst `#FFFFFF` + subtelny akcent niebieski `#2F5BFF` (marka, hover CTA, pionowa kreska marki)

---

## 2. Design Tokens — zmienne CSS

Wszystkie tokeny definiowane w `src/styles/tokens.css` jako zmienne `:root`:

```css
/* ── Kolory tła ─────────────────────────────── */
--color-bg:           #000000;   /* tło główne */
--color-bg-soft:      #0A0A0A;   /* tło sekcji alternatywnych */
--color-bg-card:      #111111;   /* tło kart USP i kroków */
--color-bg-topbar:    rgba(0, 0, 0, 0.88); /* top-bar po scroll, efekt frosted */

/* ── Kolory tekstu ──────────────────────────── */
--color-fg:           #FFFFFF;   /* tekst główny */
--color-fg-muted:     #BFBFBF;   /* tekst pomocniczy, lead, opisy */
--color-fg-subtle:    #6B6B6B;   /* meta, copyright, placeholdery */

/* ── Akcent i marka ─────────────────────────── */
--color-accent:       #2F5BFF;   /* niebieski marki (pionowa kreska logo, CTA hover) */
--color-accent-soft:  rgba(47, 91, 255, 0.12); /* subtelne tło akcent-hover */

/* ── Obramowania ────────────────────────────── */
--color-border:       #2A2A2A;   /* subtelny separator 1px */
--color-border-hover: #444444;   /* border on hover kart */

/* ── Typografia — skala ─────────────────────── */
--font-stack: system-ui, -apple-system, 'Segoe UI', Roboto, 'Inter', Helvetica, Arial, sans-serif;

--text-h1:     clamp(36px, 5vw, 56px);  /* Hero H1 */
--text-h2:     clamp(24px, 3.5vw, 36px); /* nagłówki sekcji */
--text-h3:     clamp(16px, 2vw, 20px);   /* nagłówki kart */
--text-lead:   clamp(16px, 2vw, 20px);   /* lead paragraph */
--text-body:   16px;                      /* treść bazowa */
--text-small:  14px;                      /* meta, copyright */
--text-step:   clamp(48px, 8vw, 72px);   /* numeracja kroków */

--lh-heading:  1.1;
--lh-lead:     1.6;
--lh-body:     1.65;

/* ── Spacing — siatka 8px ───────────────────── */
--space-2:  2px;
--space-4:  4px;
--space-8:  8px;
--space-12: 12px;
--space-16: 16px;
--space-24: 24px;
--space-32: 32px;
--space-40: 40px;
--space-48: 48px;
--space-64: 64px;
--space-80: 80px;
--space-96: 96px;
--space-128: 128px;

/* ── Promienie zaokrągleń ───────────────────── */
--radius-sm:  6px;
--radius-md:  12px;
--radius-lg:  16px;
--radius-pill: 9999px;

/* ── Cienie ─────────────────────────────────── */
--shadow-card: 0 1px 3px rgba(0,0,0,0.5), 0 0 0 1px var(--color-border);
--shadow-card-hover: 0 4px 16px rgba(0,0,0,0.6), 0 0 0 1px var(--color-border-hover);
--shadow-fab:  0 4px 24px rgba(0,0,0,0.8);

/* ── Przejścia ──────────────────────────────── */
--transition-fast: 150ms ease-out;
--transition-mid:  200ms ease-out;

/* ── Układ ──────────────────────────────────── */
--container-max: 1200px;
--container-pad-x: clamp(16px, 5vw, 48px);
--topbar-h: 64px;
```

---

## 3. Typografia — specyfikacja

| Rola | Rozmiar | Grubość | Kolor | Line-height |
|---|---|---|---|---|
| H1 (Hero) | `clamp(36px, 5vw, 56px)` | 700 | `--color-fg` | 1.1 |
| H2 (Section) | `clamp(24px, 3.5vw, 36px)` | 600 | `--color-fg` | 1.2 |
| H3 (Card) | `clamp(16px, 2vw, 20px)` | 600 | `--color-fg` | 1.3 |
| Lead (Hero) | `clamp(16px, 2vw, 20px)` | 400 | `--color-fg-muted` | 1.6 |
| Body | `16px` | 400 | `--color-fg-muted` | 1.65 |
| Step number | `clamp(48px, 8vw, 72px)` | 700 | `--color-border-hover` | 1.0 |
| Caption / meta | `14px` | 400 | `--color-fg-subtle` | 1.5 |
| CTA button | `15px` | 500 | `--color-fg` | 1.0 |
| Nav link | `14px` | 500 | `--color-fg-muted` | 1.0 |

**Reguły typograficzne:**
- Tekst akapitów max `65ch` szerokości dla optymalnej czytelności
- Litery tracking: nagłówki `letter-spacing: -0.02em`, nav labels `letter-spacing: 0.03em text-transform: uppercase font-size: 11px`
- Cyfry tabelaryczne: `font-variant-numeric: tabular-nums` dla liczb w stopce / metadanych

---

## 4. Komponenty UI — anatomia i stany

### 4.1 Top-Bar / Nawigacja

**Struktura:**
```
[Logo asyncode.ai (SVG white)]  ——  [Nav: Mocne strony · Jak działa · Kontakt]  ——  [CTA: Dowiedz się więcej ↗]
```

**Zachowanie:**
- Pozycja: `position: sticky; top: 0; z-index: 100`
- Domyślnie (u góry): `background: transparent`
- Po przewinięciu `> 80px`: `background: var(--color-bg-topbar); backdrop-filter: blur(12px); border-bottom: 1px solid var(--color-border)`
- Transition: `background 200ms ease-out, border-color 200ms ease-out`

**Logo w top-barze:**
- Asset: `public/assets/brand/asyncode-logo-white.svg`
- Renderowany jako `<img>` z `alt="asyncode.ai"`, `height="28"` (szerokość auto, wynikowa ~155px)
- Na mobile `< 640px`: tylko `asyncode-mark-white.svg` (sygnet), `height="28"`, szerokość auto (~23px)

**Nav linki:**
- Font: `11px`, `font-weight: 500`, `letter-spacing: 0.08em`, `text-transform: uppercase`, kolor `--color-fg-muted`
- Hover: `color: var(--color-fg)`, `transition: color var(--transition-fast)`
- Focus: `outline: 2px solid var(--color-accent); outline-offset: 4px; border-radius: 4px`
- Smooth scroll: `scroll-behavior: smooth` na `:root html`

**CTA top-bar:**
- Styl: `Ghost` — `border: 1px solid var(--color-border); border-radius: var(--radius-pill); padding: 8px 20px; font-size: 13px; color: var(--color-fg)`
- Hover: `border-color: var(--color-fg); background: var(--color-fg); color: #000000`
- Transition: `150ms ease-out`

**Stan Mobile (< 640px):**
- Nav linki ukryte; wyświetlony hamburger `☰` (3 poziome linie `1px white`) lub prostszy układ: tylko logo sygnet + CTA przycisk
- Rekomendacja dla MVP: na `< 640px` ukryj nav linki tekstowe, zostaw logo sygnet + CTA `border` pill

---

### 4.2 Hero Section `#hero`

**Layout Desktop (≥ 1024px):** dwie kolumny `1fr 1fr`, gap `var(--space-64)`
- Lewa kolumna: logo pełne + H1 + lead + CTA przycisk
- Prawa kolumna: obraz `board.png` (img, `border-radius: var(--radius-lg)`, `box-shadow: 0 0 0 1px var(--color-border)`)

**Layout Tablet (640–1023px):** jedna kolumna, obraz poniżej tekstu, `max-width: 560px; margin: 0 auto` dla sekcji tekstowej

**Layout Mobile (< 640px):** jedna kolumna, obraz skalowany do 100% szerokości kontenera

**Elementy:**

**Logo Hero:**
- Asset: `public/assets/brand/asyncode-logo-white.svg`
- `height: 36px; width: auto` (wynikowa ~200px)
- `margin-bottom: var(--space-32)`

**H1:**
```
asyncode.ai – Twój asystent AI
do generowania backlogów i wdrożeń.
```
- Font: `var(--text-h1)`, `font-weight: 700`, `line-height: 1.1`, `letter-spacing: -0.02em`
- Kolor: `var(--color-fg)`
- Max `14 słów` na wiersz — naturalne łamanie

**Lead paragraph:**
```
Minimum formalności, pełna kontrola procesu.
```
- Font: `var(--text-lead)`, `font-weight: 400`, `line-height: 1.6`
- Kolor: `var(--color-fg-muted)`
- Margin-top: `var(--space-16)`, max-width: `44ch`

**Przycisk CTA Primary:**
- Tekst: `Poznaj asyncode.ai ↓`
- Styl: `border: 1px solid var(--color-fg); border-radius: var(--radius-pill); padding: 14px 32px; font-size: 15px; font-weight: 500; color: var(--color-fg); background: transparent`
- Hover: `background: var(--color-fg); color: #000000; border-color: var(--color-fg)`
- Transition: `background var(--transition-fast), color var(--transition-fast)`
- Focus: `outline: 2px solid var(--color-accent); outline-offset: 4px`
- Akcja: `scroll` do `#usp` (natywny anchor lub `scrollIntoView`)
- Margin-top: `var(--space-32)`

**Obraz board.png:**
- `<img src="/assets/img/asyncode-logo-board.png" alt="asyncode.ai — widok dashboardu z backlogiem zadań" loading="eager" width="800" height="520">`
- Styl: `border-radius: var(--radius-lg); box-shadow: 0 0 0 1px var(--color-border), 0 24px 48px rgba(0,0,0,0.6); width: 100%; height: auto; display: block`
- Na Desktop: lekkie `transform: perspective(1200px) rotateY(-3deg) rotateX(2deg)` — subtelne 3D tilt
- Hover na kontenerze obrazu: `transform: perspective(1200px) rotateY(0deg) rotateX(0deg)`, `transition: transform 400ms ease-out`
- `@media (prefers-reduced-motion: reduce)` → bez transform

**Sekcja Hero — tło:**
- Gradient: `background: radial-gradient(ellipse 80% 60% at 50% -10%, rgba(47,91,255,0.08) 0%, transparent 60%), var(--color-bg)`
- Bardzo subtelny „glow" akcentu marki od góry, zanika w czerń

**Padding sekcji:**
- Desktop: `padding: calc(var(--topbar-h) + var(--space-96)) var(--container-pad-x) var(--space-96)`
- Mobile: `padding: calc(var(--topbar-h) + var(--space-48)) var(--container-pad-x) var(--space-64)`

---

### 4.3 USP Section `#usp` — „Mocne strony asyncode.ai"

**Nagłówek sekcji:**
- H2: `Mocne strony asyncode.ai`
- Sub-label nad H2: `USP` — `font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--color-fg-subtle); margin-bottom: var(--space-8)`
- H2 `max-width: 480px`

**Layout kart:**
- Desktop (≥ 1024px): `grid-template-columns: repeat(3, 1fr)` — dwie karty na górze (pełne), trzy na dole. Faktyczny podział: `auto-fill, minmax(280px, 1fr)`
- Tablet (640–1023px): `repeat(2, 1fr)`
- Mobile (< 640px): `1fr`
- Gap: `var(--space-16)`

**Anatomia karty USP:**
```
┌─────────────────────────────────────────┐
│  [Ikona SVG 24x24]                      │
│                                         │
│  Nagłówek przewagi (H3)                 │
│  Krótki opis pomocniczy (body, 2 linijki│
│  max)                                   │
└─────────────────────────────────────────┘
```
- Tło: `var(--color-bg-card)`
- Border: `1px solid var(--color-border)`, `border-radius: var(--radius-lg)`
- Padding: `var(--space-24)`
- Hover: `border-color: var(--color-border-hover); box-shadow: var(--shadow-card-hover); transform: translateY(-2px)`
- Transition: `border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-mid)`
- `@media (prefers-reduced-motion: reduce)` → bez `transform`

**5 punktów USP (treść kart):**

| # | Ikona (opis) | Nagłówek karty | Opis pomocniczy |
|---|---|---|---|
| 1 | `⚡` Automatyzacja (bolt) | Automatyzacja pracy devów i PO | AI sam generuje backlogi, prowadzi zadania i nadzoruje postęp — bez ręcznego zarządzania. |
| 2 | `🌍` Język (globe) | Wielojęzyczne zlecenia bez kodu | Generuj zadania po polsku lub angielsku — bez wchodzenia w kod, wprost w języku naturalnym. |
| 3 | `📊` Widoczność (chart) | Pełna widoczność procesu | Statusy, historia zadań i metryki dostępne na dashboardzie w czasie rzeczywistym. |
| 4 | `🔒` Bezpieczeństwo (lock) | Izolacja projektów i RBAC | Ścisła separacja danych między projektami, kontrola dostępu na poziomie ról. |
| 5 | `☁️` Elastyczność (cloud) | Chmura lub środowisko lokalne | Zacznij bez własnych modeli AI — działa od razu w chmurze lub on-premise. |

**Ikony:** Proste inline SVG `24x24`, `stroke="currentColor"`, `stroke-width="1.5"`, `fill="none"`, `aria-hidden="true"`. Każda ikona umieszczona w `<div>` `40x40`, `background: var(--color-accent-soft)`, `border-radius: var(--radius-sm)`, `display: flex; align-items: center; justify-content: center`, `margin-bottom: var(--space-16)`.

**Tło sekcji:** `var(--color-bg-soft)` — minimalnie odróżniona od hero czerni.

**Padding sekcji:** `var(--space-96) var(--container-pad-x)`

---

### 4.4 HowItWorks Section `#how` — „Jak to działa"

**Nagłówek sekcji:**
- Sub-label: `PROCES`
- H2: `Jak to działa?`

**Layout kroków:**
- Desktop (≥ 1024px): `grid-template-columns: repeat(4, 1fr)`, gap `var(--space-16)`
- Tablet (640–1023px): `repeat(2, 1fr)`
- Mobile (< 640px): `1fr`

**Anatomia kafelka kroku:**
```
┌─────────────────────────────────────────┐
│  01                                     │  ← duża numeracja wytłumiona
│                                         │
│  Nagłówek kroku                         │
│  Opis krótki (1–2 zdania)               │
└─────────────────────────────────────────┘
```

**Numeracja kroków:**
- Font: `var(--text-step)`, `font-weight: 700`, `color: var(--color-border-hover)` (`#444`)
- Format: `01`, `02`, `03`, `04` (zero-padded)
- `font-variant-numeric: tabular-nums`
- Margin-bottom: `var(--space-16)`

**Styl kafelka:**
- Tło: `transparent`
- Border: `1px solid var(--color-border)`
- `border-radius: var(--radius-lg)`, `padding: var(--space-32) var(--space-24)`
- Hover: `border-color: var(--color-border-hover); background: var(--color-bg-card)`
- Transition: `border-color var(--transition-fast), background var(--transition-fast)`

**4 kroki (treść):**

| # | Nagłówek | Opis |
|---|---|---|
| 01 | Zakładasz projekt | Skonfiguruj przestrzeń pracy, zaproś zespół i zdefiniuj cel produktu — zajmuje minuty, nie dni. |
| 02 | Zlecasz zadania AI | Opisz funkcję lub cel biznesowy. AI rozumie kontekst i tworzy szczegółowe zadania bez technicznego żargonu. |
| 03 | AI generuje kod lub backlog | Automatycznie powstają User Stories, epiki, priorytety lub gotowe fragmenty kodu — zgodnie z Twoim procesem. |
| 04 | Review i integracja | Przejrzyj, zatwierdź, wypchnij do repozytorium lub narzędzia Twojego zespołu. Kontrola zawsze po Twojej stronie. |

**Łącznik między krokami (desktop):** Opcjonalna cienka linia `1px dashed var(--color-border)` pozioma między kartami — `pseudo-element ::after` na kontenerze, widoczna tylko na ≥ 1024px.

**Tło sekcji:** `var(--color-bg)` — czysta czerń, kontrast z sekcją USP.

**Padding sekcji:** `var(--space-96) var(--container-pad-x)`

---

### 4.5 ProductVisuals Section `#visuals`

**Koncepcja:** Pełnoszerokościowa sekcja z board.png jako wizualizacją produktu, otoczona ramką/polem oświetlającym z subtelnym glow, z podpisem.

**Layout:**
- Kontener: `max-width: var(--container-max)`, wyśrodkowany, padding `var(--space-96) var(--container-pad-x)`
- Obraz: `width: 100%; height: auto; display: block; border-radius: var(--radius-lg); box-shadow: 0 0 0 1px var(--color-border), 0 32px 64px rgba(0,0,0,0.7), 0 0 80px rgba(47,91,255,0.06)`
- Efekt „glow" tła: `background: radial-gradient(ellipse 60% 40% at 50% 50%, rgba(47,91,255,0.05) 0%, transparent 70%)` na kontenerze sekcji

**Opcjonalny parallax CSS (desktop only):**
- Wrapper pełnoszerokościowy z `overflow: hidden; height: 70vh`
- `background-image: url(...)` z `background-attachment: fixed; background-size: cover; background-position: center`
- Fallback `img` gdy `background-attachment: fixed` nie obsługiwane (iOS Safari) — detekcja przez `@supports not (background-attachment: fixed)` lub użycie zwykłego `<img>` z `loading="lazy"`
- `@media (prefers-reduced-motion: reduce)` → wyłącz parallax, renderuj statyczny `<img>`

**Rekomendacja:** Na potrzeby MVP i Lighthouse 90+ — użyj `<img loading="lazy">` z `border-radius` i `box-shadow` zamiast parallax CSS (prostszy, szybszy, bardziej niezawodny). Parallax opcjonalnie jako progresywne wzbogacenie.

**Podpis pod obrazem:**
```html
<figure>
  <img src="/assets/img/asyncode-logo-board.png"
       alt="asyncode.ai — panel zarządzania projektem z wygenerowanym backlogiem AI"
       loading="lazy" width="1200" height="780" />
  <figcaption>asyncode.ai · Dashboard z wygenerowanymi zadaniami AI</figcaption>
</figure>
```
- `figcaption`: `font-size: 13px; color: var(--color-fg-subtle); text-align: center; margin-top: var(--space-16)`

**Nagłówek sekcji:**
- Sub-label: `PRODUKT`
- H2: `Zobacz asyncode.ai w akcji`

**Tło sekcji:** `var(--color-bg-soft)`

---

### 4.6 LiveChat FAB

**Pozycja:** `position: fixed; bottom: 32px; right: 32px; z-index: 200`

**Mobile (< 640px):** `bottom: 24px; right: 20px`

**Anatomia:**
```html
<button
  class="fab"
  aria-label="Livechat — wkrótce dostępny"
  aria-disabled="true"
  title="Livechat wkrótce"
  tabindex="0"
>
  <!-- Ikona dymku komentarza inline SVG 24x24 -->
</button>
```

**Styl przycisku:**
- Kształt: `width: 56px; height: 56px; border-radius: var(--radius-pill)`
- Tło: `var(--color-fg)` (białe)
- Ikona: kolor `#000000`
- Shadow: `var(--shadow-fab)`
- Border: brak

**Ikona dymku (inline SVG, 24x24, `aria-hidden="true"`):**
```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none"
     stroke="#000000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true">
  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
</svg>
```

**Stany:**
- Default: biały przycisk, cień
- Hover: `background: var(--color-bg-card); box-shadow: 0 6px 28px rgba(0,0,0,0.9)`, ikona `color: var(--color-fg)` (biała na ciemnym tle)
- Focus: `outline: 2px solid var(--color-accent); outline-offset: 4px`
- `cursor: default` (aria-disabled — brak akcji)
- Transition: `background var(--transition-fast), box-shadow var(--transition-fast)`

**Tooltip hover:**
Natywny `title="Livechat wkrótce"` — wystarczający dla MVP. Opcjonalnie własny tooltip CSS `::before` z tekstem `"Livechat wkrótce"` pojawiający się po lewej stronie FAB na hover desktopowym.

---

### 4.7 Footer `#contact`

**Layout:**
- Dwa rzędy:
  1. Górny: `logo | nav linki | ikona LinkedIn`
  2. Dolny: `© 2024 asyncode.ai · Wszelkie prawa zastrzeżone`
- Separator: `border-top: 1px solid var(--color-border)` nad stopką
- Padding: `var(--space-48) var(--container-pad-x) var(--space-32)`

**Górny rząd (flex, space-between, align-center):**

**Logo stopka:**
- Asset: `public/assets/brand/asyncode-logo-mono-white.svg` (białe, monochromatyczne)
- `height: 24px; width: auto; opacity: 0.8`
- Hover: `opacity: 1`

**Nav linki stopka:**
- Anchory: `Mocne strony`, `Jak działa`, `Kontakt` → `#usp`, `#how`, `#contact`
- Font: `13px`, `color: var(--color-fg-subtle)`, `text-decoration: none`
- Hover: `color: var(--color-fg-muted)`
- Gap: `var(--space-24)` między linkami

**LinkedIn ikona:**
```html
<a href="https://linkedin.com/company/asyncode"
   target="_blank"
   rel="noopener noreferrer"
   aria-label="asyncode.ai na LinkedIn"
   class="social-link">
  <LinkedInIcon />
</a>
```
- Ikona `src/components/icons/LinkedIn.tsx`: inline SVG `20x20`, `fill="currentColor"`, `aria-hidden="true"`
- Kolor domyślny: `var(--color-fg-subtle)`
- Hover: `color: var(--color-fg)`, `transition: color var(--transition-fast)`

**Dolny rząd:**
- Copyright: `© {currentYear} asyncode.ai · Wszelkie prawa zastrzeżone`
- Font: `12px`, `color: var(--color-fg-subtle)`, `text-align: center`
- `currentYear` — `new Date().getFullYear()` w JSX

**Responsywność stopki:**
- Mobile (< 640px): górny rząd zmienia się na flex-column, `align-items: center`, gap `var(--space-16)`; nav linki centrowane; LinkedIn ikona wyświetlana pod linkami

---

## 5. Animacje i Microinteractions

### 5.1 Fade-in sekcji przy scroll

Każda sekcja ma klasę `.section-fade`:
```css
.section-fade {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 500ms ease-out, transform 500ms ease-out;
}
.section-fade.is-visible {
  opacity: 1;
  transform: translateY(0);
}
@media (prefers-reduced-motion: reduce) {
  .section-fade {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
```

Implementacja przez `IntersectionObserver` w `App.tsx` lub przez `useEffect` w każdym komponencie — dodaje klasę `.is-visible` gdy sekcja wejdzie w viewport (`threshold: 0.1`).

**Fallback:** Gdy JS wyłączony — wszystkie sekcje widoczne (opacity: 1 jako domyślne w noscript).

### 5.2 Hover — karty USP

- `transform: translateY(-2px)` + `box-shadow` intensification
- Czas: `200ms ease-out`
- `prefers-reduced-motion` → bez transform, tylko border-color

### 5.3 Smooth Scroll

```css
html {
  scroll-behavior: smooth;
}
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

### 5.4 Top-bar scroll efekt

`scroll` event listener → klasa `.scrolled` na `<header>` → zmiana `background` i `border-bottom`.

### 5.5 Hover — CTA przycisk

- Inversja kolorów (transparent → biały, tekst biały → czarny)
- Czas: `150ms ease-out`

---

## 6. Responsywność — Breakpointy i Layouty

| Viewport | Klasa | Zmiany kluczowe |
|---|---|---|
| `< 640px` (Mobile) | `--mobile` | 1 kolumna wszędzie; logo sygnet w nav; Hero obraz pod tekstem; stopka stack vertical; FAB `bottom: 24px right: 20px` |
| `640–1023px` (Tablet) | `--tablet` | 2 kolumny karty USP i How; Hero 1 kolumna; nav skrócony |
| `≥ 1024px` (Desktop) | `--desktop` | 2 kolumny Hero; 3 kolumny USP (auto-fill); 4 kolumny How; full nav |

**Żelazne reguły:**
- Żaden element nie wykracza poza `100vw` — `box-sizing: border-box` globalnie
- Brak `px`-owych sztywnych szerokości na kontenerach — tylko `%`, `fr`, `clamp()`, `max-width`
- Obrazy: `max-width: 100%; height: auto`
- Tabela/siatka overflow: `overflow-x: auto` na wrapperze

---

## 7. Dostępność (A11y)

| Wymaganie | Implementacja |
|---|---|
| Kontrast tekstu ≥ 4.5:1 | `#FFF` na `#000` = 21:1 ✓; `#BFBFBF` na `#000` = 7.5:1 ✓; `#6B6B6B` na `#000` = 3.6:1 — tylko dla meta/copyright (duży font, dekoracyjny) |
| Fokus widoczny | `outline: 2px solid var(--color-accent); outline-offset: 4px` na `:focus-visible` wszystkich interaktywnych elementów |
| Label FAB | `aria-label="Livechat — wkrótce dostępny"` + `aria-disabled="true"` |
| Alt obrazów | `alt="asyncode.ai — panel zarządzania projektem z wygenerowanym backlogiem AI"` |
| Logo semantyczne | `<img alt="asyncode.ai">` lub `<svg role="img" aria-label="asyncode.ai"><title>asyncode.ai</title>...</svg>` |
| Nagłówki | Jeden `<h1>` na stronie (Hero), `<h2>` per sekcja, `<h3>` w kartach |
| Skip link | `<a href="#hero" class="skip-link">Przejdź do treści</a>` — widoczny tylko na `:focus` |
| Keyboard nav | `Tab` porusza się przez: skip-link → nav → CTA → sekcje (anchors) → FAB → footer |
| Escape / Enter | Nie dotyczy (brak modali/dropdownów) |
| `prefers-reduced-motion` | Wyłączenie wszystkich animacji transform i opacity transition |

---

## 8. SEO i Meta

Kompletny `<head>` w `index.html`:

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>asyncode.ai — asystent AI do generowania backlogów i wdrożeń</title>
  <meta name="description"
        content="Twój AI asystent do prowadzenia rozwoju produktu — generuje backlogi, prowadzi zadania i dba o przejrzystość procesu." />

  <!-- Open Graph -->
  <meta property="og:type"        content="website" />
  <meta property="og:title"       content="asyncode.ai — asystent AI do generowania backlogów i wdrożeń" />
  <meta property="og:description" content="Twój AI asystent do prowadzenia rozwoju produktu — generuje backlogi, prowadzi zadania i dba o przejrzystość procesu." />
  <meta property="og:image"       content="/assets/img/asyncode-logo-board.png" />
  <meta property="og:url"         content="https://asyncode.ai" />

  <!-- Twitter Card -->
  <meta name="twitter:card"        content="summary_large_image" />
  <meta name="twitter:title"       content="asyncode.ai — asystent AI" />
  <meta name="twitter:description" content="Minimum formalności, pełna kontrola procesu." />
  <meta name="twitter:image"       content="/assets/img/asyncode-logo-board.png" />

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="/assets/brand/asyncode-mark.svg" />
  <link rel="icon" type="image/png"     href="/favicon.png" sizes="32x32" />

  <!-- Canonical -->
  <link rel="canonical" href="https://asyncode.ai" />
</head>
```

---

## 9. Mapowanie Assetów — pliki graficzne

| Plik źródłowy `.sfaas-attachments/` | Plik docelowy `public/assets/` | Użycie w UI |
|---|---|---|
| `asyncode-logo.svg` | `brand/asyncode-logo.svg` | Zapasowy wariant (dark bg z kolorową marką) |
| `asyncode-logo-white.svg` | `brand/asyncode-logo-white.svg` | ✅ Top-bar (desktop), Hero (duże logo) |
| `asyncode-logo-mono-black.svg` | `brand/asyncode-logo-mono-black.svg` | Zapasowy (white bg kontekst) |
| `asyncode-logo-mono-white.svg` | `brand/asyncode-logo-mono-white.svg` | ✅ Stopka — logo monochromatyczne białe |
| `asyncode-logo-no-tld.svg` | `brand/asyncode-logo-no-tld.svg` | Opcjonalne (wersja bez `.ai` TLD) |
| `asyncode-mark.svg` | `brand/asyncode-mark.svg` | ✅ Favicon (SVG), FAB (opcjonalnie) |
| `asyncode-mark-white.svg` | `brand/asyncode-mark-white.svg` | ✅ Top-bar mobile (sygnet biały) |
| `asyncode-loader.svg` | `brand/asyncode-loader.svg` | Opcjonalne: strona ładowania SPA |
| `asyncode-logo-board.png` | `img/asyncode-logo-board.png` | ✅ Hero (prawa kolumna), ProductVisuals |

**Notatka do implementacji:** Pliki SVG posiadają poprawne `viewBox`, `role="img"`, `aria-label` i `<title>` — można renderować jako `<img>` lub inline `<svg>`. Na dark tle (`#000`) używaj wyłącznie wariantów `-white` lub `-mono-white`.

---

## 10. Struktura plików CSS

```
src/styles/
├── tokens.css      ← zmienne :root (patrz §2)
├── globals.css     ← reset, box-sizing, scroll-behavior, focus, skip-link
└── sections.css    ← .container, .section-pad, .section-label, .section-fade,
                       .grid-usp, .grid-how, .card-usp, .card-how, .fab
```

Importy w `src/main.tsx`:
```ts
import './styles/tokens.css';
import './styles/globals.css';
import './styles/sections.css';
```

Każdy komponent może mieć opcjonalny `ComponentName.module.css` dla specyficznych stylów, ale preferowana jest kompozycja klas globalnych dla uniknięcia powielania.

---

## 11. Annotacje — 4 stany sekcji i komponentów

### Top-Bar
| Stan | Zachowanie |
|---|---|
| **Default (top strony)** | Transparentne tło, białe linki |
| **Scrolled** | Frosted dark glass `rgba(0,0,0,0.88) + blur(12px)`, border-bottom |
| **Mobile (< 640px)** | Uproszczona wersja: sygnet + CTA |
| **Focus / Keyboard** | Wyraźny `outline: 2px solid #2F5BFF` na każdym linku |

### Karty USP
| Stan | Zachowanie |
|---|---|
| **Default** | Dark card, 1px border subtle |
| **Hover** | Jaśniejszy border, lekki shadow, translateY(-2px) |
| **Focus** | Outline accent |
| **reduced-motion** | Bez transform, tylko border |

### CTA Przycisk
| Stan | Zachowanie |
|---|---|
| **Default** | Transparent z białym outline |
| **Hover** | Inversja: białe tło, czarny tekst |
| **Focus** | Outline accent poza przyciskiem |
| **Active** | Lekkie `scale(0.98)` |

### FAB
| Stan | Zachowanie |
|---|---|
| **Default** | Białe koło, cień, ikona czarna |
| **Hover** | Ciemne tło, ikona biała, większy shadow |
| **Focus** | Outline accent |
| **Disabled** | `cursor: default`, `aria-disabled="true"` — brak akcji |

---

## 12. Checklist Implementacyjna dla Developera

- [ ] CSS tokens.css z wszystkimi zmiennymi z §2
- [ ] `globals.css`: `*, *::before, *::after { box-sizing: border-box }`, reset marginy `body`, `html { scroll-behavior: smooth }`, `skip-link`, `:focus-visible` outline
- [ ] Top-bar sticky z scroll detection (klasa `.scrolled`)
- [ ] Hero: 2-kolumnowy layout desktop, 1-kolumnowy mobile, logo white, H1, lead, CTA, board.png z `loading="eager"` (above-the-fold)
- [ ] USP: 5 kart w grid auto-fill minmax(280px), ikony inline SVG, hover states
- [ ] HowItWorks: 4 kafelki, numeracja zero-padded, 4-kolumnowy desktop
- [ ] ProductVisuals: `<figure>` + `<img loading="lazy">` + `<figcaption>`, box-shadow glow
- [ ] LiveChatFab: fixed bottom-right, `aria-disabled`, `aria-label`, cursor default
- [ ] Footer: logo mono-white, nav anchors, LinkedIn SVG, copyright dynamiczny rok
- [ ] IntersectionObserver dla `.section-fade` → `.is-visible`
- [ ] `prefers-reduced-motion` media query dla wszystkich animacji
- [ ] `index.html`: kompletne meta, OG, Twitter Card, favicon SVG
- [ ] Asset copy: `.sfaas-attachments/` → `public/assets/` (patrz §9)
- [ ] `vite.config.ts`: `base: './'` lub `'/'` zależnie od hostingu
- [ ] Weryfikacja Lighthouse 90+ (Performance, A11y, Best Practices, SEO)

---

## 13. Mapa Komponentów → Sekcje

```
App.tsx
├── <header> Top-Bar (sticky, z logo + nav + CTA)
├── <main>
│   ├── <section id="hero">   → Hero.tsx
│   ├── <section id="usp">    → USP.tsx
│   ├── <section id="how">    → HowItWorks.tsx
│   └── <section id="visuals"> → ProductVisuals.tsx
├── <footer id="contact">     → Footer.tsx
│   └── <LinkedInIcon />      → icons/LinkedIn.tsx
└── <LiveChatFab />           → LiveChatFab.tsx (fixed, poza flow)
```

---

*Kontrakt UI/UX zatwierdzony przez Agenta Designera. Gotowy do etapu `implement`.*
