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
  /* Homepage: the delivered homepage would show while PSX loads (after sign-in the browser has no saved menu yet, so that
     can take a few seconds). This code runs in the page head, before anything is drawn: it puts a PSX loading screen in
     the colours of the user's design over the page. PSX takes it away as soon as it has drawn (psx-live.js, unhide);
     it also goes by itself after 12 s whatever happens. Not done when PSX will not run here. */
  function cover() {
    var c = keptConfig(), cfg = (c && c.c) || {}, off = false, native = false;
    try { off = sessionStorage.getItem('psx-off') === '1'; native = sessionStorage.getItem('psx-native') === '1'; } catch (e) { }
    if (/[?&]psx=on\b/i.test(location.search)) off = false; else if (/[?&]psx=off\b/i.test(location.search)) off = true;
    if (off || native || cfg.enabled === false || (cfg.phone === false && (window.innerWidth || 9999) < (cfg.minWidth || 760))) return; /* phones get PSX too, unless phone:false */
    var t = 'royal'; try { if (localStorage.getItem('psx-theme-set') === '1') t = localStorage.getItem('psx-theme') || t; } catch (e) { }
    var C = { /* top bar, sidebar, page background, accent (same as the designs in psx-themes.js) */
      royal: ['#0B1638,#0E1D4A', '#0B1638,#0D2260', '#F1F5FC', '#1557D6'], classic: ['#fff,#fff', '#0C2530,#0A4753', '#F4F5F7', '#0A6C7C'],
      aurora: ['#34299C,#B24BD6', '#231A78,#6A3CC4', '#F5F4FB', '#5B4BDB'], ocean: ['#0A2A5E,#1B86D8', '#08224E,#136BB8', '#F1F5FB', '#0B63CE'],
      sunrise: ['#fff,#fff', '#4A180A,#B8501C', '#FBF6F2', '#D9481C'], forest: ['#0C3D26,#4FA83D', '#0A3320,#2B8A45', '#F3F7F3', '#16794A'],
      midnight: ['#0B101B,#241B4D', '#0B101B,#241B4D', '#0E1320', '#6EA8FF'] }[t] || ['#0B1638,#0E1D4A', '#0B1638,#0D2260', '#F1F5FC', '#1557D6'];
    var st = document.createElement('style'); st.id = 'psx-cover';
    st.textContent = 'html,body{background:' + C[2] + '!important}body>*:not(#psx-host){visibility:hidden!important}' +
      'body:before{content:"";position:fixed;inset:0;z-index:2147482000;background:linear-gradient(90deg,' + C[0] + ') top/100% 56px no-repeat,linear-gradient(180deg,' + C[1] + ') left 56px/248px 100% no-repeat,' + C[2] + '}' +
      'body:after{content:"";position:fixed;z-index:2147482001;left:calc(50% + 124px - 21px);top:calc(50% - 21px);width:36px;height:36px;border-radius:50%;border:3px solid ' + C[3] + '33;border-top-color:' + C[3] + ';animation:psxspin .8s linear infinite}' +
      '@keyframes psxspin{to{transform:rotate(360deg)}}@media (max-width:900px){body:before{background:linear-gradient(90deg,' + C[0] + ') top/100% 56px no-repeat,' + C[2] + '}body:after{left:calc(50% - 21px)}}';
    (document.head || document.documentElement).appendChild(st);
    setTimeout(function () { if (st.parentNode) st.parentNode.removeChild(st); }, 12000);
  }
  if (/PT_LANDINGPAGE/i.test(location.href)) { try { cover(); } catch (e) { } go(); } /* homepage: start as early as possible */
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
