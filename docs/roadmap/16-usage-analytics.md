# 16: Usage analytics

Status: done (2026-11-20), build `2026.11.20-42093e` or later. Sources: [psx-usage.js](../../source/psx-usage.js),
`IScript_PSXLog` / `IScript_PSXStats` in [WEBLIB_PSX.peoplecode.txt](../../WEBLIB_PSX.peoplecode.txt)

## What is counted (per day)

| Kind | What |
|---|---|
| `page` | each page opened, by its menu name (a page that stays open through searches and saves counts once a minute at most); homepage visits |
| `search` | Ctrl+K text when a result was opened |
| `search0` | Ctrl+K text (3+ characters) that found nothing for 1.5 seconds: **dead ends**, a menu label or smart search word is missing |
| `feature` | banner buttons (Timeline, Panel, Fill from text, Tour…), Ctrl+K actions, records opened from Ctrl+K, homepage tiles, error explainer buttons |

No field values, record keys or page content are counted: only page names, feature names and Ctrl+K text.

## Settings (`PSX_CONFIG_JS`)

| Setting | Effect |
|---|---|
| `analytics: 'local'` (default) | counts stay in each browser (35 days). Nothing is sent. Ctrl+K **Usage analytics** shows this browser's numbers |
| `analytics: 'server'` | counts are also sent, in small batches (every minute and when a page is left), to `IScript_PSXLog` on your PeopleSoft. The dashboard gets **Everyone** |
| `analyticsAnonymous: true` | the server stores `-` instead of the user ID (no user count) |
| `analytics: false` | nothing is counted |

## Dashboard (Ctrl+K "Usage analytics")

This browser / Everyone, 7 / 30 days. Stat tiles (users, pages opened, searches, dead ends, feature uses), activity
per day, most used pages, searches that found nothing, PSX features used, what people search for. Single colour in the
design's accent; numbers in text colour; hover shows the exact value.

## Server part (only for `analytics: 'server'`)

1. App Designer: new fields `PSX_KIND` (Char 10), `PSX_NAME` (Char 254), `PSX_COUNT` (Number 9); record `PSX_USAGE`
   (SQL Table) with keys `OPRID`, `ASOFDATE`, `PSX_KIND`, `PSX_NAME` and field `PSX_COUNT`. Build: create table.
2. Paste `PsxYmd`, `IScript_PSXLog`, `PsxTop`, `IScript_PSXStats` from the end of `WEBLIB_PSX.peoplecode.txt` into the
   same weblib event as the other iScripts.
3. Security: `IScript_PSXLog` for everyone (the permission list that has `IScript_NavStamp`); `IScript_PSXStats` only
   for the people who may see usage.
4. `analytics: 'server'` in `PSX_CONFIG_JS`.

`IScript_PSXLog` limits what a user can write: 300 lines per call, the four kinds above, the last 36 days, and 500
different rows per user per day (20,000 for all anonymous users together). Both numbers are at the top of the function.

The PeopleCode is **not tested on a server** (I cannot install it). The browser side was tested against a simulated
iScript in my session.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| Local: homepage, dead-end search "zzqx nothing here", `dept 10000`, Timeline, Panel ×2, Ctrl+K "process monitor" | counted exactly: pages Homepage 2, Departments 1; dead end 1; searches 2; features Panel 2, Go to record 1, Timeline 1, Process dashboard 1 |
| Dashboard, local | tiles 3 / 2 / 1 / 5, 30 day columns, lists as above; Everyone disabled (not 'server') |
| Server mode (simulated iScripts) | 3 batches sent on leaving pages, in the line format the PeopleCode reads, `anon=1`; queue empty afterwards |
| Dashboard, Everyone | users 41, top pages, dead ends "payslip", "w2 form", … from the simulated stats |
| Regression: 12 classic pages, homepage, stub, settings, kill switch | unchanged, no script errors |
