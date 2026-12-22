# Install PSX

PSX is JavaScript that runs in the browser, plus two small iScripts that hand it the user's menu. This guide installs it
from nothing. There are two ways to load it on Fluid pages; everything else is the same for both.

| | Option A: Event Mapping | Option B: small customization |
|---|---|---|
| Delivered objects changed | **None** | One: `PTNUI_MENU_JS` (about 90 lines added at the end) |
| Needs | A1: Event Mapping on the homepage. A2: PeopleTools 8.60 or later | Nothing extra |
| Homepage | Yes | Yes |
| Other Fluid pages | Only with A2 | No |
| Classic pages | Yes (step 4) | Yes (step 4) |
| After a PeopleTools patch | Nothing to redo; test | Check that the stub is still there; add it again if not |
| `enabled: false` reaches the homepage | On the next page, once caches are cleared | Within about 10 minutes |
| Loading screen at the very first sign-in | No: the delivered homepage can show for a moment | Yes |

**Which one?** Use Option A if your site avoids customizations. Use Option B if you want the quickest trial, or if
Event Mapping causes trouble on your homepage. Having both is safe: the second copy of PSX does nothing.

> Install in a development or demo environment first. PSX works on the page's HTML, so test it on your own PeopleTools
> release before you go further.

## Files

| File | Goes into | A | B |
|---|---|---|---|
| `WEBLIB_PSX.peoplecode.txt` | Record `WEBLIB_PSX`, field `ISCRIPT1`, FieldFormula | ✔ | ✔ |
| `psx-config.js` | HTML object `PSX_CONFIG_JS` | ✔ | ✔ |
| `psx-live.js` | HTML object `PSX_LIVE_JS` | ✔ | ✔ |
| `PSX_FRAMEWORK.peoplecode.txt` | Application Package `PSX_FRAMEWORK` | ✔ | |
| `psx-stub.js` | End of the HTML object `PTNUI_MENU_JS` | | ✔ |

Put every new object in one App Designer project, for example `PSX_FRAMEWORK`.

---

# Part 1: common steps (both options)

## 1. Menu iScripts

1. App Designer: new record `WEBLIB_PSX`, type **Derived/Work**, with the delivered field `ISCRIPT1`. Save.
2. Open the PeopleCode of `ISCRIPT1`, event **FieldFormula**. Paste all of `WEBLIB_PSX.peoplecode.txt` and save.
   (The last two parts of the file, the person card and usage analytics, are optional. See step 5b first if you want them.)
3. Permission list that every PSX user has > Web Libraries: add `WEBLIB_PSX` and give **full access** to
   `IScript_NavStamp` and `IScript_NavTree` only.
4. Test, signed in as a normal user (use your own site, portal and node names):
   `/psc/<site>/<portal>/<node>/s/WEBLIB_PSX.ISCRIPT1.FieldFormula.IScript_NavStamp`
   must return text that starts with `PSX2|`.

## 2. Settings: `PSX_CONFIG_JS`

1. Open `psx-config.js` in an editor. `weblib` says where the iScripts are. Change it only if you did not use the record,
   field and event of step 1:

   ```js
   weblib: 'WEBLIB_PSX.ISCRIPT1.FieldFormula',
   ```

2. Change `brand` and `theme` if you like. Leave the rest.
3. PeopleTools > Portal > Branding > Branding Objects > **JavaScript** tab > **Upload JavaScript Object**. Name
   `PSX_CONFIG_JS`, content: the whole file. Save. (App Designer > New > HTML does the same.)

## 3. Engine: `PSX_LIVE_JS`

The same way, create `PSX_LIVE_JS` with the whole content of `psx-live.js`. Never edit this one: each release replaces it.

## 4. Classic pages

PeopleTools > Portal > Branding > Branding System Options > **Additional JavaScript Objects**:

1. Add `PSX_CONFIG_JS`, then `PSX_LIVE_JS`. **The settings must be above the engine** (use Move Up).
2. Save, clear the web server cache, sign out and in again.
3. Open a classic page, for example User Profiles. You should see the PSX top bar and sidebar.

Classic pages work now. Fix any problem here before going on to Fluid.

---

# Part 2, Option A: Event Mapping (no delivered object changed)

## A. Class and service

1. App Designer: new Application Package `PSX_FRAMEWORK` with a class `FluidLoader`. Paste **piece 1** of
   `PSX_FRAMEWORK.peoplecode.txt`:

   ```
   import PT_RCF:ServiceInterface;

   class FluidLoader implements PT_RCF:ServiceInterface
      method execute();
   end-class;

   method execute
      /+ Extends/implements PT_RCF:ServiceInterface.execute +/
      If IsFluidMode() Then
         AddJavaScript(HTML.PSX_CONFIG_JS);
         AddJavaScript(HTML.PSX_LIVE_JS);
      End-If;
   end-method;
   ```

   Both lines are needed, in this order. Without `PSX_CONFIG_JS` the homepage ignores your settings, including the kill
   switch.
