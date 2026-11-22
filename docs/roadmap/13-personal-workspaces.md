# 13: Personal workspaces

Status: done (2026-11-20), build `2026.11.20-86ace7` or later. Source: [psx-workspaces.js](../../source/psx-workspaces.js)

## What it does

- **New workspace:** "+ New workspace" at the end of the sidebar's workspace list (or Ctrl+K "new workspace") asks for
  a name, then opens **Add pages**.
- **Add pages:** search all menu pages, or pick from Recent records, Recently visited and Favorites; Add / Added ✓
  toggles a page in or out.
- **Edit:** drag tiles into order, remove a tile (×), **Rename**, **Delete** (with a confirmation saying the pages stay
  in PeopleSoft).
- **Pin from anywhere:** on a classic page, Ctrl+K **Pin this page to my workspace** or **Pin this record to my
  workspace** (also the **Pin** button in the right-hand panel). A pinned record opens that exact record (keys in the
  link). Pins go to the personal workspace used last; if there is none, "My workspace" is made.
- Personal workspaces appear with the delivered ones: sidebar, workspace picker, tabs.
- **The workspace picked last opens next time** (delivered or personal).

## Where it is kept

In this browser (`localStorage`, per site). Not in PeopleSoft, not shared, not on another computer. Syncing through
PeopleSoft needs a small table and an iScript; that fits with usage analytics (item 16) and can come after it.
Switch off with `myWorkspaces: false` in `PSX_CONFIG_JS`.

## Test (dev instance, my session)

| Case | Result |
|---|---|
| + New workspace "Month end" | created, selected, Add pages opened |
| Add Departments, Process Monitor, Roles by search | 3 tiles with their menu folder as second line |
| Edit: drag 3rd tile to 1st | order Roles / Departments / Process Monitor |
| Remove 2nd, Done | Roles / Process Monitor |
| Reload homepage | "Month end" selected again, tiles kept |
| Department 10000, Ctrl+K "Pin this record" | "Pinned to “Month end” on your homepage"; tile "Departments · SHARE 10000" |
| Click that tile | Department 10000 opened directly |
| Delete | confirmation, workspace gone, Employee Self Service selected |
| Regression: 12 classic pages, homepage, stub, settings, kill switch | unchanged, no script errors |
