Wdrożyłem rozwiązanie dla zadania „Redesign sekcji 3 (audytowalny pipeline): nowy motyw, boxy i lepsza prezentacja korzyści”:

### Co zostało naprawione i dodane

1. **Dane sekcji audytowalnego pipeline'u (copy, typy i ikony)** (`src/constants/auditPipeline.tsx`)

   - Zdefiniowano niemutowalne typy danych `AuditArtifactKind` (`'code' | 'text'`), `AuditArtifact` oraz `AuditPipelineStep` ze wszystkimi polami oznaczonymi jako `readonly`.

   - Dodano stałe konfiguracyjne `AUDIT_PIPELINE_MIN_STEPS = 3` i `AUDIT_PIPELINE_MAX_STEPS = 5` oraz tablicę `AUDIT_PIPELINE_STEPS` zawierającą 4 punkty kontrolne (`plan-on-record`, `independent-review`, `visible-changes`, `full-trail`) z tytułami, opisami, artefaktami oraz ikonami SVG (jako fragmenty JSX dla `<StrokeIcon>`) zgodnie ze specyfikacją `spec.md` §4 oraz `plan.md` §2.1.

2. **Tokeny motywu `--audit-*`** (`src/styles/tokens.css`)

   - Dodano sekcję komentarza `/* ── Sekcja 3: audit rail ── */` w `:root` (motyw ciemny) oraz `:root[data-theme='light']` (motyw jasny) z 8 zmiennymi CSS: `--audit-grid-line`, `--audit-glow`, `--audit-rail`, `--audit-node-bg`, `--audit-node-ring`, `--audit-node-halo`, `--audit-node-icon` oraz `--audit-pulse`.

   - Zastosowano wyłącznie wartości `rgba(...)` oraz dozwolone kolory hex z palety projektu (`#09090b`, `#ffffff`, `#2f5bff`) zgodnie z tabelą w `spec.md` §5.3.
