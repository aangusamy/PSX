# 02: Settings object, version stamp, kill switch

Status: done in code and tested in my session (2026-11-19); deploy steps below

## What changed

| Piece | What it does |
|---|---|
| `PSX_CONFIG_JS` (new HTML object, template [psx-config.js](../../psx-config.js)) | Holds only `window.PSX_CONFIG = {...}`: the site's own settings. A PSX release replaces `PSX_LIVE_JS` and never touches this object |
| `enabled: false` | Kill switch: every page stays exactly as delivered, for everyone |
| `?psx=off` / `?psx=on` in the address | Switches PSX off or on for one browser tab (support, testing, regression runs) |
| Version stamp | `build.js` writes `YYYY.MM.DD-xxxxxx` (date + code of the sources). Shown in `__PSX_LIVE__.build` and at the bottom of the account menu |

## How the settings reach each page

- **Classic pages:** Branding System Options loads `PSX_CONFIG_JS` before `PSX_LIVE_JS`. The engine also keeps a copy of
  the settings in the browser.
- **Homepage:** the engine starts with the kept copy, so the homepage does not wait. If the copy is over 10 minutes old,
  the stub fetches `PSX_CONFIG_JS` again (through `IScript_GET_JS`) behind the page. If there is no copy yet, the
  settings are loaded before the engine.
- **When settings take effect:**
  - classic pages: on the next page;
  - homepage: within about 10 minutes, or straight away once a classic page has been opened.
- **No `PSX_CONFIG_JS` on the server:** PeopleSoft answers with an empty response and the defaults apply. The stub
  remembers that, so it does not ask on every load.

## Test (my session, settings served by the test)

| Step | Result |
|---|---|
| Homepage + classic page | Settings applied (brand "PSX Test") |
| Account menu | `PSX 2026.11.19-4fb041` |
| `?psx=off` | Delivered header on this and the next page in the tab; `?psx=on` restores PSX |
| `enabled: false` | First homepage load refreshed the settings; the next homepage load and classic pages stayed fully delivered |
| Alerts / script errors | none |

## Deploy (once)

1. **New HTML object `PSX_CONFIG_JS`:** content = [psx-config.js](../../psx-config.js), with `weblib` and `brand` set for the
   site.
2. **Branding System Options > Additional JavaScript Objects:** add `PSX_CONFIG_JS` and move it above `PSX_LIVE_JS`.
3. **`PSX_LIVE_JS`:** the new `psx-live.js`.
4. **`PTNUI_MENU_JS`:** replace the stub at the end with the new [psx-stub.js](../../psx-stub.js). The stub changed: it now
   loads the settings too.
5. Save all three objects and clear the cache.
