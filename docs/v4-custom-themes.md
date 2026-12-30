# Learning Cards V7 — customizable interface themes (plan)

Owner direction, 28 December 2026. Deferred V7 after the earlier product stages; AI is V8. Historical filename retained; see [product roadmap](product-roadmap.md). Not part of current implementation. MVP retains system/light/dark appearance; this future stage extends visual appearance rather than study categories.

## User-facing functionality

- Built-in themes: System, Light, Dark, plus coherent preset palettes (for example Forest / green, Ocean / blue, Warm Paper, Graphite). Actual names and palettes will be agreed before implementation.
- Settings → Appearance: preview presets on sample Home, Library and study screens, choose a theme, and explicitly apply or cancel. Provide Restore default.
- Custom themes: start from a valid light/dark preset and adjust accent, background, surface/card and text colors using color picker/hex input with immediate preview. Save a named theme locally, edit, duplicate, switch and delete custom themes. Respect OS-selected light/dark when using System. Optional independent light/dark variants, theme import/export are later enhancements, not required for the initial version.
- Support content readability, buttons, error/success/focus states, code highlighting and status contrast. Do not rely on color alone; enforce accessible foreground/background contrast (WCAG AA for the relevant text/control), allow large text, offer automatic correction or warning before applying inaccessible combinations. Always allow returning to a safe default.
- No paid features, internet or backend required for local customization. Current study data, CSV, scheduling and future AI state remain independent.

## Architecture and tests

Reuse the existing appearance provider and design-token abstraction; extend semantic tokens (background, surface, text, muted, accent, accentText, border, success/error, focus) rather than hardcode per-screen palette values. Theme definition has stable ID, version, name, mode and validated token values; persist selected ID and custom themes locally via the existing settings/data layer. Support migration/version fallback and corrupted/unknown theme recovery. If later sharing themes, use a strictly validated versioned data format, no arbitrary remote assets/scripts/CSS.

Acceptance: preset and custom preview/apply/cancel; selection and palettes persist across restarts; all available screens and accessibility states reflect tokens; light/dark/system behavior and reset verified; invalid/custom low-contrast values are handled; normal offline operation continues. QA verifies real screens; Designer reviews contrast/consistency; Pentester checks safe parsing/import if implemented. PM assigns stage only after user approval; do not change current MVP scope.
