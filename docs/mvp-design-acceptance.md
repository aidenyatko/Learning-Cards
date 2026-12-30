# MVP approved visual reference and UI/UX acceptance gate

## Current MVP visual and localization acceptance

LC-006e Settings regression: capture the short page with the credit above the tab bar. Reduce available height or enlarge the system font until scrolling is required. Scroll to the end and back. Confirm the credit follows the final control, moves with content and clears navigation and safe areas. Check taps, text wrapping, alignment and contrast across both themes and EN/UK/RU. Record viewport, font scale and screenshots. Restore device settings after testing.
In both light/dark modes and EN/UK/RU, verify cold splash composition (logo, app name, exact `by Aidenyatko`), approximately 1.5-second minimum display and no delay on ordinary resume. Credit also appears only at the bottom of Settings/about, never on the study summary or other screens. Use the approved MVP style and provisional branding; V3 glassmorphism is deferred. Verify locale follows supported device language or English fallback at first launch, persistent manual switch, all labels/help/error/accessibility localization and unchanged stored content. Verify distinct dropdown labels/chevrons in the Start session modal, no tags in UI/search, and visible offline import example/help. Do not claim a visual pass without the actual Android screenshots.

On 28.12.2026 the owner approved the Apple / Notion Minimal mockup as the MVP reference. Never substitute another style without approval. Reserve more expressive visual polish for [V2](v2-visual-polish.md).

**Original** [approved mockup (Главная, Библиотека, Повторение)](design-reference/mvp-apple-notion.png).
The mockup is schematic. Numbers, example cards and labels are illustrative data. Follow [ui-design.md](ui-design.md) and project requirements for the four tabs and behavior. Verify light and dark themes separately. Use the approved structure and existing semantic colors in dark mode without copying the white background.

## Mandatory UI/UX Designer review

PM includes this checklist in every UI task's acceptance criteria. The Designer compares actual Android screenshots of the built app with the reference. Mark BLOCKED if screenshots are missing and N/A if the UI is unchanged.

- Use one token-based spacing grid (8 dp base step, 4 dp half step for fine details), a 16 dp horizontal margin and equal margins for adjacent blocks. Align axes, headings, text lines, centers and baselines. Reject arbitrary 1–3 dp offsets, unequal spacing and skewed icons or cards unless justified by a documented optical correction.
- Maintain hierarchy with consistent typography at each level, coordinated component and icon sizes, 12 dp radii and consistent borders, contrast and accents. Verify geometric and optical alignment of text, icons and buttons. Require touch targets of at least 48 × 48 dp.
- Check responsiveness in dp, accounting for display density and safe areas. Check for clipping, overlap, horizontal overflow and crowding on compact screens and with enlarged system fonts. Long names, empty states, errors, nested categories and the keyboard must preserve the grid.
- Visually inspect navigation, overall rhythm, readability, contrast and interactive element sizes and positions in both themes. Check every changed screen, going beyond a single successful screenshot.
- Avoid requiring pixel-perfect reproduction of the illustration. Prioritize the agreed composition, measurable geometry, accessibility and actual MVP functionality.

The Designer sends PM and Programmer a short report per screen with screenshot/device size, reference comparison, specific issue (coordinates and measured versus expected spacing where possible), severity, proposed fix and PASS/FAIL/BLOCKED/N/A. The Programmer makes fixes and the Designer independently rechecks changed screens. PM rejects UI tasks with FAIL or BLOCKED and never reports PASS for an unperformed check.

- Owner addendum 30 December 2026: verify the exact understated `by Aidenyatko` credit on cold launch and at the bottom of Settings (or the equivalent settings/about area), in the RePixel style. Confirm absence on all other screens, consistent geometry, contrast, safe areas and no interference with controls in light/dark and compact layouts.
