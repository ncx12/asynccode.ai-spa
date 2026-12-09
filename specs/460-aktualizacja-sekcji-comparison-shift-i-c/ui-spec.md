# UI Spec #460: `#comparison`, `#shift` i `#contact`

Kontrakt wizualny do `spec.md`, `plan.md` i `tasks.md`. Copy interfejsu jest po angielsku, a teksty z §2–§4 są kanoniczne co do znaku. Układ zmierzono w Chromium na statycznym prototypie z arkuszami z `src/styles/` (320–1440px, font systemowy zamiast Inter).

## 1. Kierunek

- **Aktualizacja treści, nie redesign.** Kolejność sekcji, siatki, poświaty, paralaksa i tokeny zostają bez zmian. Nowy CSS ogranicza się do §5.
- **Jedna myśl w trzech miejscach:** Asyncode działa obok VS Code. `#comparison` to pokazuje, `#shift` mówi wprost, `#contact` prowadzi do darmowego startu.
- **Zakazy:** nowe tokeny i hexy, atrybut `style`, logotypy marek, ikony ✓/✗ i kolorowe odznaki w komórkach, wyróżnianie nowych wierszy („New”), poziomy scroll tabeli, nowe animacje.

## 2. `#comparison` — `src/components/Comparison.tsx`

Eyebrow, H2, lead i blok „Who it's for” bez zmian.

### Nagłówki kolumn

| `key` | `label` | `detail` |
|---|---|---|
| `ide` | `IDE Copilots & VS Code Agents View` | `(Cursor / Copilot / VS Code Agents View)` |
| `agents` | `Black-Box Cloud Agents` | `(Devin / Factory)` |
| `reviewBots` | `PR Review Bots` | `(CodeRabbit / Greptile)` |
| `asyncode` | `asyncode.ai` | brak |

Powtórzenie „VS Code Agents View” w `label` i `detail` jest celowe (wymóg zgłoszenia). `<caption>`: `Capabilities across IDE copilots and VS Code Agents View, cloud agents, review bots, and asyncode.ai`.

### Wiersze: 12, w tej kolejności

| # | Capability | Status |
|---|---|---|
| 1 | Asynchronous background execution | bez zmian |
| 2 | Large tickets & Epics | bez zmian |
| 3 | Full specs & PRDs before code | bez zmian |
| 4 | In-flight chat & agent Q&A | bez zmian |
| 5 | Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP | **nowy** |
| 6 | Code Wiki & Interactive Codebase Q&A | **nowy** |
| 7 | End-to-end design flow + Preview URLs | bez zmian |
| 8 | Deterministic Code Test Gate + Cross-Model Review | bez zmian |
| 9 | Cost & quality telemetry | bez zmian |
| 10 | Multi-LLM Cost Routing & BYOK | **zastępuje** „Cost optimization: complexity scale + multi-model” |
| 11 | Built-in Factory Constitutions (start immediately without prompt engineering) | bez zmian |
| 12 | Built for POs, CTOs & Agencies (RBAC) | **nowe wartości** |

Nowe wiersze stoją po „In-flight chat”, bo razem opisują codzienną pracę programisty z agentami.

| # | IDE | Cloud agents | Review bots | asyncode.ai |
|---|---|---|---|---|
| 5 | Local-only IDE | No (separate desktop IDE) | Comment inline only | Yes (VS Code Extension + MCP Server) |
| 6 | Chat context only | Web DeepWiki (Devin) | No | Yes (Web + VS Code Sidebar + Insight → FR) |
| 10 | Manual / sub-bound | Opaque ACUs / no BYOK | Fixed | 10-level routing + Free $0 + BYOK (0% markup) |
| 12 | Dev-only | Dev-focused | Dev-only | Yes (PO in Web ↔ Dev in VS Code + RBAC) |

Nowe komórki to zwykły tekst bez `<code>`; `→` i `↔` to znaki Unicode.

### Układ

- **≥768px:** pięć kolumn mieści się bez przepełnienia. Długi nagłówek `ide` zawija się (ok. 112px wysokości przy 1024–1440, ok. 134px przy 768). Nie skracać tekstu i nie zmieniać szerokości kolumn.
- **≤767px:** karta na wiersz. Etykieta z `data-label` (`label + ' ' + detail`) zajmuje 2 linie przy 375px.
- **Kontrast** (wyliczony dla tła z poświatą i bez): tekst ≥8.9:1, etykiety `--color-fg-subtle` ≥4.9:1 w obu motywach. Tokeny bez zmian.

## 3. `#shift` — `src/components/TheShift.tsx`

Piąty, **ostatni** punkt kolumny `asynchronous`:

> `No need to leave VS Code: the native extension and MCP Server bring the async factory, Virtual Diffs, and Collision Radar right alongside your local work.`

