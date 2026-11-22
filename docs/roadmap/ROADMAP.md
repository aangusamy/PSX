# PSX roadmap

Each item gets its own file in this folder when work on it starts. Items are done one at a time, in this order.
Status: `todo` · `in progress` · `done` · `parked`.

## Phase 1: solid base

| # | Item | Status | File |
|---|---|---|---|
| 1 | Performance pass: no extra requests on classic pages, no polling timer, measured timings | done (to deploy) | [01-performance.md](01-performance.md) |
| 2 | Separate settings object `PSX_CONFIG_JS`, version stamp, kill switch | done (to deploy) | [02-config-version-killswitch.md](02-config-version-killswitch.md) |
| 3 | One engine copy: stub in `PTNUI_MENU_JS` loads `PSX_LIVE_JS` ([psx-stub.js](../../psx-stub.js)); releases update `PSX_LIVE_JS` only. Event Mapping stays optional | done (to deploy) | |
| 4 | Classic page test sweep (Job Data, Personal Data, Query Manager, Process Monitor, Report Manager) and skin fixes | done (to deploy) | [04-classic-sweep.md](04-classic-sweep.md) |

## Phase 2: demo features

| # | Item | Status | File |
|---|---|---|---|
| 5 | Fill from text: paste an email or note, PSX fills the matching fields on the page for review | done (to deploy); optional AI service hook | [05-fill-from-text.md](05-fill-from-text.md) |
| 6 | Hover cards: point at an employee ID to see a person card (department / vendor IDs later) | done in code; needs `IScript_PersonCard` installed | [06-hover-cards.md](06-hover-cards.md) |
| 7 | Process Monitor dashboard: live running / failed / queued view (restart via the delivered Details) | done (to deploy) | [07-process-dashboard.md](07-process-dashboard.md) |

## Phase 3: next features (in this order)

| # | Item | Status | File |
|---|---|---|---|
| 8 | Smart search: `job KU0005`, `dept 10000`, `role <name>` in Ctrl+K open the record; Recent records | done (to deploy) | [08-smart-search.md](08-smart-search.md) |
| 9 | Error explainer: plain-language line and fix buttons in PeopleSoft message boxes; Copy details | done (to deploy) | [09-error-explainer.md](09-error-explainer.md) |
| 10 | Keyboard shortcuts: Ctrl+S save, Ctrl+Enter search, next/previous page tab, Esc, ? cheat sheet (not Alt+1..9: PeopleSoft uses those) | parked (few users need it) | |
| 11 | Record timeline (A): effective-dated rows as a timeline, only the fields that changed | done (to deploy) | [11-record-timeline.md](11-record-timeline.md) |
| 12 | Right-hand panel on classic pages (F): keys, copy link, related records, notes | done (to deploy) | [12-right-panel.md](12-right-panel.md) |
| 13 | Personal workspaces (G): own workspaces, Add pages, drag to order, Pin this page / record | done (to deploy) | [13-personal-workspaces.md](13-personal-workspaces.md) |
| 14 | Page tours (H): Tour button, start once; Tour builder (pick elements, preview, copy for PSX_CONFIG_JS) | done (to deploy) | [14-page-tours.md](14-page-tours.md) |
| 15 | Theme builder (J): colours, logo, defaults and features with live preview; copies the whole PSX_CONFIG_JS | done (to deploy) | [15-theme-builder.md](15-theme-builder.md) |
| 17 | Tips button: what PSX can do, per page, with Try it; dot for a new release (`tips: false` hides it) | done (to deploy) | [psx-tips.js](../../source/psx-tips.js) |
| 16 | Usage analytics (K): pages, Ctrl+K searches and dead ends, features; local by default, server with PSX_USAGE + 2 iScripts | done (to deploy); server part needs install | [16-usage-analytics.md](16-usage-analytics.md) |

## Later: more ideas (not ordered)

**AI on every page**
- Explain this page: Ask Pia summarises the page, its sections and fields
- Ask your data: questions answered from PS Query, with the user's own security

**Power users**
- Command bar actions: Ctrl+K runs tasks ("new hire", "run payroll register"), not only opens pages
- Recorded shortcuts: record a click sequence once, replay with one key
- Bulk edit on grids: change one column for several rows

**Insight**
- Live homepage cards: approvals waiting, team leave, failed processes

**Admin and IT**
- What's new pop-up after an upgrade

**Earlier ideas**
- Fluid components in the same design
- Mobile approvals page
