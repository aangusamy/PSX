# Load PSX on Fluid with Event Mapping (no delivered objects changed)

Result: the Fluid homepage loads `PSX_LIVE_JS` itself, so `PTNUI_MENU_JS` can go back to delivered.
Classic pages keep loading `PSX_LIVE_JS` through Branding System Options > Additional JavaScript Objects.
If both load it, the second copy does nothing (the script checks `window.__PSX_LIVE__`).

## 1. Application Package (App Designer)

New Application Package `PSX_FRAMEWORK`, class `Loader`:

```
import PT_RCF:ServiceInterface;

class Loader implements PT_RCF:ServiceInterface
   method execute();
end-class;

method execute
   /+ Extends/implements PT_RCF:ServiceInterface.execute +/
   AddJavaScript(HTML.PSX_LIVE_JS);
end-method;
```

Save. Add `PSX_FRAMEWORK` and the HTML object `PSX_LIVE_JS` to project `PSX_FRAMEWORK`.

## 2. Service definition

PeopleTools > Portal > Related Content Service > Define Related Content Service

- Service ID: `PSX_LOADER`, Label: PSX Loader
- URL Type: **Application Class**
- Root Package `PSX_FRAMEWORK`, Path `:`, Class `Loader`
- Save.

## 3. Map it to the Fluid homepage

PeopleTools > Portal > Related Content Service > Manage Related Content for Event Mapping

1. Click **Event Mapping**.
2. Open the content reference: Fluid Structure Content > Fluid PeopleTools > Fluid PeopleTools Framework > **Fluid Homepage**
   (component `NUI_FRAMEWORK.PT_LANDINGPAGE`; search for "Homepage" if your tree differs).
3. Configure Event Mapping, Component level events:
   - Event Name: **PostBuild**
   - Service ID: `PSX_LOADER`
   - Processing Sequence: `1`
4. Save.

Optional: map the same service to other Fluid components to get the PSX top bar there too.

## 4. Switch PTNUI_MENU_JS back

1. Restore the delivered `PTNUI_MENU_JS` content (from a backup project or a copy from another environment).
2. Clear the cache, then sign out and back in.
3. Check: on the homepage, F12 > Network should show `PSX_LIVE_JS_MIN_*`, and `window.__PSX_LIVE__` should have a value in the console.

Do step 4 only after step 3 is confirmed working.

## Releases from now on

Paste the new `psx-live.js` into `PSX_LIVE_JS` only. Classic and Fluid both pick it up.

## Uninstall

- Delete the Event Mapping row (step 3).
- Remove `PSX_LIVE_JS` from Branding System Options.
