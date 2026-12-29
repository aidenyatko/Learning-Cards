# LC-002 — MVP interface

The owner approved a minimalist MVP interface with four bottom tabs. The UI/UX Designer proposed the details below. Branding and visual polish are deferred.

## Navigation

The four bottom tabs appear in the following order from left to right.

| Tab | Purpose |
| --- | --- |
| Главная | Reviews and study programs. When there are no cards, show the heading «Начните с первой карточки» and a button to open the library. |
| Библиотека | Topics and cards. Starting with LC-003, users can create topics in the editor. |
| Статистика | Study results. Show an empty state until the first attempt. |
| Настройки | Theme selection. The app preserves the choice across restarts. |

Card and study program editors and study sessions open full screen. Starting with LC-005, import and export are accessible from the library and settings. Show actions only as they are implemented.

## Appearance and accessibility

Offer system, light and dark modes. System mode follows the device theme.

| Element | Light theme | Dark theme |
| --- | --- | --- |
| Background | #F8FAFC | #101318 |
| Surface | #FFFFFF | #1B2029 |
| Text | #172033 | #F1F5F9 |
| Accent | #17499B | #93BBFF |
| Accent button text | #FFFFFF | #102A52 |

Use 16 dp screen margins and a 12 dp corner radius. Set headings to 24 sp and body text to 16 sp. Touch targets must be at least 48 × 48 dp. TalkBack must clearly communicate each element's purpose, the selected tab and the current appearance mode.


## Approved MVP visual reference

The owner approved the schematic Apple / Notion Minimal mockup. See [MVP visual acceptance gate](mvp-design-acceptance.md) for mandatory criteria and the original reference. Designer acceptance includes geometry checks and comparison of actual Android screenshots. Further visual polish belongs to V2.
