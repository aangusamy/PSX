# PSX as an app (home screen and app window)

PeopleSoft with PSX can be installed like an app: an icon on the phone's home screen, or on a computer its own window
from the taskbar or Dock. It opens full screen without the browser's address bar. It is still the same PeopleSoft at
the same address, with the same sign-in and security; nothing is stored on the phone.

PSX offers it by itself, once the files below are on the web server:

| Where | What the user sees |
|---|---|
| Android (Chrome, Edge, Samsung Internet) | A card on the phone homepage, "Get the PSX app", with **Install**: one tap opens Android's own "Install app" dialog |
| iPhone and iPad (Safari) | The same card with **Show me how**: the steps (Share, Add to Home Screen, Add). Apple lets no website install itself |
| Phone, any browser | **Add PSX to home screen** in the PSX menu (the round account button), whenever the user wants it |
| Chrome or Edge on a computer | **Install PSX as an app** in the account menu |
| Opened from the icon | Nothing is offered |

"Not now" on the card hides it for 30 days. The menu line stays.

## 1. Files

Copy the content of `web/app/` into the root of `PORTAL.war`, on every web server:

```
<PS_CFG_HOME>/webserv/<domain>/applications/peoplesoft/PORTAL.war/
  psx-sw.js                      only used with appOffline: true (step 3)
  psx/manifest.json              the app's name, icons, colours and where it opens
  psx/start.html                 where the icon opens: goes on to the PeopleSoft homepage
  psx/icon-192.png
  psx/icon-512.png
  psx/icon-maskable-512.png      Android, cut to the phone's icon shape
  psx/apple-touch-icon.png       iPhone and iPad
```

Check in a browser that `https://<your server>/psx/manifest.json` shows the file (no sign-in needed).

Before copying, check two things:

- **`psx/start.html`**: `var SITE = 'ps'` is the site name (the part after `/psp/` in your address). It is only used until PSX has run once in that browser; after that the icon opens the homepage of the site PSX last ran on.
- **`psx/manifest.json`**: `name` and `short_name` (under the icon, at most 12 characters) can be changed, for example to your company's name for PeopleSoft. The colours are the Royal design's.

To use your own icons, replace the four PNG files with images of the same size. In `icon-maskable-512.png`, keep the
logo inside the middle 80%, because Android cuts the edges to its icon shape.

## 2. Switch it on

In `PSX_CONFIG_JS`:

```js
installable: true,
```

Save and clear the cache. PSX then adds the app description to the pages and offers the install as above.

## 3. Offline page (optional)

```js
appOffline: true,
```

When the app is opened without a connection, it shows a PSX "No connection" page with **Try again**, instead of the
browser's error page. It uses `psx-sw.js` (a service worker) from the root of `PORTAL.war`. It keeps nothing and
changes nothing: every page and file still comes from the server, and only full-page openings pass through it (not
frames, forms or downloads).

To take it away again, set `appOffline: false`. PSX then removes it from each browser on the next page. If PSX
cannot run, replace the content of `psx-sw.js` with:

```js
self.addEventListener('install',function(){self.skipWaiting()});self.addEventListener('activate',function(){self.registration.unregister()});
```

## Requirements

- **HTTPS**, at the address users will keep using. The icon remembers the address it was installed from.
- **Android:** Chrome decides when the install is ready (it needs the files above and HTTPS). If someone already
  installed it, the card does not show.
- **iPhone:** the app has its own sign-in, separate from Safari's, so users sign in once more the first time they open it.

## Company phones (no action by users)

With a device management tool (Microsoft Intune, Workspace ONE, Jamf), IT can put the icon on every managed phone:

- **iPhone:** a Web Clip with the address `https://<your server>/psx/start.html`, the name, and `apple-touch-icon.png`. Tick "Full Screen".
- **Android:** a managed web app (Intune: "Managed Google Play web link") with the same address and `icon-512.png`, display "Full screen" or "Standalone".

## Notes

- A PIA redeploy (or a DPK run) can rebuild `PORTAL.war` and drop files that are not delivered. Keep a copy of
  `web/app/` and copy it again after a redeploy.
- Sign out and the sign-in pages work in the app as in the browser.
- PeopleSoft's "New Window" and links to other sites open in the browser.
