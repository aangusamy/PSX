# PSX deploy: release 2026.11.20 (build `2026.11.20-0f46f5`)

> **First installation?** Use [INSTALL.md](INSTALL.md). This page upgrades an instance that already has PSX, with the
> object names used on that instance.

Covers roadmap items 1–9 and 11–16:
- performance pass;
- `PSX_CONFIG_JS`, kill switch and version stamp;
- one engine copy;
- classic page fixes;
- Fill from text;
- hover cards;
- process dashboard;
- smart search;
- error explainer;
- record timeline;
- right-hand panel;
- personal workspaces;
- page tours and tour builder;
- theme builder;
- usage analytics (counts stay in the browser unless you install step 5b).

Time needed: about 15 minutes, plus 10 minutes for the optional hover-card iScript (step 5). Nothing delivered is modified except the end of `PTNUI_MENU_JS`, which already holds
the PSX stub.

## What you need

From the top folder of this repository:

| File | Goes into |
|---|---|
| `WEBLIB_PSX.peoplecode.txt` | derived record `WEBLIB_PSX`, field `ISCRIPT1`, FieldFormula (step 0) |
| `psx-config.js` | **new** HTML object `PSX_CONFIG_JS` |
| `psx-live.js` | HTML object `PSX_LIVE_JS` (replace all content) |
| `psx-stub.js` | end of HTML object `PTNUI_MENU_JS` (replace the old stub only) |

## Before you start

1. Note the current version: open any classic page, press F12 > Console, type `__PSX_LIVE__.build`.
   - It shows `undefined` on the current build. That's expected: the version stamp is new.
2. Back up the current content of `PSX_LIVE_JS` and `PTNUI_MENU_JS`, either into an App Designer project or by
   copying the text into files.

## Steps

### 0. Create the derived record and add the iScripts
The iScripts give PSX the signed-in user's menu. **Skip this step if `IScript_NavStamp` and `IScript_NavTree` are already
installed**, for example in `WEBLIB_AI_ISCRI`; keep using that record and set `weblib` to it in step 1.

1. **Create the record:** App Designer > File > New > **Record**.
   1. Insert > Field: `ISCRIPT1` (a delivered field; do not change it).
   2. **Record Type** tab: **Derived/Work**. It has no table, so there is nothing to build.
   3. Save as `WEBLIB_PSX`. The name must start with `WEBLIB_`, or PeopleSoft does not offer it under Web Libraries.
2. **Add the PeopleCode:** right-click the field `ISCRIPT1` > View PeopleCode, and choose the event **FieldFormula**.
   Paste all of `WEBLIB_PSX.peoplecode.txt` and save. The person card and usage functions in it are optional and stay
   unreachable until you give access to them (steps 5 and 5b).
3. **Give access:** PeopleTools > Security > Permissions & Roles > Permission Lists. Open a permission list that every PSX
   user has > **Web Libraries** tab.
   1. Add a row: `WEBLIB_PSX`, then **Edit**.
   2. Set `ISCRIPT1.FieldFormula.IScript_NavStamp` and `ISCRIPT1.FieldFormula.IScript_NavTree` to **Full Access**. Leave
      the others at No Access.
   3. OK, then Save.
4. **Test**, signed in as a normal user (use your own site, portal and node names):
   - `/psc/ps/EMPLOYEE/HRMS/s/WEBLIB_PSX.ISCRIPT1.FieldFormula.IScript_NavStamp` returns text that starts with `PSX2|`.
   - `/psc/ps/EMPLOYEE/HRMS/s/WEBLIB_PSX.ISCRIPT1.FieldFormula.IScript_NavTree` returns JSON with your menu, ending with
     `"errors":0,"lastError":""}`.
5. Add the record to your App Designer project, so it moves to the next environment with the other objects. Permission
   list access is set again there, or migrated the way your site normally does.

### 1. Create `PSX_CONFIG_JS`
1. PeopleTools > Portal > Branding > Branding Objects > **JavaScript** tab > **Upload JavaScript Object**
   (or App Designer > New > HTML).
