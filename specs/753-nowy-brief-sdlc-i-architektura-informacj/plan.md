# Plan: Nowy brief SDLC i architektura informacji strony

## 1. Co pokazała analiza (Code Graph i repozytorium)

- `src/constants/navigation.ts`: jedyne źródło `NAV_LINKS` (`NavLinkItem { href, label, sectionIds }`). Korzystają z niego `src/App.tsx` (topbar + `NAV_SECTION_IDS` dla `useActiveSection`) i `src/components/Footer.tsx` (`.footer-nav`). Zmiana tablicy automatycznie trafia do obu miejsc, więc kodu konsumentów nie trzeba ruszać.
- `src/App.tsx` (~200 linii, nie jest God Object): `<main>` składa 12 komponentów sekcji. Każdy z nich sam nadaje sobie `id` (`VsCodeWorkflow` przez `VSCODE_SECTION_ID = 'vscode'`, `AiAssistantShowcase` → `ai-assistant`).
- `src/hooks/useActiveSection.ts`: przy kilku przecinających się sekcjach wybiera pierwszą według kolejności `ids`. Nowa kolejność `NAV_SECTION_IDS` = `vscode, ai-assistant, how, quality, cost-control, telemetry, proof, comparison, pricing, contact` (10 elementów) jest zgodna z kolejnością w DOM po zamianie.
- CSS: nie ma selektorów rodzeństwa zależnych od kolejności sekcji (`section + section`). Sekcje `.section-vscode` i `.section-ai-assistant` są samodzielne, więc zamiana jest bezpieczna technicznie. Wizualne przejścia tła są w checkliście ręcznego QA w spec.md.
- `docs/landing-page-brief.md`: nieaktualny w punktach wymienionych w spec §1 (nawigacja, H1, ceny, sekcje USP/Use cases, livechat).
- Fakty do briefu wzięte ze źródeł w kodzie, nie wymyślone: `src/components/Hero.tsx` (H1, CTA, `HERO_VALUE_ITEMS`), `src/constants/vscodeWorkflow.tsx` (Web/VS Code/MCP, Code Wiki, `@sfaas/mcp-server` z 7 narzędziami), `src/constants/pricing.ts` (Free $0 / Starter $29 / Team $149 / Agency $399 / Enterprise), `src/constants/howItWorks.tsx` (4 etapy), `src/constants/costControl.tsx` (tiery 1–10), `src/components/Comparison.tsx`, `src/lib/chatwoot.ts`.

## 2. Promień rażenia (blast radius)

