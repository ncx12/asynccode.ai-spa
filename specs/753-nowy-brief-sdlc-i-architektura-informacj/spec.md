# Spec: Nowy brief SDLC i architektura informacji strony (docs + nawigacja)

**Feature branch:** `753-nowy-brief-sdlc-i-architektura-informacj`
**Typ:** dokumentacja produktowa + architektura informacji (nawigacja, kolejność sekcji). Bez nowych sekcji i komponentów.

## 1. Kontekst i problem

Kanoniczny brief `docs/landing-page-brief.md` jest nieaktualny i w kilku miejscach przeczy temu, co dziś renderuje strona:

- Section 0 opisuje nawigację `How it works · Capabilities · Pricing · Comparison · Use cases` i CTA `Book a live demo`. Faktyczny kod to 7 linków z `src/constants/navigation.ts` (`How it works`, `VS Code & MCP`, `Quality & Cost`, `Telemetry & Proof`, `Comparison`, `Pricing`, `Contact`) i CTA `Start free` (`PANEL_REGISTER_FREE_URL`).
- Hero w briefie (`Stop babysitting AI in your IDE…`) różni się od H1 w kodzie (`Stay in the engineering flow. Multiple remotes, from one place.`).
- Pricing w briefie to `Price TBA` / `Custom`, a guardrail nr 1 zabrania cen liczbowych. Strona pokazuje plany Free `$0`, Starter `$29`, Team `$149`, Agency `$399` + Enterprise (`src/constants/pricing.ts`).
- Brief opisuje nieistniejące sekcje (`USP` grid, `Use cases` jako osobna sekcja) i „Livechat placeholder”. W kodzie jest Chatwoot aktywowany po zgodzie na cookies (`src/lib/chatwoot.ts`, `CookieConsentBanner`).
- Brakuje nowego pozycjonowania: **asyncode.ai jako platforma zamkniętego SDLC**.

Kolejność sekcji w `src/App.tsx` (`hero → shift → ai-assistant → vscode → how → quality → cost-control → telemetry → proof → comparison → pricing → contact`) też nie prowadzi narracji SDLC. Intake (`ai-assistant`) jest oddzielony od reszty cyklu (`how`) sekcją `vscode`.

## 2. Nowe pozycjonowanie (5 filarów)

| # | Filar | Na czym się opiera (dostarczone możliwości) | Sekcja / kotwica |
|---|---|---|---|
| P1 | **Inżynier + agenci (Web + VS Code + MCP)** | Panel Web dla PO/klienta, rozszerzenie VS Code (Virtual Diff, File-Collision Radar, Multi-Project, Code Wiki), `@sfaas/mcp-server` (7 narzędzi stdio) | `#vscode` |
| P2 | **Multiprojektowość** | Wiele repozytoriów GitHub/GitLab/lokalnych z jednego miejsca, izolacja organizacji i projektów, RBAC | `#hero`, `#vscode`, `#pricing` (limity projektów) |
| P3 | **Szybkość dostarczania** | Izolowane `git worktree`, równoległe fale (DAG: niezależne moduły równolegle, zależne kroki `depends_on` w kolejce), adaptacyjny routing modeli (10-stopniowa skala złożoności, Claude/OpenAI/Gemini, KV-Cache, limit 2 pętli) | `#how`, `#cost-control` |
| P4 | **Zamknięty cykl SDLC** | Intake → Spec/UI → Implementacja → Quality Gate → Preview → Merge → Utrzymanie | `#ai-assistant` → `#how` → `#quality` → (`#how` krok 04: preview `*.asyncode.dev` + merge) → `#telemetry` |
| P5 | **Code Health** | Code Graph + blast radius, Code Wiki, Factory Constitutions (SOLID/DRY/KISS/Zero Placeholder), Deterministic Code Test Gate, Cross-Model Review, Time Points, AI Telemetry Analyst | `#how`, `#quality`, `#telemetry` |