2. Name: `PSX_CONFIG_JS`. Content: all of `psx-config.js`.
3. Check these settings:
   - `weblib`: the record, field and event that hold the iScripts.
     - Created in step 0: `'WEBLIB_PSX.ISCRIPT1.FieldFormula'` (what the file ships with).
     - Already in `WEBLIB_AI_ISCRI`: **change it to `'WEBLIB_AI_ISCRI.AI_ISCRIPT.FieldDefault'`**.

     With a wrong value PSX falls back to the slower delivered menu.
   - `enabled: true`.
   - `brand`, `theme`, `shellExclude`: as you like.
4. Save.

### 2. Branding System Options
1. PeopleTools > Portal > Branding > Branding System Options > **Additional JavaScript Objects**.
2. Add a row: `PSX_CONFIG_JS`.
3. Select it and use **Move Up** until it is **above** `PSX_LIVE_JS`. The order matters: settings first, then the engine.
4. Save.

### 3. Replace `PSX_LIVE_JS`
1. Open `PSX_LIVE_JS`.
2. Select all, delete, paste all of `psx-live.js`.
3. Save.

### 4. Replace the stub in `PTNUI_MENU_JS`
1. Open `PTNUI_MENU_JS` and scroll to the end. You'll see three parts:
   1. PeopleSoft's own code (starts with `function SetGridSize(e,autoTileSize)`): **keep**.
   2. Your other custom script, ending with `...': ' + e.message); } catch (x) { } });})();`: **keep**.
   3. The PSX stub, starting with `/* PSX stub for PTNUI_MENU_JS.` (or with `(function () {` followed by
      `if (window.top !== window || window.__PSX_STUB__) return;`): **replace**.
2. Delete part 3 to the end and paste all of `psx-stub.js` in its place.
3. Save.

### 5. (Optional) Hover cards: install `IScript_PersonCard`
Without this step everything else works; hover cards stay off on their own.
1. **Check the security view:** confirm `PS_PERALL_SEC_QRY` exists with OPRID and EMPLID, for example
   `SELECT COUNT(*) FROM PS_PERALL_SEC_QRY WHERE OPRID = 'PS'`. If your site uses another person security view, change
   `&SEC_VIEW` in the function.
2. **Add the PeopleCode** (already there if you did step 0; the names below are for `WEBLIB_AI_ISCRI`, use `WEBLIB_PSX`,
   `ISCRIPT1` and FieldFormula instead if you created that): in App Designer, open `WEBLIB_AI_ISCRI`, field `AI_ISCRIPT`, event **FieldDefault** (where
   `IScript_NavStamp` is). Paste `PcVal` and `IScript_PersonCard` from the end of `WEBLIB_PSX.peoplecode.txt`, below the
   existing functions, and save.
3. **Grant access:** on the permission list that has the other two iScripts, Web Libraries > `WEBLIB_AI_ISCRI` > Edit,
   give `IScript_PersonCard` full access.
4. **Test it:** open `/psc/ps/EMPLOYEE/HRMS/s/WEBLIB_AI_ISCRI.AI_ISCRIPT.FieldDefault.IScript_PersonCard?id=<your EMPLID>`.
   It should return `{"ok":true,...}`.

### 5b. (Optional) Usage analytics for everyone
Without this step usage is counted in each browser only (`analytics: 'local'`); nothing is sent.
1. App Designer: new fields `PSX_KIND` (Char 10), `PSX_NAME` (Char 254), `PSX_COUNT` (Number 9). New record `PSX_USAGE`
   (SQL Table), keys in this order: `OPRID`, `ASOFDATE`, `PSX_KIND`, `PSX_NAME`; then `PSX_COUNT`. Build > Create table.
2. Paste `PsxYmd`, `IScript_PSXLog`, `PsxTop` and `IScript_PSXStats` from the end of `WEBLIB_PSX.peoplecode.txt` into the
   same weblib event, save (already there if you did step 0).
3. Access: `IScript_PSXLog` on the permission list that has `IScript_NavStamp` (everyone); `IScript_PSXStats` only on
   the permission list of the people who may see usage.
4. In `PSX_CONFIG_JS`: `analytics: 'server'` (and `analyticsAnonymous: true` if user IDs must not be stored).
5. Test: Ctrl+K > Usage analytics > Everyone.

### 6. Clear caches
1. Clear the web server cache, or the PeopleTools cache if you normally do.
2. Close the browser, or use a private window.
3. Sign in.

## Check (5 minutes)

