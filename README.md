# PSX: a modern layer for PeopleSoft

A client-side layer that gives PeopleSoft (Fluid homepage and classic pages) a new homepage, navigation, Ctrl+K search
and a set of productivity features. Install it with Event Mapping (no delivered object changed) or with a small stub at
the end of `PTNUI_MENU_JS`.

**New here? Start with [docs/deploy/INSTALL.md](docs/deploy/INSTALL.md)**, which covers both ways step by step.

## What goes to PeopleSoft (this folder)

| File | Goes into | Notes |
|---|---|---|
| `psx-live.js` | HTML object `PSX_LIVE_JS` | The engine. **Generated**, do not edit; each release replaces only this object |
| `psx-config.js` | HTML object `PSX_CONFIG_JS` | Site settings (template). Listed before `PSX_LIVE_JS` in Branding System Options |
| `PSX_FRAMEWORK.peoplecode.txt` | Application Package `PSX_FRAMEWORK` | Option A, Event Mapping: loads PSX on Fluid pages |
| `psx-stub.js` | end of HTML object `PTNUI_MENU_JS` | Option B, small customization: loads PSX on the Fluid homepage |
| `WEBLIB_PSX.peoplecode.txt` | weblib `WEBLIB_PSX`, field `ISCRIPT1`, FieldFormula | Menu iScripts; optional person card and usage iScripts |

Step by step: [docs/deploy/INSTALL.md](docs/deploy/INSTALL.md). Upgrading an existing install:
[docs/deploy/DEPLOY.md](docs/deploy/DEPLOY.md).

## Fluid pages

Fluid pages other than the homepage get the PSX top bar, PeopleSoft's header as a title strip (Back, Actions menu) and
a restyled page. They load `PSX_LIVE_JS` through PeopleTools 8.60 Global Event Mapping (an application class and a
Related Content Service; no delivered object changed). Step by step: [docs/deploy/FLUID.md](docs/deploy/FLUID.md).

## Fluid-style classic pages (experimental)

With `fluidLayout`, chosen classic pages get a Fluid-style design. On phones: a page header (Back, page and record,
Save), tabs as pills, one column of section cards, switches, grid rows as cards, search results as one list. On
computers: the search page in two panes (criteria, results list) and other pages as section cards with a floating
toolbar. Off by default; tested on example pages (open `demo/fluid-layout.html`) and, view only, on User Profiles on a
demo system. A page that fails the safety check keeps its normal layout. Step by step: [docs/deploy/FLUID_LAYOUT.md](docs/deploy/FLUID_LAYOUT.md).

## Phones

On a phone (or a window narrower than `minWidth`), PSX uses a phone design instead of keeping the delivered pages:

- **Homepage**: compact top bar (logo, search, notifications, account), the workspaces as a row of chips, tiles two by
  two, the cards below them, and a tab bar at the bottom (Home, Search, Navigator, Favorites, Recent).
- **Navigator**: full screen, one level at a time. Areas with their page and folder counts, then folders and pages; a
  path to go back up; a search box that searches the level you are in; recently visited pages first.
- **Fluid pages**: PeopleSoft's own header (Back, title, Actions menu) in the design's colours, with a PSX button at
  its right end that opens the PSX menu (search, Home, Navigator, Recent, Favorites, notifications, account).
- **Classic pages**: the phone bar above the page. The phone still shows the classic page zoomed out, as delivered.
- **Lists and menus** (Recently visited, Favorites, notifications, account, designs) open as sheets from the bottom.

Users choose the design and the Navigator style (List, Grid, Search, Tree) in the PSX menu. In `PSX_CONFIG_JS`, `theme`
and `phoneNav` (default `'grid'`) set where they start; `showSwitchers: false` fixes both for everyone and removes the
choice from the menu. `phone: false` keeps the delivered pages on phones, as before. Fluid pages need
[FLUID.md](docs/deploy/FLUID.md) on phones too. The PSX loading screen at sign-in needs the updated `psx-stub.js` in
`PTNUI_MENU_JS`.

## As an app (`web/app/`)

Optional. With the files in `web/app/` in the root of `PORTAL.war` and `installable: true`, PSX offers to add itself
to the home screen: a card on the phone homepage and a line in the PSX menu. On Android, Install takes one tap; on
iPhone, PSX shows the Share, Add to Home Screen steps; on a computer, Chrome and Edge install it as its own window.
`appOffline: true` adds a "No connection" page. Step by step: [docs/deploy/APP.md](docs/deploy/APP.md).

## Sign-in and status pages (`web/`)

Optional. Pages for `PORTAL.war/WEB-INF/psftdocs/<site>/`, set in the web profile (Look and Feel tab), in the same
designs as the homepage. They sit next to the delivered pages, which stay unchanged.

| File | Web profile page |
|---|---|
| `web/psx_signin.html` | Signon Page and Signon Error Page |
| `web/psx_signout.html` | Logout Page |
| `web/psx_expire.html` | Expire Page |
| `web/psx_exception.html` | Exception Page |
| `web/psx_maintenance.html` | none: Signon Page during planned downtime |

Step by step: [docs/deploy/SIGNON.md](docs/deploy/SIGNON.md).

## Other folders

- **`source/`**: the code `psx-live.js` is built from. `psx.js` (homepage, Navigator, Ctrl+K), `psx-modes.js`,
  `psx-themes.js`, `psx-shell.js` (classic pages), `psx-fluid.js` (Fluid pages), `psx-phone.js` (phones), `psx-install.js` (as an app), one file per feature (`psx-procmon.js`, `psx-hovercard.js`,
  `psx-fill.js`, `psx-smart.js`, `psx-explain.js`, `psx-timeline.js`, `psx-panel.js`, `psx-workspaces.js`,
  `psx-tours.js`, `psx-themebuilder.js`, `psx-usage.js`, `psx-tips.js`), and `psx-live.loader.js`, the loader they are
  placed into.
- **`docs/deploy/`**: [INSTALL.md](docs/deploy/INSTALL.md) (new installation, both options), [DEPLOY.md](docs/deploy/DEPLOY.md) (deployment, checks, kill switch, rollback),
  [SIGNON.md](docs/deploy/SIGNON.md) (sign-in and status pages), [FLUID.md](docs/deploy/FLUID.md) (Fluid pages), [APP.md](docs/deploy/APP.md) (as an app),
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

## License

[MIT](LICENSE). PSX is a community project, not an Oracle product. PeopleSoft is a trademark of Oracle.
