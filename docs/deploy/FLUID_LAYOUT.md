# Fluid-style design for classic pages (experimental)

`fluidLayout` gives chosen classic pages a Fluid-style design on phones and on computers. It is off by default. It is
separate from `fluidShell`, which is for real Fluid pages ([FLUID.md](FLUID.md)).

| | Phone or window 700 pixels wide or less | Computer |
|---|---|---|
| Search page | Page header (Home, page name, Add); criteria in one card; results as one list, tap a row to open it | Two panes: criteria on the left, results as a list on the right |
| Other pages | Page header (Search, page name and record, Save); tabs as pills; one column of section cards, labels above fields; switches; grid rows as cards | One column of section cards, labels beside fields; switches; grids stay tables; the toolbar floats at the bottom of the window |
| Page that fails the check | Normal layout, zoomed out | Normal layout with the lighter style: rounded fields, plain section titles, switches |

Tested view only on User Profiles (search, General, Roles) on a demo system, build `2026.12.01-7eee23` (the same code as `2026.12.01-9d4656`, which only adds comments).

**Status:** tested on example pages (`demo/fluid-layout.html`) and, view only, on User Profiles on a demo system (December
2026, Chrome phone emulation, 390 pixels wide). It has not been tested with Save, with changes to data, or on a real
phone. Use it in development only until the checks below pass.

| User Profiles page | Result |
|---|---|
| Search page | Passed: 3 labels; also with Show more options (operator lists); results as cards (10 per page), tapping a card opens the profile (build `2026.12.01-0c1808`) |
| General | Passed: 17 labels |
| ID | Passed: 4 labels, 1 card grid (build `2026.12.01-4dc4a3`; not repeated after the later style fixes) |
| Roles | Passed: 3 labels, 10 rows as cards; still cards after moving to rows 11-20 (a partial refresh) |
| Workflow | Passed: 8 labels. The check box just before "Reassign Work To" has no label of its own; it is now taken as part of that field and shown as a switch on its label line (build `2026.12.01-e6cfff`) |
| Audit | Passed: 4 labels (build `2026.12.01-0618a2`) |
| Links, User ID Queries | Not tested |

Other components, view only on the same demo system (phone, search page, first result, up to 5 tabs; build
`2026.12.01-0618a2` unless noted):

| Component | Result |
|---|---|
| Roles (ROLEMAINT) | Passed: search, General, Permission Lists, Members, Dynamic Members, Workflow |
| Process Definitions (PRCSDEFN) | Passed: search, 4 tabs |
| Process Monitor (PROCESSMONITOR) | Passed: Process List, Server List. On a computer the filter boxes are one below the other, which is longer than the normal layout |
| Server Definitions (SERVERDEFN) | Passed: search, 5 tabs |
| Web Profile (WEB_PROFILE) | Passed: search, General, Security, Virtual Addressing, Authorized Site. Cookie Rules keeps its normal layout: a list there has no label at all |
| Message Catalog, Nodes (IB_NODE) | Passed: search and all tabs visited |
| Job Definitions, Recurrence Definitions, Queues, Gateways, URL Maintenance | Passed: search and all tabs visited (an earlier build of the same day) |
| Job Data, Personal Information | Search pages passed; records not opened (the search needs a value typed in) |

Complex pages, view only on the same demo system (phone, December 2 2026, build `2026.12.02-9e8a67`):

| Component | Result |
|---|---|
| Modify a Person (PERSONAL_DATA) | Passed: search results as cards, Biographical Details, Contact Information (4 card grids), Regional (111 labels, 6 grids that scroll sideways in their own box) |
| Departments | Passed: both tabs. A look-up (Location Set ID) opens as a full-screen sheet that passed, with its results as cards |
| Company | Passed: 4 tabs. The grid's "show in a pop-up" button, which stood out of its box and made the page scroll sideways, is hidden on a phone |
| Location | Passed: both tabs (Location Profile after the change for labels not linked to their field) |
| Permission Lists | Passed: General (after the change for a check box with its text in the next cell), Pages, PeopleTools, Process, Sign-on Times, Component Interfaces |
| Installation Table | Passed: Products, HCM Options, Product Specific, Country Specific |
| Query Viewer, My System Profile | Passed |
| User Profiles > Edit Email Addresses | Secondary page as a full-screen sheet; passed, the email grid as cards |
| Job Data | Not tested: the search returns no rows for the demo account |
| Calendar pop-up | Not tested: it did not open from the test |

## Computers (`fluidDesktop`)

| `fluidDesktop` | On a computer |
|---|---|
| `'light'` (default) | The computer design in the table above: the search page in two panes, other pages as section cards with labels beside fields, the lighter style |
| `'off'` | The normal PeopleSoft layout with the PSX skin, as for pages that are not listed |

Phones and windows 700 pixels wide or less get the phone design with either value. To compare on an open page, run
`__PSX_REFLOW_DESKTOP__('off')` (or `'light'`) in the browser console with the top page selected; it lasts until the page
is loaded again. Tested view only on User Profiles search and General (build `2026.12.02-1f0f3f`): both values, no
sideways scrolling, no script errors.

## Looks on a phone (`fluidStyle`)

| `fluidStyle` | Look |
|---|---|
| `'cards'` (default) | Labels above fields, each section a white card with a coloured stripe, tabs as pills |
| `'list'` | As in phone settings: each label on the left of its value on one row, thin lines between rows, section titles in small capitals on a grey page, tabs as a segmented control. About a fifth shorter than cards |
| `'outlined'` | Material style: each box has its label on its top border, sections are flat with a coloured title, tabs are underlined, the page name is on the left and Save (or Add) floats at the bottom right |

