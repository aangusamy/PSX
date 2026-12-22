# 06: Hover cards

Status: done in code (2026-11-20), build `2026.11.20-3c77ce` or later. **Needs one new iScript before it shows on your
instance.**
Sources: [psx-hovercard.js](../../source/psx-hovercard.js), `IScript_PersonCard` in [WEBLIB_PSX.peoplecode.txt](../../WEBLIB_PSX.peoplecode.txt)

## What it does

On classic pages, pointing at an employee ID for about half a second shows a card. Fields that count as employee IDs
are those whose element ID ends in `EMPLID`, `MANAGER_ID`, `SUPERVISOR_ID`, `SUPV_EMPLID`, `EMPLID_SUPV`,
`MGR_EMPLID` or `REPORTS_TO_EMPLID`, in the page or in a lookup window.

The card shows:
- name, initials and job title;
- employee status (when not Active);
- department, location, manager;
- email, as a clickable link (no phone: the preferred number is often a private one);
- **Copy ID** / **Copy email** buttons.

Details:
- **Placement:** the card sits in its own layer, so it also works inside PeopleSoft lookup windows.
- **Lookups:** results are kept per page view, so pointing at the same ID twice costs one request.
- **Closing:** clicking anywhere in the page closes the card.

## Security

`IScript_PersonCard` returns data only for:
- the signed-in user themselves, or
- people in the user's row-level security, checked against `PS_PERALL_SEC_QRY` (OPRID, EMPLID).

Everyone else gets `{"ok":false}`, and the card says "No details you can view". Only the current job row
(`EMPL_RCD` 0) and preferred email are read. Nothing is written.

**Check before installing:** confirm `PS_PERALL_SEC_QRY` exists on your HCM release with OPRID and EMPLID (it is the
delivered query security record for person data in HCM 9.2). If your site uses a different security view, change
`&SEC_VIEW` at the top of the function.

## Install

1. In the same WEBLIB record and event that holds `IScript_NavStamp` / `IScript_NavTree`
   (`WEBLIB_AI_ISCRI.AI_ISCRIPT.FieldDefault` on this instance), paste the `PcVal` and `IScript_PersonCard` functions
   from the end of `WEBLIB_PSX.peoplecode.txt`.
2. Grant `IScript_PersonCard` on the same permission list as the other two iScripts.
3. Test it in the browser: `/psc/ps/EMPLOYEE/HRMS/s/WEBLIB_AI_ISCRI.AI_ISCRIPT.FieldDefault.IScript_PersonCard?id=<your EMPLID>`
   should return `{"ok":true,...}`.
4. Deploy the PSX build that includes `psx-hovercard.js`.

Switch off: `hoverCards: false` in `PSX_CONFIG_JS`.

## If the iScript is missing

The first failed lookup switches the cards off for the rest of the browser session: no error, no card, no further
requests.

## Test (dev instance, my session)

| Run | Result |
|---|---|
| Departments 10000, hover over Manager ID `KU0005`, iScript answer simulated by the test | Card shown with all rows; one iScript call (`id=KU0005`) |
| Same, without simulation (iScript not on the server) | No card; switched off for the session; no script errors |

The simulated answer used sample values (title, email), so the real content must be checked once the iScript is
installed.
