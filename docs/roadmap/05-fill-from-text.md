# 05: Fill from text

Status: done (2026-11-20), build `2026.11.20-af79af` or later. Source: [psx-fill.js](../../source/psx-fill.js)

## What it does

1. **Open it:** on any classic page with editable fields, a **Fill from text** button appears in the banner. It is also
   in Ctrl+K: "fill", "paste", "email".
2. **Paste:** the user pastes an email, a note or a list. Lines like `Effective Date: Dec 1, 2026`, `Status - Inactive`
   or `Description = People & Culture` are read; other lines are ignored.
3. **Match:** each line is matched to an editable field on the page by its label: exact match first, then a close match
   with a few abbreviations (dept, mgr, eff, descr…). Values are converted:
   - **dates** in any common form (`Dec 1, 2026`, `1 December 2026`, `2026-12-01`, `12/1/26`) become `MM/DD/YYYY`;
   - **drop-down values** are matched to the option text;
   - **text** too long for the field is shortened, and the preview says so.
4. **Preview:** field, current value, new value, with a checkbox per row. Rows that already hold that value are
   unticked. Lines that matched nothing, and values that are not valid choices, are listed under **Not used**.
5. **Fill:** the ticked fields are filled one at a time, the way typing would, so PeopleSoft's own change handling and
   checks run. Between fields it waits until PeopleSoft has finished (`isLoaderInProcess()`). Filled fields get an
   outline for a few seconds.
6. **Check:** afterwards every field is checked. If PeopleSoft changed a value back, it is filled once more, and any that
   still don't stick are named in the message.
7. **Messages:** if PeopleSoft shows a message box, filling stops so the user can read it.
8. **Save is never pressed.** The final message says "Review the page and press Save".

## Optional: free text through your own service

`fillEndpoint` in `PSX_CONFIG_JS` (empty by default). When set, and when label matching finds nothing, PSX sends
`POST {text, page, fields:[{id,label,type,value,options}]}` to that address and expects `{values:{<field id>: <value>}}`.
The suggestions go through the same preview. This sends the pasted text and the page's labels and values to that
service, so set it only for a service you run and trust (for example an AI model behind your own API).

## Test (dev instance, my session, nothing saved)

| Case | Result |
|---|---|
| Departments 10000: Effective Date, Description, Short Description, Budget Level, "Cost center" | Preview correct: date converted to `12/01/2026`; Budget Level unticked (already that value); Cost center under Not used |
| Fill on Departments | PeopleSoft refused the change: "Cannot change current or history records unless in Correct History mode (15,1)". That row is the current effective-dated row; PeopleSoft's own rule. PSX stopped and said so |
| Roles "ACM Administrator": Description + an unknown line | 1 field filled, kept by PeopleSoft; "Owner" under Not used; message "1 field filled. Review the page and press Save." |
| Script errors | none |

**Lesson for users:** on effective-dated pages, first add a row (+) or switch to Correct History, then use Fill from
text, the same as typing by hand.

Bugs found and fixed while testing:
- **Message box during filling:** filling now stops instead of carrying on behind the message box.
- **Which field caused a message:** PeopleSoft checks changes on its next round trip, so a message can concern any field
  filled so far. The wording now says "after N fields (last: X)" instead of blaming one field.

## Not done (yet)

- Checkboxes and radio buttons.
- Grid rows: only the fields shown on the page are matched; it does not add rows.
- Date formats other than US (`MM/DD/YYYY`).
