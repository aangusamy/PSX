# PSX: implementation plan

PSX replaces the PeopleSoft Fluid homepage and gives every classic page a new top bar, sidebar, banner and skin.
It runs only in the browser. No delivered page, record or PeopleCode is changed, and removing two settings undoes it.

## 1. What we built

| Part | What it does |
|---|---|
| **New homepage** (Fluid) | Replaces the delivered landing page with the PSX top bar, sidebar, Navigator, Ctrl+K search, favorites, recently visited, notifications, themes and modes |
| **Classic shell** | On every classic page, hides the delivered header and adds the PSX top bar, a sidebar listing the component's tabs (clicking one clicks the real tab), and a banner with breadcrumb and title |
| **Classic skin** | A restyle (fonts, buttons, fields, grids) put into the page frame and into lookup pop-ups. Fields stay where PeopleSoft puts them, with the same PeopleCode, save and prompts |
| **Menu iScripts** | `IScript_NavStamp` (changes when the menu or roles change) and `IScript_NavTree` (the user's menu as JSON, with the security of the Portal Registry) |
| **Menu cache** | The menu is saved in the browser and reused until the stamp changes, so returning users see the homepage straight away |
| **Fallback** | Without the iScripts, the menu is read from the delivered menu. If PSX fails, the delivered header comes back after 8 seconds |
| **User controls** | Account menu: "Delivered header" (for one page view) and "Switch off the new page design" (per user, with a "New design" button to switch it back on) |
| **Accessibility** | Users with Screen Reader Mode on keep the delivered pages |

Tested live on the HCM dev instance (PeopleTools 8.6x, `DEFAULT_THEME_FLUID`, Tangerine classic), with 0 script errors:
- homepage
- User Profiles: search, results, tabs, lookup
- Navigator, search, account menu, off switch

Other classic pages and other instances have not been tested yet.

## 2. Objects

| Object | Type | Contents |
|---|---|---|
| `PSX_LIVE_JS` | HTML object | Built `psx-live.js`, the one engine for classic and Fluid |
| `WEBLIB_PSX` (or any WEBLIB record) | Derived record + FieldFormula PeopleCode | The two iScripts from `WEBLIB_PSX.peoplecode.txt` |
| `PSX_CONFIG_JS` | HTML object | The site's settings, `psx-config.js` |
| `PSX_FRAMEWORK:FluidLoader` | Application class | Adds `PSX_CONFIG_JS` and `PSX_LIVE_JS` to Fluid pages, through Event Mapping |
| `PSX_FLUID_LOADER` | Related content service | Points to the application class |
| Permission list entry | Web Libraries | Access to `WEBLIB_PSX` iScripts |
| Project `PSX_FRAMEWORK` | App Designer project | All of the above, for moving between environments |

## 3. Installation steps (per environment)

1. **iScripts**
   1. Create the derived record `WEBLIB_PSX` with field `ISCRIPT1`.
   2. Paste the PeopleCode into its FieldFormula event and save.
   3. Grant Web Library access on a permission list that all users have.
   4. Test: `/psc/<site>/<portal>/<node>/s/WEBLIB_PSX.ISCRIPT1.FieldFormula.IScript_NavStamp` should return text starting with `PSX2|`.
2. **Engine**
   1. In `psx-config.js`, set `weblib:` to `'WEBLIB_PSX.ISCRIPT1.FieldFormula'` and create the HTML object `PSX_CONFIG_JS` from it.
   2. Create the HTML object `PSX_LIVE_JS` and paste the file in.
3. **Classic pages:** in PeopleTools > Portal > Branding > Branding System Options > Additional JavaScript Objects, add `PSX_CONFIG_JS`, then `PSX_LIVE_JS`, and save.
4. **Fluid homepage:** use Event Mapping (see [INSTALL.md](INSTALL.md)):
   1. Create the `PSX_FRAMEWORK:FluidLoader` application class.
   2. Create the `PSX_FLUID_LOADER` related content service.
   3. Map it to the Fluid Homepage content reference, event **PostBuild**.

   Or, as a small customization: paste `psx-stub.js` at the end of `PTNUI_MENU_JS` (INSTALL.md, Option B).
5. **Cache:** clear the web and app server caches, then sign out and back in.
6. **Check:**
   1. Homepage and a classic page both show the new design.
   2. In the browser console, `__PSX_LIVE__` shows `source` as `server` or `browser-cache` and has no `error`.

## 4. Rollout

| Phase | Who | Goal |
|---|---|---|
| 1. Dev | Developers | Install, test the main classic pages (search, tabs, grids, lookups, save, Process Monitor, Query) |
| 2. Test/UAT | Pilot users | Gather feedback; add problem pages to `shellExclude` |
| 3. Production | Everyone | Users can still switch it off for themselves |

Classic pages to check per product:
- **HCM:** Job Data, Personal Data, Add a Person
- **FSCM:** Vouchers, Requisitions, Journal Entry
- **All products:** Process Monitor, Query Manager, Report Manager

## 5. Releases

1. Change the source in `source/` (`psx.js`, `psx-shell.js`, a feature file, `psx-live.loader.js`).
2. Run `node source/build.js`, then the smoke test.
3. Run the headless test pass on the dev instance.
4. Paste the new `psx-live.js` into `PSX_LIVE_JS` only. Classic and Fluid both pick it up.
5. Clear the cache.

## 6. Turning it off

| Scope | How |
|---|---|
| One user | Account menu > "Switch off the new page design" |
| One page | Add part of its URL to `shellExclude` in the config |
| Everyone, classic | Remove `PSX_LIVE_JS` from Branding System Options |
| Everyone, Fluid | Delete the Event Mapping row (or restore `PTNUI_MENU_JS`) |

## 7. Next work

1. **Separate settings:** move the settings into their own object `PSX_CONFIG_JS`, so upgrades never overwrite a site's settings.
2. **Version stamp and kill switch:** a version stamp in `__PSX_LIVE__`, plus a config flag to switch PSX off for everyone.
3. **Role-based rollout:** only users with the `PSX_USER` role get PSX.
4. **Event Mapping on more Fluid components:** for the PSX top bar on other Fluid pages.
5. **More classic page testing:** skin adjustments where needed.
6. **Optional:** right rail, KPI tiles from iScripts.

## 8. Risks

| Risk | Mitigation |
|---|---|
| PeopleTools patch changes the classic header or element IDs | Fallback restores the delivered header; re-test after each patch |
| A classic page with a custom layout looks wrong | `shellExclude` list; skin fixes |
| Older PeopleTools (8.55 and earlier) | Not tested; check before rollout |
| `PTNUI_MENU_JS` overwritten by a patch | Use Event Mapping instead |
