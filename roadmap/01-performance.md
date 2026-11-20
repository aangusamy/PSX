# 01: Performance pass

Status: done in code and tested in my session; on the server once the new psx-live.js is in both HTML objects

## Problem

On every classic page PSX made about four extra server requests:
- `IScript_NavStamp`
- Recently visited (`PTNUI_MRU_COMP`)
- Favorites (`PTNUI_MYFAV_COMP`)
- Notification count

PeopleSoft answers one request per session at a time, so these queue behind the page's own work.
A 150 ms timer also re-read the page tabs for as long as the page was open.

## Changes

1. **Lazy data on classic pages.** Recently visited, Favorites and the notification count load only when the user opens
   those panels or the search box. The homepage still loads them at once, because it shows them.
2. **Stamp check once per browser tab.** After the menu stamp has been confirmed in a tab, later classic pages in the same
   tab use the saved menu without asking the server again.
   - **User check:** the signed-in user is checked against the saved menu from the page itself (`pt_envinfo` in the content
     frame). If they differ, the saved menu is dropped and the page reloads.
   - **When the page doesn't name the user:** the stamp is checked after the page has finished loading, not during it.
   - **Expiry:** the tab-level confirmation expires after `stampSessionMinutes` (default 15).
3. **No polling timer.** The sidebar and banner are updated by a change observer on the content frame and on PeopleSoft's
   pop-up windows. A 2-second safety check stays in place, in case a change is missed.

## Expected result

| Page | Extra requests before | After |
|---|---|---|
| Homepage | stamp + recents + favorites + notifications | same (it shows them) |
| First classic page in a tab | 4 | 1 (stamp) |
| Later classic pages in the same tab | 4 | 0 |

## Measuring

Headless Chrome run on the dev instance, User Profiles and Process Monitor. Each page is loaded three ways:
- with PSX (old build)
- with PSX (new build)
- without PSX (delivered)

Recorded per run:
- requests to `/psc/` and `/psp/`
- time to page load
- time until the first click on the page gets an answer

## Results (2026-11-19, dev instance, headless Chrome, one run each)

PeopleSoft requests per page (`/psc/` and `/psp/`), going homepage → User Profiles → Process Monitor → User Profiles in one tab:

| Page | Delivered (PSX off) | Old build | New build |
|---|---|---|---|
| User Profiles (first classic page in the tab) | 4 | 7 | 5 (one stamp check) |
| Process Monitor | 4 | 8 | **4** |
| User Profiles again | 4 | 8 | **4** |

After the first classic page, the new build adds no server requests at all: the same count as delivered PeopleSoft.
Time to page load ranged from 1.5 to 5.7 s in every mode. With one run each and an ngrok tunnel in between, the
differences are noise, so no timing claim is made from this run.

Also checked on the live instance:
- **Sidebar sync:** follows a tab clicked inside the page (Roles), with no timer.
- **Recently visited:** loads only when opened; 10 items shown.
- **User check:** confirmed from the page (`verified: page`) on pages that used the tab confirmation.
- **Script errors:** none.

### Fixed along the way
- **Missed classic pages:** a classic page could come up without the new design when its content frame arrived more
  than about 0.3 s after the script started. The loader now keeps looking until the page has fully arrived.

### Found along the way
- **Correction (stub test, same day):** a stub placed in `PTNUI_MENU_JS` never ran on classic pages. So the outer
  classic page doesn't load `PTNUI_MENU_JS`, and the earlier "delivered" run that still showed PSX was most likely a test
  artefact. That run has been replaced by the `navEverywhere: false` baseline in the table above.
- **Don't replace `PTNUI_MENU_JS` with the bare build:** doing that removes PeopleSoft's own homepage code and causes the
  alert "attachSwiping is not defined".