| Zmiana | Konsumenci | Testy do aktualizacji |
|---|---|---|
| `NAV_LINKS` | `App.tsx`, `Footer.tsx`, `LegalPage` (przez Footer, prefiks `/`) | `tests/topbar-navigation.test.tsx` (aktywny link `#vscode` → etykieta `Engineers & Agents`; observed ids → 10 w nowej kolejności; przypadek „#how + #cost-control” → aktywny `#ai-assistant` / `Closed SDLC`), `tests/landing-page-ui.test.tsx` (L171–181: asercja `a[href="#how"]` `How it works` → `a[href="#ai-assistant"]` `Closed SDLC`; sąsiad `Pricing` dalej `#comparison`). Pozostałe testy (`legal-pages`, `contact-modal`, `vscode-workflow`) używają `NAV_LINKS` dynamicznie lub wcale go nie dotyczą, więc wystarczy uruchomić je dla regresji. |
| Kolejność w `<main>` | brak (nic nie importuje `App` poza `main.tsx`) | `tests/page-architecture.test.tsx` L34, `tests/landing-page-ui.test.tsx` L97–111 (ids) i L138–150 (kolejność H2: H2 VS Code przed H2 AI Assistant) |
| `docs/landing-page-brief.md` | agenci (czytają go) | nowy test spójności docs ↔ `NAV_LINKS` |

## 3. Drabinka decyzji (reuse-first)

1. Potrzebne? Tak, FR-001…FR-004.
2. Co już istnieje? `NAV_LINKS`, `sectionIds` (pozwala jednemu linkowi objąć kilka sekcji, np. `Closed SDLC` = `ai-assistant` + `how`), `useActiveSection`, istniejące `id` sekcji. **Nie dodajemy nowych sekcji, `id` ani komponentów.** Filary P3/P5 („Code Health”, „Utrzymanie”) mapujemy na istniejące sekcje (`how`, `quality`, `telemetry`).
3–4. Żadnych nowych zależności. Test spójności docs korzysta z `node:fs`, jak `tests/page-architecture.test.tsx`.
5. Nowy kod: tylko dane (tablica) i zamiana dwóch linii JSX.

## 4. Projekt rozwiązania

### 4.1 `src/constants/navigation.ts`
```ts
export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#vscode', label: 'Engineers & Agents', sectionIds: ['vscode'] },
  { href: '#ai-assistant', label: 'Closed SDLC', sectionIds: ['ai-assistant', 'how'] },
  { href: '#quality', label: 'Quality & Cost', sectionIds: ['quality', 'cost-control'] },
  { href: '#telemetry', label: 'Telemetry & Proof', sectionIds: ['telemetry', 'proof'] },
  { href: '#comparison', label: 'Comparison', sectionIds: ['comparison'] },
  { href: '#pricing', label: 'Pricing', sectionIds: ['pricing'] },
  { href: '#contact', label: 'Contact', sectionIds: ['contact'] },
];
```
Uzasadnienie: zostaje 7 pozycji, więc szerokość topbaru się nie zmienia. `Engineers & Agents` ma długość zbliżoną do obecnego `VS Code & MCP` + `How it works`. Link `Closed SDLC` prowadzi do początku cyklu (Intake).

### 4.2 `src/App.tsx`
W `<main>` zamienić miejscami `<AiAssistantShowcase />` i `<VsCodeWorkflow />`:
`Hero, TheShift, VsCodeWorkflow, AiAssistantShowcase, HowItWorks, QualityGate, AdaptiveCostEngine, ProductVisuals, RealProof, Comparison, Pricing, FinalCta`.

### 4.3 `docs/landing-page-brief.md` (pełne przepisanie)
Struktura (EN, nagłówek `Last updated` zaktualizowany):
1. **Brand Essence & Positioning**: kategoria „Closed-loop SDLC platform for engineers and AI agents”. Teza, 5 filarów P1–P5 (każdy z mechanizmami z kodu), diagram cyklu `Intake → Spec/UI → Implementation → Quality Gate → Preview → Merge → Maintenance` z mapowaniem kroków na kotwice. ICP i Tone of Voice zostają, z drobną aktualizacją (multi-repo agencies).
2. **Visual & UX Direction**: zostaje, z poprawkami faktów (logo, hero, theme toggle, light mode). Livechat placeholder → Chatwoot ładowany dopiero po zgodzie na cookies.
3. **Information Architecture**: tabela 12 sekcji (spec §4) i tabela `NAV_LINKS` (spec §5), opis `sectionIds`/scroll-spy, reguła „każdy `href="#…"` musi trafiać w istniejące `id`”.
4. **Section-by-section copy** w kolejności §4, zsynchronizowane z komponentami: Hero (H1 `Stay in the engineering flow. Multiple remotes, from one place.`, CTA `Start free and get $5 AI credits` / `Explore VS Code Extension` / `Book a live demo`), Shift, VS Code & MCP, AI Assistant (Single FR / Full PRD), How it works (4 etapy + Factory Constitutions), Quality Gate, Cost Control, Telemetry (Time Points, AI Telemetry Analyst), Real Proof, Comparison (+ use cases), Pricing (realne ceny), Final CTA (`Start in 2 minutes`), Footer.
5. **Factual Guardrails**: ceny tylko z `src/constants/pricing.ts`. Zakaz wymyślonych metryk, logo i opinii. „Maintenance/Code Health” tylko przez istniejące mechanizmy (Code Graph, Code Wiki, Constitutions, Test Gate, Cross-Model Review, Time Points, AI Telemetry Analyst). Monochrom z wyjątkami brandowymi.
6. **Marketing Roadmap**: istniejący blok PRD-chains zostaje, z kotwicami poprawionymi na aktualne.

Przy przepisywaniu Developer weryfikuje każdy cytowany tekst UI w odpowiednim pliku źródłowym (copy w briefie ma być równe renderowanemu, a nie „aspiracyjne”).

### 4.4 Testy
- Zaktualizować oczekiwania w 3 istniejących plikach testów (tabela §2).
- Dodać do `tests/page-architecture.test.tsx` test spójności: czyta `docs/landing-page-brief.md` i dla każdego elementu `NAV_LINKS` sprawdza, że brief zawiera `` `label` `` i `` `href` ``. Sprawdza też, że brief zawiera każde `id` z kanonicznej kolejności sekcji.

## 5. Ryzyka

- Testy z „twardo zakodowanymi” etykietami lub kolejnością. Mitigacja: ich lista jest w §2. Po zmianach uruchomić cały `vitest`.
- Ciągłość wizualna tła po zamianie sekcji: checklista ręcznego QA w spec §8 i audyt w etapie `visual_ui_review`.

## Role Complexity
- Architect: 4/10 — mapowanie filarów na istniejące sekcje i wybór minimalnej zmiany IA (jedna zamiana, `sectionIds`) bez nowych komponentów.
- Designer: 2/10 — brak nowego UI; tylko kontrola długości etykiet nawigacji i przejść tła po zamianie dwóch sekcji.
- Reviewer: 3/10 — ryzyko ogranicza się do uszkodzonych kotwic, testów zależnych od kolejności i zgodności faktów w briefie z kodem.
- Developer: 3/10 — duże przepisanie dokumentu + kosmetyczna zmiana danych i JSX + aktualizacja asercji testów.