2. Define the service:
   - PeopleTools 8.59 and later: PeopleTools > Portal > Event Mapping > Event Mapping Configuration, then the link
     **Event Mapping Services** on the left. Oracle says to use this page for Event Mapping.
   - Earlier releases: PeopleTools > Portal > Related Content Service > **Define Related Content Service** > Add a New
     Value, with URL Type **Application Class**.

   | Field | Value |
   |---|---|
   | Service ID | `PSX_FLUID_LOADER` |
   | Service Name | PSX Fluid loader |
   | Root Package ID | `PSX_FRAMEWORK` |
   | Path | `:` |
   | Application Class ID | `FluidLoader` |

Now do **A1 or A2**, not both.

## A1. Homepage only

PeopleTools 8.59 and later:

1. PeopleTools > Portal > Event Mapping > **Event Mapping Configuration** > **Add Configuration**.
2. Search for the content reference **Fluid Homepage** (component `PT_LANDINGPAGE`). The search only works when the menu
   search definition `PTPORTALREGISTRY` is deployed and indexed.
3. Enter this row and save:

   | Field | Value |
   |---|---|
   | Event Level | Component |
   | Event Name | PostBuild |
   | Service ID | `PSX_FLUID_LOADER` |
   | Processing Sequence | **Post** (never Override: that would switch off the delivered homepage code) |
   | Sequence Number | `1`, or the next free number if there are other rows |
   | Enable | Ticked |

Earlier releases: PeopleTools > Portal > Related Content Service > Manage Related Content Service > **Event Mapping**. Tick
**Include hidden Crefs**, open Fluid Structure Content > Fluid PeopleTools > Fluid PeopleTools Framework > **Fluid
Homepage**, and enter the same values under Component level events. Page names differ a little by release.

You can map the same service to other Fluid components one by one.

## A2. Every Fluid page, homepage included (PeopleTools 8.60 or later)

This uses Global Event Mapping, which runs a class in the PostBuild event of all components. Oracle
delivers no setup page for it in 8.60, so it is registered with PeopleCode.

1. App Designer: new Application Engine program `PSX_GEM_REG` with one PeopleCode step. Paste **piece 2** of
   `PSX_FRAMEWORK.peoplecode.txt`:

   ```
   import PTCS_GLOBALEVENTMAPPING:*;

   Local PTCS_GLOBALEVENTMAPPING:GlobalEventMapping &gem = create PTCS_GLOBALEVENTMAPPING:GlobalEventMapping();
   Local boolean &ok = &gem.CreateGlobalEventMappingConfig("PSX_GLOBAL", "PSX_FLUID_LOADER");
   If Not &ok Then
      Error ("PSX: the Global Event Mapping configuration was not created.");
   End-If;
   ```

2. Run it **once** in each environment, after the service from step A exists there.
3. Check: `SELECT * FROM PSPTCSSRVCONF WHERE PORTAL_OBJNAME = 'PTCS_EVMAP_GBL_PSX_GLOBAL'` returns a row.

The class now runs on every Fluid page, so an error in it affects every Fluid page. Keep it as short as it is. It
also runs for components inside a page, such as tiles and pop-up windows; there PSX sees that it is not the main page and
does nothing. What Fluid pages look like with PSX: [FLUID.md](FLUID.md).

## A3. If you had the PSX stub before

Once A1 or A2 works, put the delivered `PTNUI_MENU_JS` back from your backup. Take out only the PSX stub if your site has
other changes in that object.

Go to **Part 3**.

---

# Part 2, Option B: small customization of `PTNUI_MENU_JS`

`PTNUI_MENU_JS` is the delivered HTML object that the Fluid homepage always loads. You add one block at its end. The
block only finds and loads `PSX_LIVE_JS` and `PSX_CONFIG_JS`, so later PSX releases do not touch this object again.

1. **Back up**: App Designer, open the HTML object `PTNUI_MENU_JS`, put it in a project and export it to file.
2. Go to the **very end**. Do not change or remove anything that is there: this is PeopleSoft's own homepage code.
3. If an older PSX stub is there (it starts with `/* PSX stub for PTNUI_MENU_JS.`), delete that block only.
4. Paste the whole of `psx-stub.js` on a new line at the end. Save.
5. Check access: the stub reads the two objects through the delivered iScript `WEBLIB_PTBR.ISCRIPT1.FieldFormula.IScript_GET_JS`.
   Normal users need Web Library access to it.
6. Write it down in your customization log: object `PTNUI_MENU_JS`, block added at the end, source `psx-stub.js`. It will
   show in compare reports, and a PeopleTools patch can replace the object. If that happens, repeat steps 1 to 4 on the
   **new** delivered version; never paste an old copy of the whole object over it.

