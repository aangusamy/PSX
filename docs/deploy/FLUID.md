# PSX on Fluid pages

Fluid pages other than the homepage (Manage Absences, Benefits Summary, the Fluid search pages, ...) get the PSX look:

- **PSX top bar**: logo, Ctrl+K search, Navigator button, Tips, Recently visited, Favorites, Notifications, account menu.
  It is the same bar as on the homepage and on classic pages.
- **Title strip**: PeopleSoft's own header, restyled. It keeps PeopleSoft's **Back** button, Accessibility and the
  **Actions** menu (New Window, Add to Homepage, Add to Favorites, My Preferences, Sign Out, ...). The buttons that the
  PSX bar already has are hidden in it.
- **Restyled page**: the page on a white card on the design's background, with PSX fonts, fields, buttons, section
  titles, side panel, lists and PeopleSoft's pop-up windows and messages, in the user's colour design.

The layout of each Fluid page stays PeopleSoft's: nothing is moved, removed or renamed in the page, so PeopleSoft's
scripts (panels, pop-ups, saving) keep working. Phones and screens narrower than `minWidth` keep the delivered pages,
and screen-reader users too. With the dark design (Midnight) the bar and background are dark and the page stays light.

## What has to be installed

The PSX code is already in `PSX_LIVE_JS` (release `2026.11.25` or later). Fluid component pages do not load it by
themselves: Branding System Options only adds its JavaScript to classic pages, and the stub in `PTNUI_MENU_JS` only
runs on the homepage. PeopleTools 8.60 has **Global Event Mapping**, which attaches a script to **every Fluid
component** without changing a delivered object. PSX uses that.

Time needed: about 30 minutes in development, then migrate with a project.

### 1. Application class (App Designer)

New Application Package `PSX_FRAMEWORK` (or add to it if you already made it for [EVENT_MAPPING.md](EVENT_MAPPING.md)),
class `FluidLoader`:

```
import PT_RCF:ServiceInterface;

class FluidLoader extends PT_RCF:ServiceInterface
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

Keep it to these lines. This code runs on every Fluid page, so an error in it breaks every Fluid page. To switch it
off quickly, comment out the two `AddJavaScript` lines and save.

Add the package and the HTML objects `PSX_CONFIG_JS` and `PSX_LIVE_JS` to a project, e.g. `PSX_FRAMEWORK`.

### 2. Related Content Service

PeopleTools > Portal > Related Content Service > Define Related Content Service > Add a New Value:

- Service ID: `PSX_FLUID_LOADER`, Service Name: PSX Fluid loader
- URL Type: **Application Class**
- Root Package ID `PSX_FRAMEWORK`, Path `:`, Application Class ID `FluidLoader`
- Save.

### 3. Register it as Global Event Mapping (one time)

PeopleTools 8.60 has no page for this: it is done with a few lines of PeopleCode, for example in a one-step
Application Engine program `PSX_GEM_REG` (PeopleCode action) that you run once in each environment:

```
import PTCS_GLOBALEVENTMAPPING:*;

Local PTCS_GLOBALEVENTMAPPING:GlobalEventMapping &gem = create PTCS_GLOBALEVENTMAPPING:GlobalEventMapping();
Local boolean &ok = &gem.CreateGlobalEventMappingConfig("PSX_GLOBAL", "PSX_FLUID_LOADER");
```

Before running it, open `PTCS_GLOBALEVENTMAPPING:GlobalEventMapping` in App Designer and check the method's
parameters: in the published example (Jim Marion, "Branding System Options for Fluid", December 2025) the first value is
a name for the configuration and the second the Related Content Service ID. Look in the same class for the method that
removes a configuration, for the rollback.

### 4. Check

1. Clear the web server cache (or wait), sign out and back in.
2. Open a Fluid page, e.g. Manage Absences or Benefits Summary. Expect the PSX top bar, the white title strip with
   Back and the Actions menu (three dots), and the restyled page.
3. F12 > Console: `__PSX_LIVE__` shows `fluid: true` and the build number.
4. Actions menu: Add to Favorites and Sign Out work. Back returns to the previous page.
5. A page with a look-up (magnifier) and a page that saves: the look-up window and the "saved" confirmation show.
6. Classic pages and the homepage look as before.

## Switching it off

- One user: account menu (initials) > **Switch off the new page design** (classic and Fluid pages), or
  **Delivered header** for the current page only.
- One browser tab: `?psx=off` in the address.
- Everyone, Fluid pages only: `fluidShell: false` in `PSX_CONFIG_JS`. Fluid pages then only get the PSX menu button and
  Ctrl+K.
- Everyone, everything: `enabled: false` in `PSX_CONFIG_JS`.
- Single Fluid pages: add a part of their address to `shellExclude`, e.g. `['HGA_SS_REQ_FLU']`.

## Rollback

Remove the Global Event Mapping configuration (step 3), or comment out the two `AddJavaScript` lines (step 1).
Every Fluid page is then delivered again. Nothing delivered was changed.

## The homepage stub

Global Event Mapping also loads PSX on the Fluid homepage, so the stub at the end of `PTNUI_MENU_JS` is no longer
needed to start PSX. It still draws the PSX loading screen at the first sign-in (before the menu is in the browser).
If both load PSX, the second copy does nothing. To have no delivered object changed at all, put the delivered
`PTNUI_MENU_JS` back; the only difference is that a user's very first homepage shows the delivered page for a moment
before PSX.