„Utrzymanie” i „Code Health” w copy wolno opisywać tylko tymi istniejącymi mechanizmami. Nie wolno obiecywać automatycznego skanowania długu technicznego, harmonogramów refaktoryzacji ani metryk, których system nie ma.

## 3. User Stories

### US1 — Kanoniczny brief zgodny z nowym pozycjonowaniem i z kodem (P1)
Jako agent (Architect/Designer/Developer/Reviewer) czytam `docs/landing-page-brief.md` i dostaję jedno, niesprzeczne źródło prawdy: 5 filarów, docelową kolejność sekcji z kotwicami, nawigację i aktualne fakty (H1, CTA, ceny, Chatwoot).

**Kryteria akceptacji**
- Brief ma sekcję pozycjonowania z 5 filarami P1–P5 i diagramem cyklu `Intake → Spec/UI → Implementation → Quality Gate → Preview → Merge → Maintenance`.
- Brief ma tabelę „Information Architecture”: kolejność 12 sekcji `<main>` z `id`, rolą w narracji i przypisanym filarem. Jest identyczna z §4 tej specyfikacji.
- Section 0 briefu wymienia dokładnie te same `label` + `href` co `NAV_LINKS` (§5).
- Nie zostaje żadna sprzeczność z kodem: ceny liczbowe zgodne z `src/constants/pricing.ts`; guardrail o cenach przepisany na „ceny tylko z `src/constants/pricing.ts`, żadnych wymyślonych metryk”; usunięte opisy `USP`, osobnej sekcji `Use cases` i „Livechat placeholder” (zastąpione Chatwootem po zgodzie na cookies). Hero i CTA odpowiadają `src/components/Hero.tsx`.

### US2 — Nawigacja i kolejność sekcji zgodne z nową IA (P1)
Jako odwiedzający widzę w topbarze i stopce linki, które prowadzą przez narrację „inżynier + agenci → zamknięty SDLC → jakość i koszt → dowód → porównanie → cennik → kontakt”. Żadna kotwica nie jest uszkodzona.

**Kryteria akceptacji**
- `main > section` renderuje się w kolejności z §4.
- `NAV_LINKS` jest równe §5. Topbar i stopka (`.topbar-nav`, `.footer-nav`) renderują te same pozycje (bez zmian w `Footer.tsx`).
- Każdy `a[href^="#"]` wskazuje istniejące `id`, a `id` są unikalne (istniejące testy `tests/page-architecture.test.tsx`, `tests/landing-page-ui.test.tsx`).
- Scroll-spy (`useActiveSection`) podświetla `Engineers & Agents` dla `#vscode` i `Closed SDLC` dla `#ai-assistant` oraz `#how`.
- Topbar dalej ma 7 linków (nie rośnie szerokość nawigacji w zakresie `1024–1279px`).

## 4. Docelowa kolejność sekcji (`<main>`)

| # | `id` | Komponent | Rola w narracji | Filar |
|---|---|---|---|---|
| 1 | `hero` | `Hero` | Obietnica: jeden inżynier, wiele repozytoriów, Web + VS Code + MCP | P1, P2 |
| 2 | `shift` | `TheShift` | Dlaczego synchroniczne copiloty mają sufit | P3 |
| 3 | `vscode` | `VsCodeWorkflow` | Współpraca PO (Web) ↔ inżynier (VS Code) ↔ agenci (MCP), multi-project | P1, P2 |
| 4 | `ai-assistant` | `AiAssistantShowcase` | **SDLC 1 – Intake**: pojedynczy FR lub pełny PRD → łańcuch PR | P4 |
| 5 | `how` | `HowItWorks` | **SDLC 2–3 + Preview/Merge**: Spec/UI → równoległa implementacja w worktrees → preview i merge | P3, P4, P5 |
| 6 | `quality` | `QualityGate` | **SDLC 4 – Quality Gate**: deterministyczne testy + cross-model review | P4, P5 |
| 7 | `cost-control` | `AdaptiveCostEngine` | Szybkość i koszt: adaptacyjny routing modeli | P3 |
| 8 | `telemetry` | `ProductVisuals` | **SDLC 7 – Utrzymanie / Code Health**: telemetria, Time Points, AI Telemetry Analyst | P5 |
| 9 | `proof` | `RealProof` | Dowód: asyncode.ai zbudowane w 1 dzień | — |
| 10 | `comparison` | `Comparison` | Porównanie z innymi narzędziami + use cases (podsekcja) | — |
| 11 | `pricing` | `Pricing` | Plany | P2 |
| 12 | `contact` | `FinalCta` | Start / demo | — |