---

# Part 3: check, both options

Clear the web server cache, close the browser and sign in again. Test **as a normal user**, not only as PS.

| Check | Expected |
|---|---|
| Homepage | PSX homepage; tiles open; no script error in F12 > Console |
| Console on the homepage: `__PSX_LIVE__` | `source` is `server` or starts with `browser-cache`, no `error` |
| Console: `__PSX_STUB__` | Option A: `undefined`. Option B: `iscript` or `cache` |
| Classic page (User Profiles) | Top bar, sidebar with the page tabs; search, look-up and save work |
| Fluid page (A2 only) | Top bar, Back and Actions menu work; `__PSX_LIVE__.fluid` is `true` |
| Address with `?psx=off` | Delivered page. `?psx=on` brings PSX back |
| Kill switch: `enabled: false` in `PSX_CONFIG_JS`, clear the cache | Every page as delivered. **Test this before production** |

## 5b. Optional parts

The person card (hover cards) and the shared usage counts need extra iScripts, access and, for usage, a table:
[DEPLOY.md](DEPLOY.md), steps 5 and 5b, with `WEBLIB_PSX` / `ISCRIPT1` / FieldFormula in place of the names used there.
`IScript_PersonCard` returns the person's preferred e-mail, which can be a private address. Review it with your security team before you give access.

## Move to the next environment

- **By project**: record `WEBLIB_PSX`, HTML objects `PSX_CONFIG_JS` and `PSX_LIVE_JS`; Option A also the package
  `PSX_FRAMEWORK` and the program `PSX_GEM_REG`; Option B also `PTNUI_MENU_JS`.
- **Repeat there**: permission list access, Branding System Options (step 4), and for Option A the service definition
  and A1 or A2. (8.59 and later: the A1 page has an **Add to Project** link that puts the mapping in a data project.)

## New PSX release

Replace the content of `PSX_LIVE_JS`, clear the cache. Your settings, the class and the stub stay as they are, unless the
release notes say otherwise.

## Switch off and remove

| What | How |
|---|---|
| Everyone, now | `enabled: false` in `PSX_CONFIG_JS`, clear the cache |
| One browser tab | `?psx=off` in the address |
| Option A, emergency | Comment out the two `AddJavaScript` lines in `FluidLoader`, save |
| Remove A1 | Untick **Enable** on the PostBuild row, or remove the row |
| Remove A2 | Run piece 3 of `PSX_FRAMEWORK.peoplecode.txt` once: `DeleteGlobalEventMappingConfig("PSX_GLOBAL")` |
| Remove B | Delete the stub block from the end of `PTNUI_MENU_JS`, or restore the backup |
| Remove everything | Also take both objects out of Branding System Options, then delete the PSX objects |

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Option A: `__PSX_LIVE__` is not defined on the homepage | The mapping does not run, or the cache is old | Check the row (PostBuild, the right content reference) and the service's class path; clear the cache |
| Option A: the homepage or a tile is drawn wrongly, also with `?psx=off` | Adding JavaScript through Event Mapping has been [reported to disturb the Fluid homepage](http://blog.jsmpros.com/2017/08/event-mapping-fluid-landing-page-dot.html) on some releases | Remove the mapping and use Option B for the homepage |
| Option A: the class does not save | `PSX_CONFIG_JS` or `PSX_LIVE_JS` does not exist yet | Do steps 2 and 3 first |
| Option B: "attachSwiping is not defined" on the homepage | Delivered code was removed from `PTNUI_MENU_JS` | Restore the backup, add the stub again |
| Option B: works for PS, not for normal users | No access to `WEBLIB_PTBR` | Step B5 |
| `__PSX_LIVE__.source` is `delivered-menu fallback` | The iScripts are not reachable: wrong `weblib` or no access | Steps 1 and 2 |
| Settings are ignored | `PSX_CONFIG_JS` missing or after `PSX_LIVE_JS` | Step 4 and the class in step A |

## References

- Oracle: [Mapping Application Class PeopleCode to Component Events](https://docs.oracle.com/cd/F82753_01/pt860pbr3/eng/pt/tprt/MappingApplicationClassPeopleCodeToComponentEvents.html),
  [Creating Service Definitions for Event Mapping](https://docs.oracle.com/cd/F86650_01/pt859pbr5/eng/pt/tprt/CreatingServiceDefinitionsForEventMapping.html),
  [GlobalEventMapping class methods](https://docs.oracle.com/cd/F98181_01/pt861pbr3/eng/pt/tpcr/GlobaleventmappingClassMethods.html)
- Jim Marion, [Jim's PeopleSoft Journal, 2025](https://blog.jsmpros.com/2025/): Global Event Mapping for Fluid
