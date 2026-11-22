# 14: Page tours and tour builder

Status: done (2026-11-20), build `2026.11.20-7e11eb` or later. Source: [psx-tours.js](../../source/psx-tours.js)

## For users

- On a page that has a tour, the banner shows **Tour** (also Ctrl+K "tour").
- Each step outlines one field or button and shows a card: heading, text, **Back / Next / Done**, **Skip tour**.
  Arrow keys and Esc work too. A step without an element shows the card in the middle.
- A tour marked "start by itself" plays the first time a user opens the page, once per browser. It plays again after
  the tour is changed.
- If a step's element is not on the screen (another tab or a collapsed section), the card says so.

## Making a tour (admins)

1. Open the page. Ctrl+K **Tour builder**.
2. **+ Pick element**, then click a field or button on the page; the element under the mouse is outlined with its label.
   The click only picks: it does not press the button (tested on the add-row + button: no row added).
3. Type a heading (the field label is filled in) and the text. **+ Text step** adds a card without an element.
   ↑ ↓ to order, ▶ to see one step, ✕ to delete.
4. **Preview**. The draft is kept in this browser and already plays here (marked "draft, only in your browser").
5. **Copy for PSX_CONFIG_JS**, then paste between the braces of `tours: { }` in `PSX_CONFIG_JS`, save, clear the cache.
   Everyone gets the tour; **Discard draft** removes the local copy.

```js
tours: {
    'SETUP_HRMS.DEPARTMENT_TBL.GBL': {
      "title": "Changing a department",
      "auto": "once",
      "steps": [
        { "el": "DEPT_TBL_EFFDT$0", "title": "Effective Date", "text": "Pick the date the change starts." },
        { "el": "", "text": "Then press Save." }
      ]
    },
},
```

- Key: the component from the page address. `'COMPONENT:PAGE'` limits a tour to one page of the component.
- Steps point at PeopleSoft element ids (`DEPT_TBL_EFFDT$0`), which are the same for every user.
- `//` in texts (web addresses) is written as `\/\/` by Copy, because PeopleSoft's minifier must not see a double
  slash; it shows as `//`.
- `tours: false` switches tours off; `tourBuilder: false` hides the builder.
- Nothing is written to PeopleSoft; publishing needs access to `PSX_CONFIG_JS`.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| Builder on Department 10000: pick Effective Date, Description, add-row + | 3 steps with labels "Effective Date", "Description", "Add a new row at row 1"; the + was not pressed (still 1 of 1) |
| + Text step, texts typed, title | 4 steps; banner shows Tour (draft) |
| Preview | step 1 outlines Effective Date; step 3 the + button; step 4 card in the middle; Done closes |
| Draft, next visit / visit after | starts by itself / does not |
| Roles (no tour) | no Tour button |
| Published tour in PSX_CONFIG_JS (my session only) | starts by itself once, no "draft" label, `https:\/\/` shows as `https://`; Tour button stays for replay |
| Regression: 12 classic pages, stub, settings, kill switch | unchanged, no script errors |

Bug found and fixed while testing: the card's button row used a class name the side menu already uses, which added
70 px of empty space under the buttons.
