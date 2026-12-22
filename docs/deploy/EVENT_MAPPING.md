# Load PSX with Event Mapping (no delivered objects changed)

The steps are in [INSTALL.md](INSTALL.md), Option A. The PeopleCode is in
[PSX_FRAMEWORK.peoplecode.txt](../../PSX_FRAMEWORK.peoplecode.txt).

**If you installed from an earlier version of this page:** its class `PSX_FRAMEWORK:Loader` added only `PSX_LIVE_JS`. The
homepage then does not load `PSX_CONFIG_JS`, so it does not notice changed settings or `enabled: false` until the user
opens a classic page. Add this line above the existing `AddJavaScript` line and save:

```
AddJavaScript(HTML.PSX_CONFIG_JS);
```