- Ten sam `.shift-list-item` z markerem ✓; zwykły tekst bez linku, pogrubienia i `<code>`.
- Lewa karta zachowuje 4 punkty. Pusta przestrzeń na jej dole na desktopie jest akceptowana: nie dopisywać punktu i nie rozciągać listy.

## 4. `#contact` — `src/components/FinalCta.tsx`

| Miejsce | Element | Tekst | Cel |
|---|---|---|---|
| Start in 2 minutes | `a.cta-btn` | `Start free ($0 · $5 GitHub credits) →` | `PANEL_REGISTER_FREE_URL` |
| Panel, 1. | `a.cta-btn` | `Start free ($0 · $5 GitHub credits)` | `PANEL_REGISTER_FREE_URL` |
| Panel, 2. | `button.cta-btn-secondary` | `Book a live demo` | `openContact('live-demo')` |
| Panel, 3. | `button.cta-btn-secondary` | `Contact us` | `openContact('general')` |

- Jeden Primary CTA w każdym bloku; ta sama etykieta i cel to celowa spójność. „Book a live demo” tylko w panelu.
- Linki otwierają się w tej samej karcie (bez `target`). Strzałka ma `aria-hidden="true"`.
- Kroki, tekst wsparcia, H2 i lead bez zmian. W `#contact` nie może zostać link do gołego `/en/register`.

Etykieta łamie się najpierw przed nawiasem. Zewnętrzny `span` jest konieczny, bo `.cta-btn` to flex z `gap`:

```tsx
<span>
  Start free <span className="final-cta-offer">($0 · $5 GitHub credits)</span>
</span>
```

### Układ

| Szerokość | Start in 2 minutes | Panel |
|---|---|---|
| ≥1280 | 3 kroki + CTA po prawej | 3 akcje w rzędzie |
| 1024–1279 | 3 kroki w rzędzie, **CTA pod nimi, do lewej** | 3 akcje w rzędzie |
| 480–1023 | kroki w kolumnie, CTA na całą szerokość | zawijanie, Primary pierwszy |
| <480 | jak wyżej, etykieta może mieć 2 linie | pionowo, 100%, Primary na górze |

## 5. Wymagany CSS

Dłuższa etykieta psuje dwa miejsca. Przy 1024px kroki ściskają się do 150px (5 linii), a na telefonach tekst przycisku łamie się na 2 linie przy `line-height: 1` i bez wyśrodkowania w panelu. Na koniec `src/styles/sections-flow.css` (importowany po `sections.css`):

```css
.final-cta-offer {
  white-space: nowrap;
}

@media (min-width: 1024px) and (max-width: 1279px) {
  .start-steps-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .start-steps .cta-btn {
    justify-self: start;
  }
}

@media (max-width: 479px) {
  .section-final-cta .cta-btn {
    padding: var(--space-12) var(--space-16);
    line-height: 1.25;
    text-align: center;
  }
}
```

Reguły globalnego `.cta-btn` i tabeli pozostają nietknięte.

## 6. Stany i dostępność

| Stan | Kontrakt |
|---|---|
| Loading / Empty / Error | Nie dotyczy: treść statyczna, bez pobierania danych. Stany formularza należą do istniejącego `ContactModal` i pozostają bez zmian. |
| Populated / Overflow | Długie nagłówki i etykiety zawijają się; brak poziomego scrolla od 320px. |
| Hover / Active / Focus | Istniejące style `.cta-btn`, `.cta-btn-secondary` i globalny `:focus-visible`. Cele dotykowe ≥44px. |
| Modal | `Escape` zamyka, fokus wraca na przycisk; `aria-haspopup="dialog"` zostaje. |
| Reduced motion / forced colors | Obecne reguły bez zmian. |

Zachować `th[scope]`, `<caption>` i `data-label`.

## 7. Kryteria odbioru wizualnego

Viewporty 375, 768, 1024, 1440 w Light i Dark:

1. `#comparison`: 5 kolumn, 12 wierszy w kolejności z §2; `thead` i `data-label` z nową nazwą kolumny.
2. `document.documentElement.scrollWidth` nie przekracza szerokości viewportu; żaden tekst nie jest ucięty ani nałożony.
3. `#shift`: karty mają 4 i 5 punktów; punkt o VS Code jest ostatni.
4. `#contact`: oba Primary prowadzą do `https://panel.asyncode.ai/en/register?plan=free`; na 375px etykieta jest wyśrodkowana, a nawias w całości w jednej linii.
5. „Book a live demo” otwiera modal `live-demo`, „Contact us” modal `general`.
6. Brak błędów w konsoli.

Asercje do aktualizacji: `tests/landing-page-ui.test.tsx` (nagłówki, wiersze, `data-label`, oba CTA) i `tests/page-architecture.test.tsx` (CTA onboardingu).
