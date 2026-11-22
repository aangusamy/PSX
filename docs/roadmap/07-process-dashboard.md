# 07: Process dashboard

Status: done (2026-11-20), build `2026.11.20-9369ba` or later. Source: [psx-procmon.js](../../source/psx-procmon.js)

## What it does

A large pop-up with the user's batch processes:
- status counts that also work as filters: All, Running, Queued, Success, Needs attention (Error, No Success,
  Cancelled…), Other;
- a list with instance, process, type, run control, user, run date/time with "how long ago", a coloured status and the
  distribution status;
- auto refresh every 20 seconds while it is open (it pauses while the browser tab is hidden), plus a Refresh button.

Ways to open it:
- **Homepage:** a "Processes" card at the top of the right column (cards with `top = true` come first). It reads its counts by itself once the homepage has settled (after the tiles and recent items; at most every 5 minutes per browser tab; `processCounts: false` = only after opening). Users without Process Monitor in their menu do not get the card. The counts look like, for example
  "6 queued · 9 needs attention · 14 success".
- **Ctrl+K on any page:** type "process", "batch", "job", "failed" and so on. A new **Actions** group shows
  "Process dashboard" above the matching pages.

## How it gets the data

- **Source:** it reads the delivered Process Monitor page (`PROCESSMONITOR.PROCESSMONITOR.GBL`) in the background, in its
  own window state, so an open Process Monitor is not disturbed.
- **What it shows:** exactly what Process Monitor would show the user, with the user's own security and the filter they
  last saved there. The filter is shown in the header (for example "User PS · Name AEMINITEST · All dates").
- **No PeopleCode, nothing written.** Restart, cancel, log and trace stay in the delivered Process Monitor: every row
  has a **Details** link to it, and the footer has "Change the filter in Process Monitor".

## Why no restart button

Restarting writes to process requests. Doing that from outside the delivered page would mean posting PeopleSoft's
internal page actions, which is fragile across PeopleTools patches and bypasses the delivered confirmation steps. The
Details link takes one click.

## Test (dev instance, my session)

| Check | Result |
|---|---|
| Homepage card, then Show | Dashboard opens with 29 rows, matching Process Monitor (1–29 of 29) |
| Counts | Running 0 · Queued 6 · Success 14 · Needs attention 9 |
| "Needs attention" filter | 9 rows (No Success, Error) |
| Ctrl+K "process" on User Profiles | Actions > Process dashboard on top; opens with 29 rows |
| Card after closing | "6 queued · 9 needs attention · 14 success" |
| Script errors | none |

Bug found and fixed during the test: the dashboard's filter buttons reused the homepage's `data-pick` attribute and
switched the homepage workspace. They now use their own attribute.

## Also added (reusable)

- **Ctrl+K actions:** any PSX file can add `{label, sub, keywords, icon, run}` to `__PSX_API__.commands`.
- **Homepage cards:** any PSX file can add a function returning card HTML to `__PSX_API__.cards`.
