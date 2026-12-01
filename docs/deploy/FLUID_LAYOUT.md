# Responsive layout for classic pages (experimental)

`fluidLayout` gives chosen classic pages a Fluid-like layout when the page area is 700 pixels wide or less, including on
phones. It is off by default. It is separate from `fluidShell`, which is for real Fluid pages ([FLUID.md](FLUID.md)).

**Status:** tested on example pages (`demo/fluid-layout.html`) and, view only, on User Profiles on a demo system (December
2026, Chrome phone emulation, 390 pixels wide). It has not been tested with Save, with changes to data, or on a real
phone. Use it in development only until the checks below pass.

| User Profiles tab | Result |
|---|---|
| General | Passed: 17 labels |
| ID | Passed: 4 labels, 1 card grid (build `2026.12.01-4dc4a3`; not repeated after the later style fixes) |
| Roles | Passed: 3 labels, 10 rows as cards; still cards after moving to rows 11-20 (a partial refresh) |
| Workflow | Kept its normal layout: the check box beside "Reassign Work To" has no label of its own |
| Audit, Links, User ID Queries | Not tested |

## What it does

| On a narrow screen | How |
|---|---|
| Fields go in one column, with each label above its field | CSS on the existing layout tables |
| Each grid row becomes a card that shows the column names | CSS and a `data-psx-label` attribute on each cell |
| Grids with merged or uneven columns scroll sideways | CSS |
| Fields and buttons are larger | CSS |
| On a phone, the page is shown at the phone's real width | The content frame is resized and scaled |

The order of the column comes from where things are on the normal page, because PeopleSoft often puts a field before its
label in the HTML. PSX does not move, remove or rename any element: it adds classes, a data attribute and a CSS variable
(`--psx-o`, the place in the column). PeopleCode, security, validation and Save stay in PeopleSoft.

## When a page keeps its normal layout

PSX checks the page when it loads and after each partial refresh. The whole page keeps its normal layout if:
- in the new order, a label would not be directly before its field (check boxes and radio buttons may come before their
  labels);
- PSX cannot find the field for a label, or a field outside a grid has no label;
- the page has a chart, tree, rich text editor or embedded content;
- there is no page container, or there are no labelled fields or grids.

The check cannot tell whether the order makes sense to users, or whether text that is not a label is in the right place.
Always review the page yourself.

## Try it on one page

1. In a development database, replace `PSX_LIVE_JS` with the new `psx-live.js`.
2. In `PSX_CONFIG_JS`, add the component name from the page address, for example `fluidLayout: ['DEPARTMENT_TBL'],`.
   Keep your other settings. Save and clear the cache.
3. Open the page, make the browser window narrower than 700 pixels, and reload.
4. In the browser console (F12), with the top page selected, run `__PSX_REFLOW__`:
   - `status: 'ready'` means the page passed the check.
   - `status: 'kept'` means it kept its normal layout, and `reasons` says why.
   - `undefined` means the feature did not start on this page.

Do not use `fluidLayout: true` (every classic page) except to check which pages pass in development.

## Test each page before production

Use an ordinary user's account as well as an administrator's, on a computer, an iPhone and an Android phone.

- Open existing data, add a new value, and use Update/Display, Include History and Correct History where available.
- Change fields that trigger a refresh, and fields that show, hide or disable other fields.
- Use look-ups, calendars, secondary pages, page tabs and scroll areas, and add and delete rows.
- Cause an error and a warning, then save. Compare the saved data with the same change made in the normal layout.
- Use only the keyboard, then a screen reader. Changing how tables are displayed can change how they are announced.
- Compare the speed on the largest grids. This layout does not reduce the data the server sends.

## Known limits

- Card grids hide the column headings, so users cannot sort by tapping a heading.
- Pop-up windows and look-ups keep their current layout and may still be zoomed out on a phone.
- It only changes the layout. It cannot simplify a long process or add functions that only the Fluid version has.
- PeopleTools and application updates can change the HTML, so test the listed pages again after each update.

## Switch it off

Set `fluidLayout: [],` in `PSX_CONFIG_JS`, save and clear the cache. Nothing is stored in PeopleSoft.
