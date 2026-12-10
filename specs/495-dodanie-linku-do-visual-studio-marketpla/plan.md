# Plan: Visual Studio Marketplace Link & VS Code Extension Install Strip

## Reuse & Blast Radius (Code Graph)
- **Reuse**: `src/constants/navigation.ts` (canonical external URLs), `src/components/icons/StrokeIcon.tsx` (18 consumers — external-link & copy/check stroke icons), `src/constants/vscodeWorkflow.tsx` (section copy), `src/styles/vscode-workflow.css` (token-only CSS).
- **Blast Radius**:
  - `src/constants/navigation.ts` (7 consumers) — additive export only (`VSCODE_MARKETPLACE_URL`), zero breaking changes.
  - `src/components/Footer.tsx` (used by `src/App.tsx`, `src/pages/LegalPage.tsx`) — keep `.footer-nav`, `.footer-legal`, and `.footer-socials` untouched to preserve strict assertions in `tests/landing-page-ui.test.tsx`.
  - `src/components/VsCodeWorkflow.tsx` — keep `.vscode-cards`, `.vscode-cta-bar`, zero `[style]`, zero `h4`–`h6` to preserve `tests/vscode-workflow.test.tsx`.

## Files & Before -> After Contract
1. `src/constants/navigation.ts`:
   - **After**: Export `VSCODE_MARKETPLACE_URL = 'https://marketplace.visualstudio.com/items?itemName=asyncode.asyncode-vscode'`.
2. `src/constants/vscodeWorkflow.tsx`:
   - **After**: Export `VSCODE_EXTENSION_ID`, `VSCODE_INSTALL_COMMAND`, `VSCODE_MARKETPLACE_CTA_LABEL`, `VSCODE_INSTALL_HINT`.
3. `src/components/VsCodeWorkflow.tsx` + `src/styles/vscode-workflow.css`:
   - **Before**: `<header className="vscode-header">` ends with `.vscode-lead`.
   - **After**: Render `.vscode-install-strip` directly after `.vscode-lead` with Marketplace `<a>` (`target="_blank" rel="noopener noreferrer"`), install hint + `<code>ext install asyncode.asyncode-vscode</code>`, and Copy `<button>` using `useState` + `navigator.clipboard?.writeText` (cleaned up on unmount). Style with token-only rules + responsive rules for `<= 639px` / `<= 480px` and `prefers-reduced-motion`.
4. `src/components/Footer.tsx` + `src/styles/sections.css`:
   - **Before**: `.footer-top` renders `.footer-brand`, `.footer-nav`, and conditional `.footer-socials`.
   - **After**: Render `<a className="footer-marketplace-link" href={VSCODE_MARKETPLACE_URL} target="_blank" rel="noopener noreferrer">` with `StrokeIcon` and label `VS Code Extension` inside `.footer-top` after `.footer-nav`. Add minimal token-based `.footer-marketplace-link` styles alongside `.footer-nav-link` in `src/styles/sections.css`.
5. `tests/vscode-workflow.test.tsx` & `tests/landing-page-ui.test.tsx`:
   - **After**: Add assertions for Marketplace `href`, `target="_blank"`, `rel="noopener noreferrer"`, install command text, Copy button state transition, and footer Marketplace link presence while keeping all existing tests green.
