# PSX sign-in and status pages

Five pages in [`web/`](../../web) that replace the delivered PIA sign-in, sign-out, timeout and error pages with the
PSX look. They use the same seven designs as the homepage (Royal, Classic, Aurora, Ocean, Sunrise, Forest, Midnight)
and, by default, the design each user picked in PSX on that computer. They follow the computer's dark mode and work at
phone width.

They need no images or fonts from anywhere else, so they work before sign-in and behind any proxy. Nothing in
PeopleSoft (App Designer, PeopleCode, branding objects) changes, and no delivered file is replaced: each PSX page has
its own name (`psx_...`) and is switched on in the web profile.

| File | Web profile setting (Look and Feel tab) | What the user sees |
|---|---|---|
| `psx_signin.html` | **Signon Page** and **Signon Error Page** | Sign-in form; PeopleSoft's error message (wrong password, locked account) in a red banner |
| `psx_signout.html` | **Logout Page** | "You're signed out", Sign in again; clears the cached PSX menu |
| `psx_expire.html` | **Expire Page** | "Your session timed out", Sign in and continue (back to the same page) or go to the homepage |
| `psx_exception.html` | **Exception Page** | "Something went wrong", Try again, a reference to quote to support |
| `psx_maintenance.html` | **Signon Page**, during planned downtime only | "We'll be right back", optional time it is back, checks again every 5 minutes |

## How PeopleSoft serves these pages

Two folders on the web server matter, and they are easy to mix up:

| Folder | What is there | Served as |
|---|---|---|
| `PORTAL.war/<site>/` (public) | `signon.html`: a one-line redirect to `/psp/<site>/?cmd=login` (copy: `web/signon_original.html`); also `signin.js`, `signin.css`, images | Plain files: `/<site>/signon.html` |
| `PORTAL.war/WEB-INF/psftdocs/<site>/` (not public) | `signin.html`, the real sign-in form (copy: `web/signin.html`), `expire.html`, `exception.html` | Through the portal servlet: `/psp/<site>/?cmd=login`, which fills in the `<%=...%>` placeholders |

The PSX pages go in **`psftdocs/<site>/`**, like `signin.html`. A sign-in page in `PORTAL.war/<site>/` is served as a
plain file: the servlet never fills in the error message, the login token or the page asked for before sign-in, and
signing in from it does not work properly. Leave the delivered `signon.html` in `PORTAL.war/<site>/` as it is: it is
the address users and bookmarks start from.

## What the sign-in page does

- User ID and password, show/hide password, Caps Lock warning.
- **Remember my user ID** (this browser only; the password is never stored). After a failed sign-in the user ID just
  tried is filled in again.
- Optional: notice banner (`notice`), Forgot password link (`forgotUrl`), help link (`helpUrl`), language picker
  (`languages`).
- Opened inside a frame (the session ended while a page was open), it takes over the whole window, as delivered.
- Posts what the delivered `signin.html` posts, with the same placeholders: action
  `?<%=AfterLoginQS%>&cmd=login&languageCd=<%=languageCd%>` (so the user lands on the page they asked for), fields
  `userid`, `pwd`, `lcsrf_token`, `timezoneOffset`, `ptmode`, `ptlangcd`, `ptinstalledlang`, `ptlangsel`.
- Loads the delivered `signin.js` and, as the delivered page does, sets the **`PS_DEVICEFEATURES`** cookie (screen size,
  touch, ...) and empties sessionStorage. The Fluid homepage needs that cookie: without it, it keeps spinning after
  sign-in.

## Settings

At the top of each file: `PSX_SIGNON` in `psx_signin.html`, `PSX_PAGE` in the others.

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

1. **Find the folder** on each web server:
   `<PS_CFG_HOME>/webserv/<domain>/applications/peoplesoft/PORTAL.war/WEB-INF/psftdocs/<site>/`
   (the folder that holds the delivered `signin.html`, `expire.html` and `exception.html`).
2. **Compare the form** of the sign-in page the web profile uses today (usually `signin.html` in that folder) with
   `web/psx_signin.html`: the form `action` and the hidden inputs. They match the delivered PeopleTools 8.60
   `signin.html` (copy in `web/signin.html`). If yours has other hidden fields or placeholders (single sign-on, a
   second factor), copy them into the form in `psx_signin.html`.
3. **Copy** the five `psx_*.html` files from `web/` into that folder. Edit the settings at the top of each. Do not
   replace or rename any delivered file.
4. **Web profile**: PeopleTools > Web Profile > Web Profile Configuration > your profile (e.g. `PROD`) >
   **Look and Feel**. First note the current values of the five fields below (for the rollback), then set:
   - Signon Page: `psx_signin.html`
   - Signon Error Page: `psx_signin.html`
   - Logout Page: `psx_signout.html`
   - Expire Page: `psx_expire.html`
   - Exception Page: `psx_exception.html`

   Save.
5. **Restart** the web server (the web profile and these pages are read at start-up). With several web servers,
   repeat steps 1 to 3 on each before restarting.

## Check

1. In a private window open `/<site>/signon.html`: it moves on to `/psp/<site>/?cmd=login` and the new page shows,
   with the cursor in User ID. View the page source: no `<%=` left in it (if there is, the page is in the wrong folder),
   and the `<script src=".../signin.js">` line is there, whole.

**Editing these pages:** the server reads everything from a less-than sign followed by a percent sign up to the next
percent sign followed by a greater-than sign as one placeholder, also inside JavaScript and comments. Written anywhere
else, those two characters make the server swallow the text in between (closing `</script>` tags included), and the
page breaks without any error. In scripts, test for an unfilled placeholder with `/<\x25|\x25>/` (`\x25` is the percent
sign). Keep the files plain ASCII: write `\u00A9` (in scripts) or `&copy;` for special characters.
2. Sign in with a wrong password: the red banner shows PeopleSoft's message and the user ID is filled in again.
3. Sign in properly, in a private window (no cookies left from the delivered page): the homepage opens once, without
   a spinner that never ends and without reloading itself. F12 > Application > Cookies: one `PS_DEVICEFEATURES`
   cookie, with values such as `width:1536 height:864 ...` (not `new:1`).
4. Open a page address while signed out, sign in: that page opens (not the homepage).
5. Account menu > Sign out: the signed-out page shows; Sign in again goes back to the sign-in page.
6. Let a session time out (or lower the timeout on a test profile): the timeout page shows; Sign in and continue
   opens the same page after sign-in.
7. On a phone: the form fills the screen with the design colour behind it.

## Planned downtime

Either set the web profile's Signon Page to `psx_maintenance.html` for the duration, or have the web server / load
balancer answer every request with it. Set `until` and `reason` first. Set the Signon Page back afterwards.

## Rollback

Set the five web profile pages back to the values you noted in step 4 (Signon Page and Signon Error Page are usually
`signin.html`) and restart the web server. No delivered file was changed, so nothing else is needed.

## After a PeopleTools patch or a redeploy

A PIA redeploy (or a DPK run) can rebuild `PORTAL.war` and drop files that are not delivered. Keep the five files and
the web profile settings in your post-patch checklist (or your DPK customizations), and copy them in again.
