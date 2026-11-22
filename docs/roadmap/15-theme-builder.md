# 15: Theme builder and settings page

Status: done (2026-11-20), build `2026.11.20-4fd026` or later. Sources: [psx-themebuilder.js](../../source/psx-themebuilder.js),
custom design in [psx-themes.js](../../source/psx-themes.js)

## What it does

Ctrl+K **Theme builder** (homepage or any classic page) opens a panel on the right:

| Section | Settings |
|---|---|
| Design | name; **Start from** a preset (Royal, Ocean, Aurora, Forest, Sunrise, Graphite) |
| Colours | accent; top bar left/right; banner left/right; sidebar top/bottom; page background (the other shades are worked out from these) |
| Logo and name | **Upload** an image (made at most 64 px high and kept inside the settings) or a logo address; logo width; brand text; badge (or from the node name, as now) |
| For everyone | everyone starts with this design (`theme: 'custom'`); users may switch design and navigation style (`showSwitchers`); navigation style (`mode`) |
| Features | on/off for smart search, error explainer, record timeline, right-hand panel (and open for new users), personal workspaces, fill from text, hover cards, new design on classic pages, tour builder, theme builder |

- Colours, logo and brand **show on the page at once** (this page only). Closing the builder puts the user's own design
  back. The draft is kept in this browser; **Reset** goes back to the published settings.
- **Copy PSX_CONFIG_JS** gives the **complete text** of the settings object: everything already published (tours,
  `weblib`, …) plus the changes. Paste it over the whole content of `PSX_CONFIG_JS`, save, clear the cache.
- Every `/` in the copied text is written as `\/` (the same in JavaScript), so PeopleSoft's minifier never sees `//`,
  not even inside a logo's data.
- `themeBuilder: false` hides the builder. Nothing is written to PeopleSoft; publishing needs access to `PSX_CONFIG_JS`.

## The custom design at run time

`customTheme: { name, accent, top1, top2, hero1, hero2, side1, side2, bg, logo, logoWidth }` in `PSX_CONFIG_JS` adds
one more design, listed first in the design switcher. `theme: 'custom'` makes it the default.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| Open, Start from Forest | page turns green at once (`--accent` #16794A) |
| Brand "Kyovera HR", badge "Self Service", accent #0E7C66, logo upload (generated 200×80 PNG) | top bar shows logo + "Kyovera HR · Self Service"; logo 75 px wide |
| Everyone uses it, no switching, tree navigation, panel open for new users | in the output |
| Copy output | 4,147 characters, **no `//`**, parses; `weblib` and published tours kept |
| Close | user's own design and brand back |
| Output published as PSX_CONFIG_JS (my session only), reload | homepage: custom design, tree navigation, "Kyovera HR · Self Service", no switcher; classic page: same design |
| Regression: 12 classic pages, stub, settings, kill switch | unchanged, no script errors |

Bug found and fixed while testing: escaping only pairs of slashes left `//` behind when the logo data held `///`;
every slash is now escaped (the tour builder too).
