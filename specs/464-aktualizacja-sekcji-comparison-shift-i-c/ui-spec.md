# UI Spec #464: `#comparison`, `#shift` i `#contact`

Kontrakt wizualny do `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu jest po angielsku, a teksty z §2–§4 są kanoniczne. Docelowe treści sprawdzono w Chromium w szerokościach 320–1440 px. Pomiary w tym dokumencie pochodzą z tej próby (font systemowy).

## 1. Kierunek

- **Zmiana treści, nie redesign.** Układ, kolory, poświaty i kolejność sekcji zostają bez zmian. Bez nowych tokenów, hexów, ikon, logotypów, odznak „NEW” i stylów inline.
- **Jedyny nowy CSS dotyczy CTA w `#contact`** (§4.2). `#comparison` i `#shift` go nie wymagają.
- **Primary CTA:** po jednym w `.start-steps` i `.final-cta-panel`, z tą samą etykietą i celem. `Book a live demo` i `Contact us` zostają secondary.

## 2. `#comparison` — `src/components/Comparison.tsx`

### Nagłówki

| Kolumna | `label` | `detail` |
|---|---|---|
| `ide` | `IDE Copilots & VS Code Agents View` | `(Cursor / Copilot / VS Code Agents View)` |
| `agents` | `Black-Box Cloud Agents` | `(Devin / Factory)` |
| `reviewBots` | `PR Review Bots` | `(CodeRabbit / Greptile)` |
| `asyncode` | `asyncode.ai` | brak |

- `data-label` nadal powstaje z `label` + `detail`; nie skracać go na mobile.
- `caption` (ukryty wizualnie): `Capabilities across IDE copilots and VS Code Agents View, cloud agents, review bots, and asyncode.ai`.

### Wiersze: kolejność docelowa (12)

Bez oznaczenia = treść bez zmian.

1. Asynchronous background execution
2. Large tickets & Epics
3. Full specs & PRDs before code
4. In-flight chat & agent Q&A
5. End-to-end design flow + Preview URLs
6. Deterministic Code Test Gate + Cross-Model Review
7. **NOWY:** Native VS Code Extension…
8. **NOWY:** Code Wiki…
9. Cost & quality telemetry
10. **ZMIANA:** Multi-LLM Cost Routing & BYOK (zastępuje `Cost optimization: complexity scale + multi-model`)
11. Built-in Factory Constitutions (…)
12. **ZMIANA:** Built for POs, CTOs & Agencies (RBAC), tylko komórka `asyncode`

| # | Capability | `ide` | `agents` | `reviewBots` | `asyncode` |
|---|---|---|---|---|---|
| 7 | `Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP` | `Local-only IDE` | `No (separate desktop IDE)` | `Comment inline only` | `Yes (VS Code Extension + MCP Server)` |
| 8 | `Code Wiki & Interactive Codebase Q&A` | `Chat context only` | `Web DeepWiki (Devin)` | `No` | `Yes (Web + VS Code Sidebar + Insight → FR)` |
| 10 | `Multi-LLM Cost Routing & BYOK` | `Manual / sub-bound` | `Opaque ACUs / no BYOK` | `Fixed` | `10-level routing + Free $0 + BYOK (0% markup)` |
| 12 | `Built for POs, CTOs & Agencies (RBAC)` | `Dev-only` | `Dev-focused` | `Dev-only` | `Yes (PO in Web ↔ Dev in VS Code + RBAC)` |

### Zachowanie responsywne (istniejące)

| Szerokość | Układ |
|---|---|
| ≥1024 | 5 kolumn, pierwsza 24%, tekst 14 px. Nagłówek `ide`: 2 linie + 2 linie dopisku. |
| 768–1023 | 5 kolumn, pierwsza 22%, tekst 12 px. Nagłówek `ide`: 3 + 3 linie. |
| ≤767 | Karta na wiersz, `data-label` nad wartością. Etykieta `ide` łamie się na 2 linie przy 375 px. |

Nie dodawać przewijania poziomego, sticky kolumny ani mniejszego fontu. `.comparison-table-wrap` ukrywa przepełnienie, więc brak paska przewijania nie dowodzi poprawności: sprawdzać `scrollWidth <= clientWidth` każdej komórki.

## 3. `#shift` — `src/components/TheShift.tsx`

Piąty, ostatni punkt kolumny `asynchronous`:

> `Keep working in VS Code: the VS Code Extension + MCP Server bring the async factory, Virtual Diffs, and Collision Radar right alongside your local work.`

- Zwykły tekst, ten sam marker i styl co pozostałe punkty; bez `<code>`, linku i pogrubienia.
- Lewa kolumna zachowuje 4 punkty. Karty są równej wysokości, więc wolne miejsce na dole lewej jest oczekiwane; nie dopisywać wypełniacza.

## 4. `#contact` — `src/components/FinalCta.tsx`

### 4.1 Treść i akcje

| Miejsce | Element | Etykieta | Akcja |
|---|---|---|---|
| `.start-steps` | `a.cta-btn` | `Start free ($0 · $5 GitHub credits) →` | `PANEL_REGISTER_FREE_URL` |
| `.final-cta-panel` | `a.cta-btn` | `Start free ($0 · $5 GitHub credits)` | `PANEL_REGISTER_FREE_URL` |
| `.final-cta-panel` | `button.cta-btn-secondary` | `Book a live demo` | `openContact('live-demo')` |
| `.final-cta-panel` | `button.cta-btn-secondary` | `Contact us` | `openContact('general')` |