Jedyna zmiana kolejności względem obecnej: `vscode` przechodzi przed `ai-assistant`. Dzięki temu Intake otwiera nieprzerwany blok SDLC (`ai-assistant → how → quality`).

## 5. Docelowe `NAV_LINKS`

| # | `label` | `href` | `sectionIds` |
|---|---|---|---|
| 1 | `Engineers & Agents` | `#vscode` | `['vscode']` |
| 2 | `Closed SDLC` | `#ai-assistant` | `['ai-assistant', 'how']` |
| 3 | `Quality & Cost` | `#quality` | `['quality', 'cost-control']` |
| 4 | `Telemetry & Proof` | `#telemetry` | `['telemetry', 'proof']` |
| 5 | `Comparison` | `#comparison` | `['comparison']` |
| 6 | `Pricing` | `#pricing` | `['pricing']` |
| 7 | `Contact` | `#contact` | `['contact']` |

Pozostałe linki wewnętrzne zostają bez zmian i są nadal poprawne: CTA w Hero `#vscode` i `#contact`, skip-link `#hero`, `#how` w treści. Zmiana nie usuwa ani nie zmienia żadnego `id` sekcji.

## 6. Wymagania funkcjonalne

- **FR-001**: `docs/landing-page-brief.md` przepisany zgodnie z US1. Struktura: Brand & Positioning (5 filarów + cykl SDLC) → Visual/UX direction (zaktualizowane) → Information Architecture (tabela §4 + nawigacja §5) → copy sekcja po sekcji w kolejności §4, zgodne z aktualnymi komponentami → Factual Guardrails (zaktualizowane) → roadmap. Cały brief po angielsku, jak dotąd. Blok PL copy porównania może zostać.
- **FR-002**: `src/constants/navigation.ts` → `NAV_LINKS` równe §5. Interfejs `NavLinkItem` bez zmian.
- **FR-003**: `src/App.tsx` → w `<main>` `<VsCodeWorkflow />` renderowany przed `<AiAssistantShowcase />`. Pozostała kolejność bez zmian.
- **FR-004**: Testy regresji zaktualizowane do nowej IA (kolejność sekcji, kolejność H2, etykiety i aktywne linki scroll-spy, liczba obserwowanych sekcji = 10). Lekki test spójności docs ↔ kod: każdy `href` i `label` z `NAV_LINKS` występuje w `docs/landing-page-brief.md`.

## 7. Poza zakresem

Nowe sekcje i komponenty, zmiany copy w komponentach (Hero, VS Code, How it works itd.), zmiany CSS i tokenów, zmiany w `Footer.tsx`, `useActiveSection`, backendzie.

## 8. Checklista ręcznego QA (dla człowieka, nie dla Developera)

- Desktop ≥1280px i zakres 1024–1279px: 7 linków topbaru mieści się w jednej linii, a `Engineers & Agents` nie zawija się.
- Mobile 375px: menu otwiera się, kliknięcie `Closed SDLC` przewija do sekcji AI Assistant i zamyka menu.
- Przejście tła `shift → vscode` oraz `vscode → ai-assistant` po zamianie kolejności nie ma widocznych „szwów” w motywie ciemnym i jasnym.
- Podczas przewijania przez AI Assistant i How it works podświetla się `Closed SDLC`.
