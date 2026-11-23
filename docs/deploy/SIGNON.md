# PSX sign-in and status pages

Five pages in [`web/`](../../web) that replace the delivered PIA sign-in, sign-out, timeout and error pages with the
PSX look. They use the same seven designs as the homepage (Royal, Classic, Aurora, Ocean, Sunrise, Forest, Midnight)
and, by default, the design each user picked in PSX on that computer. They follow the computer's dark mode and work at
phone width.

Each file is self-contained: no images, fonts or scripts are loaded from anywhere else, so they work before sign-in
and behind any proxy. Nothing in PeopleSoft (App Designer, PeopleCode, branding objects) changes.

| File | Web profile setting (Look and Feel tab) | What the user sees |
|---|---|---|
| `signon.html` | **Signon Page** and **Signon Error Page** | Sign-in form; PeopleSoft's error message (wrong password, locked account) in a red banner |
| `signout.html` | **Logout Page** | "You're signed out", Sign in again; clears the cached PSX menu |
| `expire.html` | **Expire Page** | "Your session timed out", Sign in and continue (back to the same page) or go to the homepage |
| `exception.html` | **Exception Page** | "Something went wrong", Try again, a reference to quote to support |
| `maintenance.html` | none: put it in place during planned downtime | "We'll be right back", optional time it is back, checks again every 5 minutes |

## What the sign-in page does

- User ID and password, show/hide password, Caps Lock warning.
- **Remember my user ID** (this browser only; the password is never stored). After a failed sign-in the user ID just
  tried is filled in again.
- Optional: notice banner (`notice`), Forgot password link (`forgotUrl`), help link (`helpUrl`), language picker
  (`languages`).
- Opened inside a frame (the session ended while a page was open), it takes over the whole window, as delivered.
- Posts exactly what the delivered `signin.html` posts: `?cmd=login&languageCd=ENG`, fields `userid`, `pwd`,
  `timezoneOffset`, `ptmode`, `ptlangcd`, `ptinstalledlang`, `ptlangsel`.

## Settings

At the top of each file: `PSX_SIGNON` in `signon.html`, `PSX_PAGE` in the others.

| Setting | Meaning |
|---|---|
| `brand`, `company` | Name next to the logo; footer text |
| `theme` | Site default design: `royal`, `classic`, `aurora`, `ocean`, `sunrise`, `forest`, `midnight` |
| `followUserTheme` | `true`: the design the user picked in PSX on this computer wins over `theme` |
| `helpUrl` | Support link, e.g. `mailto:servicedesk@example.com` (`''` = hidden). On the error page a mail link gets the reference and page address filled in |
| `signinUrl` (status pages) | `''` = worked out from the address (`/psp/<site>/<portal>/<node>/?cmd=login`) |
| `until`, `reason` (maintenance) | When the system is back (`'2026-11-29T02:00'`) and why it is down |

Keep the same `brand`, `company` and `theme` in all five files.

## Deploy

Time needed: about 15 minutes per web server, plus a web server restart.

1. **Find the site folder** on each web server:
   `<PS_CFG_HOME>/webserv/<domain>/applications/peoplesoft/PORTAL.war/<site>/` (the folder that holds `signin.html`,
   `expire.html` and `exception.html`).
2. **Back up** the delivered files: `signin.html` (or your current sign-on page, e.g. `signon.html`), `expire.html`,
   `exception.html`, and the logout page if you have one.
3. **Compare the form** of your current sign-on page with `web/signon.html`: the form `action` and the hidden inputs
   at the end of the form. They match PeopleTools 8.5x and 8.6x as delivered. If your current page has other hidden
   fields (single sign-on, a custom language list, a second factor), copy them into the form in `signon.html`.
4. **Check the error token.** `signon.html` shows the sign-in error through `<%=error%>`. Confirm your current
   sign-on page uses the same token (search it for `<%=`). If it uses another one, put that one in the
   `<span id="errText">` instead.
5. **Copy** the five files from `web/` into the site folder. Edit the settings at the top of each.
6. **Web profile**: PeopleTools > Web Profile > Web Profile Configuration > your profile (e.g. `PROD`) >
   **Look and Feel**:
   - Signon Page: `signon.html`
   - Signon Error Page: `signon.html`
   - Logout Page: `signout.html`
   - Expire Page: `expire.html`
   - Exception Page: `exception.html`
   
   Save.
7. **Restart** the web server (the web profile and the static pages are read at start-up). With several web servers,
   repeat steps 1 to 5 on each before restarting.

## Check

1. Open the sign-in address in a private window: the new page shows, the cursor is in User ID.
2. Sign in with a wrong password: the red banner shows PeopleSoft's message and the user ID is filled in again.
3. Sign in properly: the homepage opens as before.
4. Account menu > Sign out: the signed-out page shows; Sign in again goes back to the sign-in page.
5. Let a session time out (or lower the timeout on a test profile): the timeout page shows; Sign in and continue
   opens the same page after sign-in.
6. On a phone: the form fills the screen with the design colour behind it.

## Planned downtime

Either point the web profile's Signon Page to `maintenance.html` for the duration, or have the web server / load
balancer answer every request with it. Set `until` and `reason` first. Put the sign-on page back afterwards.

## Rollback

Set the web profile pages back to the delivered names (`signin.html`, `expire.html`, `exception.html`) and restart
the web server. The delivered files were not changed, so nothing else is needed.

## After a PeopleTools patch or a redeploy

A PIA redeploy (or a DPK run) can rebuild `PORTAL.war` and drop files that are not delivered. Keep the five files and
the web profile settings in your post-patch checklist (or your DPK customizations), and copy them in again.