Nagłówki, 3 kroki, lead i tekst wsparcia bez zmian. Linki otwierają się w tej samej karcie (bez `target`). Przyciski zachowują `aria-haspopup="dialog"`.

### 4.2 Łamanie etykiety (wymagane)

Nowa etykieta ma ok. 335 px z paddingiem, a przycisk przy 375 px tylko 288 px. Bez korekty tekst łamie się przypadkowo (`($0 · $5` / `GitHub credits)`), z interlinią 1.0, wyrównany w panelu do lewej.

```tsx
<a href={PANEL_REGISTER_FREE_URL} className="cta-btn">
  <span>
    Start free <span className="final-cta-offer">($0 · $5 GitHub credits)</span>
  </span>{' '}
  <span aria-hidden="true">→</span> {/* tylko .start-steps */}
</a>
```

Zewnętrzny `<span>` jest konieczny: `.cta-btn` to flex, więc bez niego oferta stałaby się osobną kolumną.

W `src/styles/sections-flow.css`, **za** istniejącym blokiem `@media (min-width: 1024px)` z `.start-steps` (ta sama specyficzność):

```css
.final-cta-offer {
  white-space: nowrap;
}

@media (max-width: 479px) {
  .section-final-cta .cta-btn {
    padding-inline: var(--space-16);
    line-height: var(--lh-subhead);
    text-align: center;
  }

  .start-steps .cta-btn > [aria-hidden='true'] {
    display: none;
  }
}

@media (min-width: 1024px) and (max-width: 1279px) {
  .start-steps-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .start-steps .cta-btn {
    justify-self: start;
  }
}
```

| Szerokość | Oczekiwany wynik |
|---|---|
| ≤479 | CTA na całą szerokość, dwie wyśrodkowane linie: `Start free` / `($0 · $5 GitHub credits)`, bez strzałki. W panelu kolumna: primary → demo → contact. |
| 480–1023 | Etykieta w jednej linii; CTA w `.start-steps` na całą szerokość. Przyciski panelu zawijają się w razie potrzeby. |
| 1024–1279 | `.start-steps`: 3 kroki w rzędzie, CTA pod nimi do lewej. Obok kroków zostawiałoby im po 150 px i 5 linii tekstu. |
| ≥1280 | `.start-steps`: kroki i CTA w jednym rzędzie, jak dziś. |

Nie zmieniać globalnego `.cta-btn` ani nie zmniejszać fontu przycisku.

## 5. Stany i dostępność

| Stan | Kontrakt |
|---|---|
| Loading | Nie dotyczy: treść statyczna, CTA to zwykła nawigacja. Wysyłkę formularza obsługuje istniejący `ContactModal`. |
| Empty | Nie dotyczy: stałe w kodzie. |
| Error | Walidacja i błąd wysyłki w istniejącym `ContactModal`, bez zmian. |
| Populated / Overflow | Zawijanie wg §2 i §4.2; zero przepełnienia od 320 px. |

- Hover, active i `:focus-visible`: istniejące style. Cel dotyku co najmniej 44 px.
- Modal: `Escape` zamyka, fokus wraca na przycisk otwierający.
- Tabela: zachować `caption`, `th[scope="col"]` i `th[scope="row"]`.
- Nazwa dostępna linków: `Start free ($0 · $5 GitHub credits)`; strzałka pozostaje `aria-hidden`.
- Kontrast: istniejące tokeny w Light i Dark; `.comparison-asyncode` pozostaje jedyną wyróżnioną kolumną.

## 6. Kryteria audytu wizualnego

Widoki: 375, 768, 1024 i 1440 px × Light/Dark.

- [ ] Tabela: 12 wierszy w kolejności z §2, nowe nagłówki, żadna komórka nie ucina tekstu.
- [ ] Mobile: każda wartość ma czytelny `data-label`; brak poziomego przewijania strony.
- [ ] `#shift`: 4 punkty po lewej, 5 po prawej, karty równej wysokości.
- [ ] Oba linki prowadzą do `https://panel.asyncode.ai/en/register?plan=free`, a etykiety łamią się wg §4.2.
- [ ] `Book a live demo` i `Contact us` otwierają modal z właściwym tematem.
- [ ] Brak błędów konsoli.

**Blokery (P0/P1):** ucięty tekst, przepełnienie, błędny URL lub brak `?plan=free`, niedziałający modal, brak wymaganego wiersza, przypadkowe łamanie CTA przy 375 px. Reszta to P2.

## 7. Uwagi dla Product Ownera (nie blokują)

Treść wdrażamy zgodnie ze zleceniem, ale dwa zapisy warto potwierdzić:

1. **Routing a plan Free.** Wiersz 10 zestawia `10-level routing` z `Free $0`, a macierz `#pricing` pokazuje router dopiero od planu Starter. Może to sugerować, że Free go zawiera.
2. **`$5 GitHub credits`.** Według `#pricing` to jednorazowe kredyty po weryfikacji GitHub, a krok 01 zaprasza też użytkowników GitLab.
