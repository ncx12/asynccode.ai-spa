# Spec: Visual Studio Marketplace Link & VS Code Extension Install Strip

**Branch**: `495-dodanie-linku-do-visual-studio-marketpla` | **Complexity**: LOW | **UI Scope**: YES

## Problem
Visitors on `asyncode.ai` see the VS Code extension showcase in `#vscode`, but have no direct link to install the official extension from Visual Studio Marketplace (`https://marketplace.visualstudio.com/items?itemName=asyncode.asyncode-vscode`) and no quick install instruction. The footer also lacks a persistent link to the Marketplace listing.

## Requirements & Business Invariants
- **FR-001 (Canonical URL)**: Define `VSCODE_MARKETPLACE_URL = 'https://marketplace.visualstudio.com/items?itemName=asyncode.asyncode-vscode'` once in `src/constants/navigation.ts` and reuse it in both `#vscode` and `Footer`.
- **FR-002 (`#vscode` Install Strip)**: In `VsCodeWorkflow` (`section#vscode`), render a compact install strip directly below `.vscode-lead` (inside `.vscode-header`, above `VsCodeCinemaShowcase`) containing:
  1. Direct external link (`Install from VS Code Marketplace`) to `VSCODE_MARKETPLACE_URL` with `target="_blank"` and `rel="noopener noreferrer"`.
  2. Concise English install instruction (`Or press Cmd+P / Ctrl+P in VS Code and run:`) with `<code>ext install asyncode.asyncode-vscode</code>` and a copy-to-clipboard button (`Copy` -> `Copied` live feedback via `aria-live="polite"`, safe no-op fallback if `navigator.clipboard` is unavailable).
  3. Zero changes to the 6 capability cards (FR #93) and existing `.vscode-cta-bar` CTAs (`Start free ($0)`, `Book a live demo`).
- **FR-003 (Footer Link)**: In `Footer`, render a discreet external link (`VS Code Extension`) to `VSCODE_MARKETPLACE_URL` with `target="_blank"` and `rel="noopener noreferrer"` inside `.footer-top` (outside `.footer-nav`, `.footer-legal`, and `.footer-socials` so existing navigation/legal/social contracts remain unchanged).
- **FR-004 (Design, Accessibility & Theme Invariants)**:
  - All user-facing copy in English, consistent with landing page tone.
  - Zero inline `style` attributes and zero `h4`–`h6` headings inside `#vscode`.
  - Styles in `src/styles/vscode-workflow.css` use exclusively `var(--color-*)` / `var(--space-*)` tokens (no hex colors, no `rgb()`/`rgba()`, no `overflow-x: hidden|clip`), supporting both Dark and Light themes automatically via `html[data-theme]`.
  - Accessible focus-visible outlines, `>= 44px` touch targets, and clean wrapping on mobile (`<= 639px`, `<= 480px`) and desktop.

## Concrete QA Scenarios (Manual Visual Checklist)
1. Desktop & Mobile (`375px`, `768px`, `1280px`) in `#vscode`: Marketplace link and `ext install asyncode.asyncode-vscode` command with Copy button are readable, aligned, and never overflow horizontally.
2. Click Copy button: copies `ext install asyncode.asyncode-vscode` and briefly displays `Copied`.
3. Light & Dark theme toggle: install strip and footer Marketplace link maintain legible contrast and hover/focus states.
4. Footer on landing page and `/terms`: `VS Code Extension` link is visible, discreet, and opens Marketplace in a new tab.
