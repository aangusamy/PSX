/* PSX stub for PTNUI_MENU_JS. Paste this at the END of PTNUI_MENU_JS, after PeopleSoft's own code, in place of the full
   psx-live.js. It loads the PSX engine from the HTML object PSX_LIVE_JS, so a new PSX release only goes into PSX_LIVE_JS.
   - Classic pages already load PSX_LIVE_JS through Branding System Options: the stub only notes the address of that file.
   - Homepage and other Fluid pages: the stub loads PSX_LIVE_JS itself, from the file address noted on a classic page
     (cached by the browser), or through PeopleSoft's branding iScript IScript_GET_JS when it has none, when the noted
     address is over a day old, or when that file is gone.
   - Settings: the stub also loads PSX_CONFIG_JS (the site's settings, including the enabled switch) through the same iScript. */
(function () {
  if (window.top !== window || window.__PSX_STUB__) return;
  window.__PSX_STUB__ = true;
  var M = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\//.exec(location.pathname);
  if (!M) return;
  var KEY = 'psx-src:' + M[1], CKEY = 'psx-config:' + M[1], DAY = 86400000, CONFIG_MAX_AGE = 600000;
  var GETJS = '/psc/' + M[1] + '/' + M[2] + '/' + M[3] + '/s/WEBLIB_PTBR.ISCRIPT1.FieldFormula.IScript_GET_JS?ID=';
  var GET = GETJS + 'PSX_LIVE_JS';
  function served() { /* the PSX_LIVE_JS file this page already has, if any */
    var s = document.getElementsByTagName('script'), i;
    for (i = 0; i < s.length; i++) if (/PSX_LIVE_JS/.test(s[i].src || '')) return s[i];
    return null;
  }
  function remember(src) { try { localStorage.setItem(KEY, JSON.stringify({ u: src, t: Date.now() })); } catch (e) { } }
  function known() {
    try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.u && Date.now() - c.t < DAY ? c.u : null; } catch (e) { return null; }
  }
  /* Settings (PSX_CONFIG_JS). The engine starts with the copy the browser kept, so the homepage does not wait for them.
     When there is no kept copy, they are loaded first; when it is over 10 minutes old, it is refreshed behind the page
     (the new settings, including a switch-off, apply from the next page). */
  function keptConfig() { try { return JSON.parse(localStorage.getItem(CKEY) || 'null'); } catch (e) { return null; } }
  function loadConfig() {
    var s = document.createElement('script');
    s.src = GETJS + 'PSX_CONFIG_JS'; s.async = false;
    s.onload = function () { /* no PSX_CONFIG_JS on the server (empty answer): keep "no settings", so it is not asked for on every load */
      try { localStorage.setItem(CKEY, JSON.stringify({ c: window.PSX_CONFIG && typeof window.PSX_CONFIG === 'object' ? window.PSX_CONFIG : {}, t: Date.now() })); } catch (e) { }
    };
    (document.head || document.documentElement).appendChild(s);
  }
  function load(src, fallback) {
    var s = document.createElement('script');
    s.src = src; s.async = false; /* scripts added here run in the order they were added: settings before the engine */
    if (fallback) s.onerror = function () { try { localStorage.removeItem(KEY); } catch (e) { } load(fallback); };
    (document.head || document.documentElement).appendChild(s);
    window.__PSX_STUB__ = src.indexOf('IScript_GET_JS') >= 0 ? 'iscript' : 'cache';
  }
  function go() {
    var s = served();
    if (s) { if (/\/cache\/PSX_LIVE_JS_MIN_\d+\.js/.test(s.src)) remember(s.src); return; }
    if (window.__PSX_LIVE__) return;
    var k = known(), c = keptConfig();
    if (!c) loadConfig();
    load(k || GET, k ? GET : null);
    if (c && Date.now() - c.t > CONFIG_MAX_AGE) loadConfig();
  }
  if (/PT_LANDINGPAGE/i.test(location.href)) go(); /* homepage: start as early as possible */
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
