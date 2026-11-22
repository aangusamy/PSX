# 09: Error explainer

Status: done (2026-11-20), build `2026.11.20-92ac7c` or later. Source: [psx-explain.js](../../source/psx-explain.js)

## What it does

When PeopleSoft shows a message box on a classic page, PSX adds a small panel below PeopleSoft's text:

- **What this means:** one plain-language sentence for the common messages.
- **Fix buttons** that press OK and then do what a user would do next:

| Message | Fix buttons |
|---|---|
| (15,1) Cannot change current or history records unless in Correct History mode | **Add a new row**, **Correct History**. PSX keeps the value the user typed and puts it in again: in the new row, or in the field once Correct History is on |
| (15,34) Cannot change key field … unless in Correction mode | Correct History |
| (15,6) Effective date must be greater …, (15,47) inserted EffDt not within range, (15,7) Duplicate key | Go to the field |
| (15,8) / (15,30) / (15,54) / (124,64) Field is required | Go to the field |
| (15,11) Invalid value -- press the prompt button | **Show allowed values** (opens PeopleSoft's lookup for the field in error) |
| (1000,168) At least one Search Criteria value must be entered | Go to the search field, plus a Ctrl+K tip |
| (18,1) Page data is inconsistent with database, (18,2) / (18,5) data conflicts, (124,18) / (124,88) / (48,15) / (1000,81) value already exists, (124,28) not authorized | explanation only |

- **Every numbered message** also gets **Copy details** (message, page, component, user, time, PSX build; ready for a
  support ticket) and, for users who have the Message Catalog page, a **Message Catalog** link to that message set.
- Messages without a number (confirmations such as "Do you want to save your changes?") are left as they are.

## Rules

- **PeopleSoft's text is not changed.** `#alertmsg` keeps exactly PeopleSoft's text; the PSX panel is a separate
  element between it and the OK button. Scripts or test agents that read `#alertmsg` or press `#ICOK` see no
  difference.
- **Nothing is saved.** A fix button presses OK, waits until PeopleSoft is idle, then presses the same PeopleSoft button
  a user would (`$new$0$$0` add row, `#ICCorrection`, the field's `$prompt` lookup).
- **Correct History:** PeopleSoft first asks "Do you want to save your changes?" because the refused change is still
  counted. Answer **No**: the change was not kept anyway, and PSX puts it back once Correct History is on. PSX never
  answers that question itself.
- **Numbers checked against text:** each explanation is tied to a message set and number *and* a word in the text, so
  another application's message with the same number is not explained wrongly. All numbers were read from the
  Message Catalog of the dev instance.
- Carry-over takes only the **last** field the user changed (within 10 minutes, same page).
- Switch off with `errorExplainer: false` in `PSX_CONFIG_JS`.

## Test (dev instance, my session, nothing saved)

| Case | Result |
|---|---|
| Departments 10000, change Description → (15,1) | panel with explanation, "PSX keeps your change (Description: “Human Resources X”)", Add a new row / Correct History / Copy details / Message Catalog |
| Add a new row | new row dated 11/20/2026 (row 1 of 2) with Description "Human Resources X"; message closed |
| Correct History | PeopleSoft asked to save; answered No; Correct History on; Description "Human Resources X" put back in the existing row |
| User Profile PS, Primary permission list `ZZZQQ` → (15,11) | Show allowed values opened "Look Up Primary" |
| Job Data, Search with nothing → (1000,168) | Go to the search field put the cursor in Empl ID; message closed |
| Copy details | button shows "Copied" |
| Regression: 12 classic pages, stub, settings, kill switch | unchanged, no script errors |

Bug found and fixed while testing: PSX first clicked the link around PeopleSoft's OK button instead of the button
itself (`#ICOK`), so the box could stay open.

## Not done (yet)

- More messages: add rows to `KB` in `psx-explain.js` (set,number → text check, sentence, fix buttons).
- Inline messages on the page itself (for example "No matching values were found." under search results).
- AI explanation for unknown messages (optional service, as with Fill from text).
