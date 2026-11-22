# 08: Smart search

Status: done (2026-11-20), build `2026.11.20-a8d926` or later. Source: [psx-smart.js](../../source/psx-smart.js)

## What it does

Press Ctrl+K and type a short word plus an ID; the record opens directly instead of going through the search page.

| Type | Opens |
|---|---|
| `job KU0005` | Job Data for that employee |
| `job smith` | Job Data search by name (no digit = name) |
| `job KU0005 1` | Job Data, employee record 1 (second key EMPL_RCD) |
| `dept SHARE 10000`, `location SHARE KUNY00`, `jobcode SHARE KU001` | that SetID instead of the default (lower case is fine) |
| `person KU0005` | Modify a Person |
| `dept 10000` | Departments, record 10000 |
| `dept human` | Departments search by description |
| `jobcode KU001` | Job Codes |
| `location KUNY00` | Locations |
| `position 00001234` | Position Data |
| `role ACM Administrator` | Roles (a unique start such as `role ACM Admin` also works) |
| `user PS` | User Profiles |
| `perm HCPPALL` | Permission Lists |
| `msg 15` | Message Catalog, message set 15 |
| `departments 10000` | any page name from the menu followed by an ID (the first search field gets the ID) |

- Typing only the word (`job`) shows the page with a hint of what to type after it; Enter opens its search page.
- **Recent records:** records opened this way are listed when Ctrl+K is opened with nothing typed (last 4, kept in this
  browser).
- The words above are only shortcuts; the page itself is found in the user's own menu, so a user who has no access to a
  page gets no shortcut for it. Row security is PeopleSoft's: a record the user may not see stays on the search page
  with PeopleSoft's "No matching values were found".

## How it works

1. **Address:** the search key goes into the page address (`...DEPARTMENT_TBL.GBL?DEPTID=10000`). PeopleSoft fills
   its search page from the address, and opens the record straight away when the keys identify one row.
2. **Search page:** when the search page still shows (key not complete, or a name/description search), PSX presses
   Search once. One result: it is opened. Several: PeopleSoft's list stays for the user to pick. None: PeopleSoft's
   message stays.
3. Nothing is written; no PeopleCode needed. Setting `smartSearch: false` in `PSX_CONFIG_JS` switches it off.
4. For other features: `__PSX_API__.resolvers` takes functions `(query) => rows` that are shown first in Ctrl+K.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| `dept 10000` | Department 10000 opened directly (Human Resources) |
| `role ACM Administrator`, `role ACM Admin` | Role opened directly |
| `user PS` | User Profile PS opened directly |
| `perm HCPPALL` | Permission list opened directly |
| `perm ALLPAGES` (does not exist here) | search page with "No matching values were found"; not added to Recent records |
| `msg 15` | Message set 15 opened |
| `dept human` | search by description ran: 5 results listed for the user to pick |
| `job KU0005` | PS has no employee row access here: search page with the ID filled in, nothing opened |
| `departments 10000` | Department 10000 opened |
| `job` | hint row + Process dashboard action |
| Empty Ctrl+K | Recent records listed |
| Regression: 12 classic pages, stub, settings, kill switch | unchanged, no script errors |

Bug found and fixed while testing: the shell hands a page to PSX while it is still arriving, so a search page could
look like a record page for a moment. PSX now waits until the page is fully drawn and only counts a record as opened
when PeopleSoft's toolbar (Save / Return to Search) is there.

## Added later (build `2026.11.20-d55a00`)

Two-part keys: `job KU0005 1` (employee record), `dept SHARE 10000` / `location SHARE KUNY00` / `jobcode SHARE KU001`
(SetID). Tested: `dept SHARE 10000`, `dept share 41100`, `location SHARE KUNY00` open the record directly;
`job KU0005 1` fills Empl ID and Empl Record (PS has no employee access here); one-part forms and name searches
unchanged.

## Not done (yet)

- Employee pages tested only up to the search page (PS has no employee access here); check with an HR user.
