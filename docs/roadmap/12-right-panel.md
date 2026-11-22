# 12: Right-hand panel

Status: done (2026-11-20), build `2026.11.20-c54841` or later. Source: [psx-panel.js](../../source/psx-panel.js)

## What it does

A **Panel** button in the banner of classic pages (also Ctrl+K "panel") opens a column on the right. On screens
1200 px and wider the page moves over to make room; on narrower screens the panel lies over the page.

| Section | Content |
|---|---|
| **This record** | The record's keys with their labels (Set ID SHARE, Department 10000). **Copy link**: a link that opens exactly this record again (`…DEPARTMENT_TBL.GBL?Page=DEPARTMENT_TBL_GBL&SETID=SHARE&DEPTID=10000`), for an email or a ticket. **Timeline** on dated records |
| **Related records** | Every person, department, location, job code, position, user, role or permission list on the page, with the name PeopleSoft shows next to it (KU0005 · Reza Aliverdi). A click opens that record through smart search. Greyed out when the user has no such page in the menu |
| **My notes** | A note for this record, saved as you type, **only in this browser** (not shared, not in PeopleSoft) |
| **Recent records** | The last 5 records opened through Ctrl+K or the panel |
| **Same folder** | Other pages in the same menu folder |

On a search page it shows a tip, Recent records and Same folder.

- Read only: everything comes from the page and the menu already loaded. No PeopleCode, nothing sent.
- Open or closed is remembered per browser. Closed by default; `rightPanelOpen: true` in `PSX_CONFIG_JS` opens it for
  users who have not chosen yet. `rightPanel: false` removes it.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| Department 10000 | This record: Set ID SHARE, Department 10000, Copy link, Timeline; Related: KUNY00 · Corporation Headquarters (Location), KU0005 · Reza Aliverdi (Manager ID); Same folder: Business Unit, Company, … |
| Copy link | "Copied"; link opens Department 10000 directly |
| Click KU0005 | opened Job Data for KU0005 (PS has no employee access here, so it stops on the search page) |
| Note typed, page left and opened again | note still there |
| User Profile PS | User ID PS; Related: HCPPALL (Primary), HCSPPRFL (Process Profile), HCDPUSA (Row Security) |
| Job Data search page | tip + Recent records + Same folder |
| Page width with panel | frame 1200 → 864 px, no horizontal scroll |
| Regression: 12 classic pages, stub, settings, kill switch | unchanged, no script errors |

## Fixed after the first deploy (build `2026.11.20-e17c0a`)

- **Panel not clickable:** on classic pages PSX's layer lets clicks through to the page, except for its known parts;
  the panel was not one of them, so clicks went to the page underneath. Panels added by PSX files now carry a class
  that takes clicks (`.hit`); the tour card, tour builder and theme builder had the same problem and are fixed too.
  My earlier tests clicked from script, which does not go through the browser's hit-testing; the test now clicks with
  the mouse.
- **Related records missing on a slow page:** the panel now draws again when the page has fully loaded and after
  PeopleSoft changes it (tabs, grids).
- **Sidebar shifted sideways:** it can no longer scroll horizontally.

## Not done (yet)

- Notes shared with colleagues (needs a table and an iScript).
- Person details in the panel (uses `IScript_PersonCard` from hover cards once installed).
- Companies, business units and other codes as related records (add a line to `REL` and a word to smart search).