| Check | How | Expected |
|---|---|---|
| Version | Classic page, F12 > Console: `__PSX_LIVE__.build` | `2026.11.20-0f46f5` |
| Version in the UI | Account menu (initials, top right) | `PSX 2026.11.20-0f46f5` at the bottom |
| Settings loaded | Console: `PSX_CONFIG` on a classic page | your settings object |
| Homepage | Open the homepage | new homepage, no alert |
| Classic page | User Profiles | new top bar, sidebar with page tabs |
| Tab switch | Add `?psx=off` to a classic page address | delivered page; `?psx=on` brings PSX back |
| Normal user | Sign in as an employee (not PS) and open the homepage | new homepage; if not, see Troubleshooting |
| Process dashboard | Homepage > right column > Processes > Show, or Ctrl+K "process" | list matching Process Monitor |
| Fill from text | Roles > open a role > banner > Fill from text > `Description: test` > Match fields > Fill | field filled, "Review the page and press Save" (don't save) |
| Smart search | Ctrl+K, type `dept 10000`, Enter | Department 10000 opens directly; Ctrl+K again shows it under Recent records |
| Error explainer | Job Data > Search with nothing entered | PeopleSoft's message, below it "What this means" and "Go to the search field"; that button closes the message and puts the cursor in Empl ID |
| Record timeline | `dept 10000` in Ctrl+K > banner > Timeline | 3 dated rows, newest first, with the fields that changed; your page unchanged |
| Right-hand panel | `dept 10000` > banner > Panel | keys Set ID / Department, related records KUNY00 and KU0005, notes, page moves over |
| Personal workspaces | Homepage > sidebar > + New workspace > name > Add pages | your workspace with tiles; still selected after a reload |
| Page tours | `dept 10000` > Ctrl+K "Tour builder" > + Pick element > click Effective Date > type a text > Preview | the field is outlined with your text; Discard draft afterwards |
| Theme builder | Ctrl+K "Theme builder" > Start from Forest | page turns green at once; close: your design is back (publish only when you want it) |
| Usage analytics | Use a few pages, then Ctrl+K "Usage analytics" | This browser: your pages, searches and features counted |
| Tips | Light bulb in the top bar (yellow dot = new release) | "What PSX can do" list; Try it on "Open a record directly" types `dept 10000` into Ctrl+K |
| Hover cards (only after step 5) | Departments > open one > point at Manager ID | person card |

## Kill switch (keep this handy)

- **Everyone:** in `PSX_CONFIG_JS` set `enabled: false`, save, clear the cache.
  - Classic pages: delivered from the next page.
  - Homepage: within about 10 minutes, or straight away for users who open any classic page.
- **One browser tab:** add `?psx=off` to the address (`?psx=on` to undo).
- **One user, permanently:** account menu > Switch off the new page design.

## Rollback

- **Undo the stub:** paste the backed-up `PTNUI_MENU_JS` back.
- **Undo the engine:** paste the backed-up `PSX_LIVE_JS` back.
- **Undo the settings object:** remove `PSX_CONFIG_JS` from Branding System Options. The engine then uses its built-in
  defaults.
- Clear the cache after any of these.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Alert "attachSwiping is not defined" on the homepage | PeopleSoft's own code was removed from `PTNUI_MENU_JS` | Restore the backup; replace only the stub part |
| Homepage delivered for a normal user, fine for PS | User lacks access to `WEBLIB_PTBR` (`IScript_GET_JS`) or to the menu iScripts | Check in the console: `__PSX_STUB__` and `__PSX_LIVE__`; add Web Library access on a common permission list |
| Settings ignored on classic pages | `PSX_CONFIG_JS` listed after `PSX_LIVE_JS` | Move it up in Branding System Options |
| `__PSX_LIVE__.source` says `disabled (this tab…)` | `?psx=off` was used in this tab | Open any page with `?psx=on` |
| Hover cards never show | iScript not installed, or the first lookup failed in this browser tab | Install step 5; open a new tab (the switch-off lasts one browser session) |
| Fill from text: "PeopleSoft showed a message…" | PeopleSoft rule, for example changing the current effective-dated row | Add a row (+) or use Correct History first, then fill |
| Old version still showing | Browser or web server cache | Clear the cache; check the `PSX_LIVE_JS_MIN_<n>.js` number in F12 > Network |