All three use the same check, order and marks; only the CSS differs. Computers keep the design described above. To
compare them on an open page, run `__PSX_REFLOW_STYLE__('list')` (or `'cards'`, `'outlined'`) in the browser console with
the top page selected; it lasts until the page is loaded again. `fluidStyle` in `PSX_CONFIG_JS` sets it for everyone.

Tested view only on the demo system (phone, build `2026.12.02-093857`; `2026.12.02-bccf02` only keeps the Recent and
Saved searches edit buttons square in the List look): User Profiles search, General and Roles, Job Definitions and Web
Profile General passed in all three looks, without sideways scrolling or script errors. Not yet tested: the new looks
with pop-up windows, typing and Save, and on a real phone.

The Save button, the processing loader and the Saved check were checked view only on User Profiles General (build
`2026.12.02-77436a`, phone and computer): a freshly opened page shows the light Save (PeopleSoft's check says nothing
changed), and the loader is in the middle during a tab change. The Saving and Saved states were shown by setting
PeopleSoft's own indicators in the test browser, without saving. A real
save, a save that ends in an error, and other languages are not yet tested.

## What it does

| On a narrow screen | How |
|---|---|
| Fields go in one column, with each label above its field | CSS on the existing layout tables |
| Each grid row becomes a card that shows the column names | CSS and a `data-psx-label` attribute on each cell |
| Grids with merged or uneven columns scroll sideways | CSS |
| Fields and buttons are larger | CSS |
| On a phone, the page is shown at the phone's real width | The content frame is resized and scaled |
| A page header as on a Fluid page: Back, the page name and the record (its key values), Save; on a search page, Add | One element added at the top of the page; Back presses Return to Search (or goes to the homepage), Save presses PeopleSoft's Save, Add presses Add a New Value. On a phone the delivered Save, Return to Search and Add a New Value are then not shown a second time |
| On a phone, Save shows PeopleSoft's save: light while nothing has changed, filled when there are changes to save, a spinner with PeopleSoft's "Saving" text while it saves, then green with a check and PeopleSoft's "Saved" text | It reads PeopleSoft's processing indicator, its Saved box (whose text it shows, in the user's language) and its own change check (`checkFormChanged`, behind its "save your changes?" question). If that check is not available, Save stays filled. The Saved box is then not drawn, but screen readers still read it out |
| PeopleSoft's processing indicator (the animated GIF at the top right) is the PSX mark with a turning ring, in a small card in the middle of the page | CSS on the same element, on every page PSX styles; the mark takes the accent colour. PeopleSoft still decides when it shows. It appears after 0.3 seconds, so quick trips to the server do not flash |
| On a phone, PeopleSoft's message boxes (warnings, errors, OK / Cancel questions) are a sheet from the bottom at the phone's own size: an icon by type, large text, full-width buttons with OK first | CSS on PeopleSoft's box in the outer page (sizes multiplied by the phone zoom), and a class from its title for the icon (error, warning, otherwise information). On every classic page, listed or not. The box and its buttons are PeopleSoft's |
| On a phone, when PeopleSoft says Saved, a green check with its text pops up in the middle of the page for 1.7 seconds | An element PSX adds (`#psx-done`, hidden from screen readers, which read PeopleSoft's own Saved box); with reduced motion, the check does not animate |
| Check boxes look like switches | CSS on the same check box; it still sends Y or N |
| On a phone, sharp text | The page is laid out at the phone's width with CSS `zoom` inside the page (class `psx-z` on the page), not by stretching the frame, which made text look blurred on iPhone. On iPhone and iPad the page also gets a text size adjustment equal to the zoom (class `psx-ios`): PeopleSoft sets `text-size-adjust: 100%` there, and WebKit then zooms boxes but not font sizes, so text came out about 2.5 times too small. Chrome's phone emulation does not show this; check on a real iPhone |
| On a phone, PeopleSoft pop-up windows (secondary pages, look-ups) of a listed component | A full-screen sheet with a large title and close button; the page inside gets the phone design if it passes the same check, otherwise the pop-up stays as delivered. PeopleSoft still opens, sizes and closes it |
| Search pages: one column, a full-width Search button, results as cards that open the record when tapped | The "Search by" list counts as the label of the search box, and an operator list ("begins with") may stand between a label and its field |
| The New Window / Personalize Page line is not shown | CSS |

The order of the column comes from where things are on the normal page, because PeopleSoft often puts a field before its
label in the HTML. PSX does not move, remove or rename any element: it adds classes, a data attribute, a CSS variable
(`--psx-o`, the place in the column) and the page header (`#psx-ttl`), whose buttons press PeopleSoft's own buttons. PeopleCode, security, validation and Save stay in PeopleSoft.

## When a page keeps its normal layout

PSX checks the page when it loads and after each partial refresh. The whole page keeps its normal layout if:
- in the new order, a label would not be directly before its field (check boxes and radio buttons may come before their
  labels; a check box without a label just before a field's label must stay directly before that label);
- PSX cannot find the field for a label, or a field outside a grid has no label;
  a field counts as labelled when it is the only field in a section with a title, when it is just right of a labelled
  field on the same line (it must then stay right after that field), when it is the search box of a search page, when
  text or a value shown as text stands just before it on the same line ("begins with"), or, for a check box, when its
  text stands just after it; a label not linked to any field goes with the field, or failing that the value shown as
  text, just right of it on the same line;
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
