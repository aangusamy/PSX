# PSX: a modern layer for PeopleSoft

A client-side layer that gives PeopleSoft (Fluid homepage and classic pages) a new homepage, navigation, Ctrl+K search
and a set of productivity features, without changing any delivered object except a small stub at the end of
`PTNUI_MENU_JS`.

## What goes to PeopleSoft

| File | HTML object | Notes |
|---|---|---|
| `psx-live.js` | `PSX_LIVE_JS` | The engine. **Generated** by `node build.js`; each release replaces only this object |
| `psx-config.js` | `PSX_CONFIG_JS` | Site settings (template). Listed before `PSX_LIVE_JS` in Branding System Options |
| `psx-stub.js` | end of `PTNUI_MENU_JS` | Loads `PSX_LIVE_JS` on the Fluid homepage |
| `WEBLIB_PSX.peoplecode.txt` | weblib PeopleCode | Menu iScripts; optional person card and usage iScripts |

Step by step: [deploy/DEPLOY.md](deploy/DEPLOY.md).

## Sources

`psx.js` (homepage, Navigator, Ctrl+K), `psx-modes.js`, `psx-themes.js`, `psx-shell.js` (classic pages), and one file
per feature: `psx-procmon.js`, `psx-hovercard.js`, `psx-fill.js`, `psx-smart.js`, `psx-explain.js`, `psx-timeline.js`,
`psx-panel.js`, `psx-workspaces.js`, `psx-tours.js`, `psx-themebuilder.js`, `psx-usage.js`, `psx-tips.js`.
`psx-live.loader.js` is the loader they are placed into.

Build after any change (Node.js):

```
node build.js
```

This writes `psx-live.js` with a new version stamp (`__PSX_LIVE__.build` in the browser console).

## Documentation

- [roadmap/ROADMAP.md](roadmap/ROADMAP.md): features, status, one note per feature
- [deploy/DEPLOY.md](deploy/DEPLOY.md): deployment, checks, kill switch, rollback
- [deploy/IMPLEMENTATION_PLAN.md](deploy/IMPLEMENTATION_PLAN.md), [deploy/EVENT_MAPPING.md](deploy/EVENT_MAPPING.md)

## Kill switch

`enabled: false` in `PSX_CONFIG_JS` (everyone), `?psx=off` in the address (one browser tab), or the account menu
(one user).
