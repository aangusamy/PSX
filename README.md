# PSX: a modern layer for PeopleSoft

A client-side layer that gives PeopleSoft (Fluid homepage and classic pages) a new homepage, navigation, Ctrl+K search
and a set of productivity features, without changing any delivered object except a small stub at the end of
`PTNUI_MENU_JS`.

## What goes to PeopleSoft (this folder)

| File | Goes into | Notes |
|---|---|---|
| `psx-live.js` | HTML object `PSX_LIVE_JS` | The engine. **Generated**, do not edit; each release replaces only this object |
| `psx-config.js` | HTML object `PSX_CONFIG_JS` | Site settings (template). Listed before `PSX_LIVE_JS` in Branding System Options |
| `psx-stub.js` | end of HTML object `PTNUI_MENU_JS` | Loads `PSX_LIVE_JS` on the Fluid homepage |
| `WEBLIB_PSX.peoplecode.txt` | weblib `WEBLIB_PSX`, field `ISCRIPT1`, FieldFormula | Menu iScripts; optional person card and usage iScripts |

Step by step: [docs/deploy/DEPLOY.md](docs/deploy/DEPLOY.md).

## Sign-in and status pages (`web/`)

Optional. Static pages for the PIA site folder, set in the web profile (Look and Feel tab), in the same designs as the
homepage. Nothing in PeopleSoft itself changes.

| File | Web profile page |
|---|---|
| `web/signon.html` | Signon Page and Signon Error Page |
| `web/signout.html` | Logout Page |
| `web/expire.html` | Expire Page |
| `web/exception.html` | Exception Page |
| `web/maintenance.html` | none: put in place during planned downtime |

Step by step: [docs/deploy/SIGNON.md](docs/deploy/SIGNON.md).

## Other folders

- **`source/`**: the code `psx-live.js` is built from. `psx.js` (homepage, Navigator, Ctrl+K), `psx-modes.js`,
  `psx-themes.js`, `psx-shell.js` (classic pages), one file per feature (`psx-procmon.js`, `psx-hovercard.js`,
  `psx-fill.js`, `psx-smart.js`, `psx-explain.js`, `psx-timeline.js`, `psx-panel.js`, `psx-workspaces.js`,
  `psx-tours.js`, `psx-themebuilder.js`, `psx-usage.js`, `psx-tips.js`), and `psx-live.loader.js`, the loader they are
  placed into.
- **`docs/deploy/`**: [DEPLOY.md](docs/deploy/DEPLOY.md) (deployment, checks, kill switch, rollback),
  [SIGNON.md](docs/deploy/SIGNON.md) (sign-in and status pages),
  [IMPLEMENTATION_PLAN.md](docs/deploy/IMPLEMENTATION_PLAN.md), [EVENT_MAPPING.md](docs/deploy/EVENT_MAPPING.md).
- **`docs/roadmap/`**: [ROADMAP.md](docs/roadmap/ROADMAP.md), features and status, one note per feature.

## Build

After any change in `source/`, from this folder (Node.js):

```
node source/build.js
```

This writes a new `psx-live.js` here with a new version stamp (`__PSX_LIVE__.build` in the browser console).

## Kill switch

`enabled: false` in `PSX_CONFIG_JS` (everyone), `?psx=off` in the address (one browser tab), or the account menu
(one user).
