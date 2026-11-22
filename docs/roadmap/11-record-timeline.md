# 11: Record timeline

Status: done (2026-11-20), build `2026.11.20-03e41d` or later. Source: [psx-timeline.js](../../source/psx-timeline.js)

## What it does

On a classic page with effective-dated rows (Departments, Job Codes, Locations, Job Data, …) the banner gets a
**Timeline** button (also Ctrl+K "timeline"). It shows every dated row of the record, newest first:

- the **current** row and **future** rows are marked; **Inactive** status is flagged;
- each row lists **only the fields that changed** from the row before: `Manager ID  KUZ008 (Jeanette Lee) → KU0005 (Reza Aliverdi)`;
- the oldest row shows its main values ("First row");
- descriptions PeopleSoft shows next to a code are kept with the code.

## How it works

- In Update/Display mode PeopleSoft loads only the current and future rows, so the history is not on the user's page.
  PSX opens the **same page for the same keys in the background**, in Include History mode (`Action=L`), in its own
  window state (`ps_newwin`), presses **View All** there and reads the rows.
- **Keys:** the display-only fields at the top of the page (for example `DEPT_TBL_SETID`, `DEPT_TBL_DEPTID`) that
  belong to the same record as the Effective Date field; for other records the usual key names (EMPLID, EMPL_RCD,
  SETID, …).
- The user's page is not touched: unsaved changes stay, nothing is saved. Read only, no PeopleCode.
- Security is PeopleSoft's: if the user may not use Include History on that page, PSX falls back to Update/Display and
  says that only current and future rows are shown.
- The button appears only when the page has an effective-dated row and readable keys. Switch off with
  `timeline: false` in `PSX_CONFIG_JS`.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| Department 10000 | 3 rows: 01/01/1980 first row (Human Resources, HR, KUNY00, GBI); 03/22/1985 manager added (KUZ008 Jeanette Lee); 03/27/2009 current, manager KUZ008 → KU0005 (Reza Aliverdi) |
| Department 41100 | 1 row, current, first row values |
| Job Code (first result of "jobcode 1") | 1 row: Accountant, FIN, key job code |
| Roles (no dated rows) | no Timeline button |
| User's page before / after | unchanged |
| Regression: 12 classic pages, stub, settings, kill switch | unchanged, no script errors |

## Not done (yet)

- **Job Data** not tested: PS has no employee access here. It has a second date key (EFFSEQ) and several sections;
  the timeline reads the section that holds the first Effective Date field. Check with an HR user.
- Only fields on the current page; other pages of the component are not compared.
- Who changed a row and when (audit tables) needs an iScript: a later step.
- Clicking a date does not jump to that row (history rows are not on the user's page in Update/Display mode).
- Dates are read as `MM/DD/YYYY` (US format, as on this instance) to mark current and future rows.
