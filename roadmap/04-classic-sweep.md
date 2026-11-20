# 04: Classic page test sweep

Status: done (2026-11-20), build `2026.11.20-d02678` or later

## How it was tested

- **Setup:** headless Chrome on the dev instance, signed in as PS, with the local build served in place of `PSX_LIVE_JS`
  (my session only; nothing changed on the server).
- **Finding the pages:** each page was looked up in the user's own menu by its name, so the real menu path and
  content reference were used.
- **Steps per page:**
  1. open it;
  2. run the search (with a search value where one is required);
  3. open the first result;
  4. take screenshots.
- **Checks per page:** new design active, sidebar contents, banner title, horizontal overflow in the page, PeopleSoft
  error text, script errors.

## Results

| Page | Menu path | Result |
|---|---|---|
| Job Data | Workforce Administration > Job Information | OK (search page; PS has no row access to employees on this instance, so no record opened) |
| Modify a Person | Workforce Administration > Personal Information | OK (search page; same as above) |
| Add a Person | Workforce Administration > Personal Information | OK |
| Departments | Set Up HCM > Foundation Tables > Organization | OK after fix 2: record page, 2 tabs in the sidebar |
| Job Codes | Organizational Development > Position Management | OK |
| Query Manager | Reporting Tools > Query | OK: 300-row result grid, no overflow |
| Report Manager | Reporting Tools | OK: 4 tabs in the sidebar |
| Process Monitor | PeopleTools > Process Scheduler | OK: 2 tabs |
| Permission Lists | PeopleTools > Security > Permissions and Roles | OK |
| Roles | PeopleTools > Security > Permissions and Roles | OK: 9 tabs in the sidebar |
| Message Catalog | PeopleTools > Utilities > Administration | OK |
| Branding System Options | PeopleTools > Portal > Branding | OK |
| User Profiles | PeopleTools > Security | OK (tested earlier) |

On every page: no horizontal overflow, no script errors, no PeopleSoft alerts other than expected ones.

## Fixes made

1. **PeopleSoft message boxes** (for example "At least one Search Criteria value must be entered") kept the delivered
   look with an orange OK button.
   - **Cause:** they are drawn in the outer page (`#pt_modals .PSMODALTABLE`), not in the content frame.
   - **Fix:** they now get a rounded box, a clean title, a primary-style OK button (right-aligned) and navy dimming.
   - **Scope:** this styling is switched off with the rest of the design (Delivered header, kill switch).
2. **Text cut off in fields:** dates showed as `03/27/200`.
   - **Cause:** PeopleSoft sizes each field to its content, and the added padding ate into that width.
   - **Fix:** the padding now sits outside the field width (`box-sizing: content-box`), so the full text shows.

## Not covered

- Employee record pages (Job Data, Personal Data) beyond the search page, because PS has no row-level access to
  employees on this instance. Test them with an HR user once deployed.
- Pages with charts, rich text editors and file attachments.
- Screen widths below 1280 px.
