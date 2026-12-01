/* PSX — client-side navigation + homepage prototype for PeopleSoft Fluid.
   Runs on top of the delivered landing page (PT_LANDINGPAGE). Nothing delivered is modified:
   the native header/homepage stay in the DOM (hidden) and native handlers are reused.
   Data sources (all real, from this instance):
     - window.__PSX_NAV__  : portal registry tree (prototype: pre-crawled; production: one cached GET)
     - homepages + tiles   : read from the landing page DOM
     - recents / favorites : PTNUI_MRU_COMP / PTNUI_MYFAV_COMP
*/
(function () {
  if (window.__PSX__) return;
  window.__PSX__ = true;

  var NAV = window.__PSX_NAV__ || { children: [] };
  /* set by the loader: lite = overlay Navigator on a page that is not the homepage (nothing delivered is hidden) */
  var CFG = window.__PSX_CFG__ || {};
  var LITE = !!CFG.lite, USER = CFG.user || {};
  /* shell = a classic page (content in the delivered frame): top bar, sidebar and banner are drawn around the frame (see psx-shell.js) */
  var SHELL = LITE && !!CFG.shell, OVERLAY = LITE && !SHELL;
  /* fluid = a Fluid page other than the homepage: the same top bar, without the sidebar (Fluid pages have their own side
     panels); PeopleSoft's header stays below it as the page's title strip (see psx-fluid.js) */
  var FLUID = SHELL && !!CFG.fluid;
  /* phone = a phone-sized screen: compact top bar, bottom tabs and a full-screen Navigator (see psx-phone.js) */
  var PHONE = !!CFG.phone;
  var LOCALE = document.documentElement.lang || undefined;
  var ORIGIN = location.origin;
  var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\//.exec(location.pathname) || [0, 'ps', 'EMPLOYEE', 'HRMS'];
  var PSITE = PSM[1], SITE = '/psc/' + PSITE + '_newwin/' + PSM[2] + '/' + PSM[3] + '/';

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function normUrl(u) { return String(u || '').replace(ORIGIN, '').replace('/' + PSITE + '_newwin/', '/' + PSITE + '/').replace(new RegExp('/' + PSITE + '_\\d+/'), '/' + PSITE + '/'); }
  function fmt(n) { try { return n.toLocaleString(LOCALE); } catch (e) { return n.toLocaleString(); } }
  var ICON = {
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    layers: '<svg viewBox="0 0 24 24"><path d="m12 4 8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.500" r="3.500"/><path d="M5 19.500c1-3.500 3.800-5 7-5s6 1.500 7 5"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.600-7.500 10-7.500 10Z"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16.500V11a6 6 0 1 1 12 0v5.500l1.500 1.500h-15L6 16.500ZM10 20.500h4"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    page: '<svg viewBox="0 0 24 24"><path d="M7 3.500h7l4 4V20.500H7zM14 3.500v4h4M9.500 12.500h6M9.500 16h6"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M3.500 7a1.500 1.500 0 0 1 1.500-1.500h4l2 2.500h8A1.500 1.500 0 0 1 20.500 9.500v8A1.500 1.500 0 0 1 19 19H5a1.500 1.500 0 0 1-1.500-1.500Z"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/></svg>',
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="m8.500 12.300 2.400 2.400 4.600-5"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 3 5 13.500h6L10 21l8.500-11H12.500L13 3Z"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4.500 20 11v8.500h-5.500V14h-5v5.500H4Z"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M14 4.500H6.500v15H14M10.500 12h10M17 8.500l3.500 3.500-3.500 3.500"/></svg>',
    swap: '<svg viewBox="0 0 24 24"><path d="M4 8.500h15M15.500 5l3.500 3.500-3.500 3.500M20 15.500H5M8.500 12 5 15.500 8.500 19"/></svg>'
  };

  /* ---------- navigation index ---------- */
  var INDEX = [];
  var BY_URL = {};
  function buildIndex() {
    INDEX = []; BY_URL = {};
    (function walk(n, path) {
      (n.children || []).forEach(function (c) {
        c._parent = n;
        if (c.kind === 'folder') { c._path = path; walk(c, path.concat(c.label)); }
        else {
          var it = { label: c.label, l: c.label.toLowerCase(), path: path, p: path.join(' ').toLowerCase(), url: c.url };
          INDEX.push(it);
          if (!BY_URL[c.url]) BY_URL[c.url] = it;
        }
      });
    })(NAV, []);
  }
  function stats(n) {
    if (n._stats) return n._stats;
    var s = { folders: 0, pages: 0, partial: !!n.truncated };
    (n.children || []).forEach(function (c) {
      if (c.kind === 'folder') { var t = stats(c); s.folders += 1 + t.folders; s.pages += t.pages; if (t.partial || (!c.children.length)) s.partial = true; }
      else s.pages++;
    });
    return (n._stats = s);
  }
  function search(q, pool, limit) {
    var toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    var ql = toks.join(' '), out = [];
    for (var i = 0; i < pool.length; i++) {
      var it = pool[i], s = 0, ok = true;
      for (var j = 0; j < toks.length; j++) {
        var t = toks[j], k = it.l.indexOf(t);
        if (k < 0) { if (it.p.indexOf(t) < 0) { ok = false; break; } s += 1; }
        else s += k === 0 ? 10 : (it.l.charAt(k - 1) === ' ' ? 6 : 3);
      }
      if (!ok) continue;
      if (it.l === ql) s += 20; else if (it.l.indexOf(ql) === 0) s += 10; else if (it.l.indexOf(ql) >= 0) s += 6;
      s -= it.l.length * 0.02 + it.path.length * 0.3;
      out.push([s, it]);
    }
    out.sort(function (a, b) { return b[0] - a[0]; });
    var seen = {}, res = [];
    for (var m = 0; m < out.length && res.length < limit; m++) { var u = out[m][1].url + '|' + out[m][1].label; if (!seen[u]) { seen[u] = 1; res.push(out[m][1]); } }
    res.total = out.length;
    return res;
  }
  function mark(label, q) {
    var toks = q.toLowerCase().split(/\s+/).filter(Boolean).sort(function (a, b) { return b.length - a.length; });
    if (!toks.length) return esc(label);
    var re = new RegExp('(' + toks.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'ig');
    return String(label).split(re).map(function (part, i) { return i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part); }).join(''); /* escape after splitting, so a search for "amp" cannot break &amp; */
  }

  /* Same parser the delivered NavBar response needs — used for lazy-filling folders not yet cached. */
  function parseMenu(text) {
    var items = [], re = /<a id=['"](?:PTMENUITEM|PTNUI_NB_CNTREC_PTNUI_LINK)\$\d+['"][^>]*?href="([^"]*)"[^>]*>([^<]*)<\/a>/g, m;
    while ((m = re.exec(text))) {
      var href = m[1].replace(/&amp;/g, '&');
      try { href = decodeURIComponent(href); } catch (e) { }
      var p = /PTNavBar\.(\w+)\('([^']*)',\s*'([^']*)'/.exec(href);
      var label = m[2].replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/&nbsp;/g, ' ').trim();
      if (!p) continue;
      if (p[1] === 'OpenInContentArea' && /PTNUI_MENU_COMP/.test(p[2])) items.push({ label: label, name: p[3], kind: 'folder', children: [], truncated: true });
      else items.push({ label: label, name: p[3], kind: 'link', url: normUrl(p[2]) });
    }
    return items;
  }
  function getComp(comp, qs) {
    return fetch(ORIGIN + SITE + 'c/NUI_FRAMEWORK.' + comp + '.GBL?' + (qs || '') + 'ICDoModal=1&ICGrouplet=1&bReload=y&bTarget=y', { credentials: 'include' }).then(function (r) { return r.text(); });
  }
  function ensureLoaded(node) {
    if (!node.truncated && node.children.length) return Promise.resolve(node);
    if (node._loading) return node._loading;
    node._loading = getComp('PTNUI_MENU_COMP', 'sa=&FLDR=' + encodeURIComponent(node.name) + '&').then(function (t) {
      node.children = parseMenu(t); node.truncated = false; node._stats = null;
      node.children.forEach(function (c) { c._parent = node; });
      return node;
    }).catch(function () { return node; });
    return node._loading;
  }

  /* ---------- real data from the delivered landing page ---------- */
  function readWorkspaces() {
    var rows = [].slice.call(document.querySelectorAll('[id^="win0divPTNUI_LP_PAGE_row$"]'));
    return rows.map(function (row, i) {
      var lab = document.getElementById('PTNUI_LP_PAGE_PTNUI_LP_LABEL$' + i);
      var tiles = [].slice.call(row.querySelectorAll('.nuitile')).map(function (t) {
        var g = t.querySelector('[groupletid]'), lbl = t.querySelector('.ps_groupleth .ps-label'), img = t.querySelector('.ps_box-grouplet img');
        return { label: lbl ? lbl.textContent.trim() : (g ? g.getAttribute('groupletid') : ''), el: g, box: t.querySelector('.ps_box-grouplet'), img: img ? img.getAttribute('src') : '', sub: '' };
      }).filter(function (t) { return t.label; });
      return { label: (lab && (lab.value || lab.textContent || '').trim()) || 'Homepage ' + (i + 1), tiles: tiles };
    });
  }
  var WS = readWorkspaces();
  /* The delivered page fills each tile in after it has loaded (a date, a count, a status). That text is shown as the
     tile's second line. Returns true when something changed. */
  function tileText(box) {
    if (!box) return '';
    var c = box.cloneNode(true);
    [].forEach.call(c.querySelectorAll('script,style,svg,img,select,input,button,.ps_hidden,.psc_hidden,.psc_invisible,[aria-hidden="true"],[hidden]'), function (x) { x.parentNode && x.parentNode.removeChild(x); });
    var parts = []; /* text pieces are joined with a space, so "Last Pay Date" and "04/25/2025" do not run together */
    (function walk(n) { for (var k = n.firstChild; k; k = k.nextSibling) { if (k.nodeType === 3) { if (k.nodeValue.trim()) parts.push(k.nodeValue.trim()); } else if (k.nodeType === 1) walk(k); } })(c);
    var s = parts.join(' ').replace(/\s+/g, ' ').trim();
    return s.length > 90 ? s.slice(0, 88) + '…' : s;
  }
  function readTileContent() {
    var changed = false;
    WS.forEach(function (w) {
      w.tiles.forEach(function (t) {
        if (!t.box) return;
        var s = tileText(t.box); if (s === t.label) s = '';
        var im = t.box.querySelector('img'), src = im ? im.getAttribute('src') : '';
        if (s !== t.sub) { t.sub = s; changed = true; }
        if (src && !t.img) { t.img = src; changed = true; }
      });
    });
    return changed;
  }
  readTileContent();
  /* extension points: other PSX files add Ctrl+K actions ({label, sub, keywords, icon, run}) and homepage cards (functions returning HTML) */
  var COMMANDS = [], CARDS = [], RESOLVERS = [], HOOKS = {}; /* HOOKS: mineSection(workspace, index) and sideExtra() from psx-workspaces.js */ /* RESOLVERS: functions(query) returning rows ({label, sub, icon, head, run}) shown first in Ctrl+K, also for an empty query */
  var state = { ws: Math.max(0, WS.findIndex(function (w) { return w.tiles.length; })), recents: null, favs: null, notif: null, rf: 'rec' };
  try { if (localStorage.getItem('psx-rf') === 'fav') state.rf = 'fav'; } catch (e) { }
  /* the workspace picked last is shown again next time (kept by name, per browser) */
  function pickWs(i) { state.ws = i; try { localStorage.setItem('psx-wsel', (WS[i] || {}).label || ''); } catch (e) { } }
  (function () { var n = ''; try { n = localStorage.getItem('psx-wsel') || ''; } catch (e) { } var k = WS.findIndex(function (w) { return w.label === n; }); if (k >= 0) state.ws = k; })();

  /* ---------- shell ---------- */
  var keep = document.createElement('style');
  keep.textContent = '#psa-fab,#psa-panel{z-index:2147483600!important}' + (OVERLAY ? '' :
    /* the assistant's launcher (psagent.js) is dressed to match the homepage: navy pill, sparkle, white label. Only its look changes. */
    'html body #psa-fab{height:50px;gap:10px;padding:0 24px 0 18px!important;border-radius:25px!important;background:linear-gradient(135deg,#0A1A45,#12327E)!important;color:#fff!important;font:700 17px "Segoe UI",system-ui,sans-serif!important;box-shadow:0 14px 30px rgba(8,22,66,.45),0 0 0 1px rgba(255,255,255,.08)}' +
    'html body #psa-fab:hover{box-shadow:0 18px 38px rgba(8,22,66,.55),0 0 0 1px rgba(255,255,255,.18)}' +
    'html body #psa-fab .psa-av{display:none!important}' +
    'html body #psa-fab:before{content:"";flex:none;width:24px;height:24px;background:url("data:image/svg+xml,%3Csvg xmlns=\'http:%2F%2Fwww.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%23fff\'%3E%3Cpath d=\'M10 4l1.8 4.7L16.500 10.500l-4.700 1.800L10 17l-1.800-4.700L3.500 10.500l4.700-1.800z\'/%3E%3Cpath d=\'M18 13.500l.9 2.300 2.300.9-2.300.9-.9 2.300-.9-2.300-2.300-.9 2.300-.9zM17.500 2.500l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7z\'/%3E%3C/svg%3E") center/contain no-repeat}');
  document.head.appendChild(keep);
  var hide = document.createElement('style'); /* hides the delivered homepage; switched off by "Delivered homepage" in the user menu */
  hide.textContent = LITE ? '' : '#PT_WRAPPER{visibility:hidden!important}html,body{overflow:hidden!important;background:#F4F5F7!important}';
  document.head.appendChild(hide);

  var host = document.createElement('div');
  host.id = 'psx-host';
  /* around a classic page the shell sits below PeopleSoft's own pop-up windows (their mask is z-index 212), so a lookup or message covers it */
  host.style.cssText = 'position:fixed;inset:0;z-index:' + (SHELL ? 200 : 2147483000) + ';' + (LITE ? 'pointer-events:none;' : '');
  document.body.appendChild(host);
  var root = host.attachShadow({ mode: 'open' });

  /* decorative waves, drawn in translucent white so they pick up whichever colour design is active */
  function svgUrl(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  var WAVE_SIDE = svgUrl('<svg xmlns="http:/' + '/www.w3.org/2000/svg" viewBox="0 0 248 340" preserveAspectRatio="none">' +
    '<path d="M0 150C40 96 96 92 140 128S214 176 248 120V340H0Z" fill="#fff" fill-opacity=".05"/>' +
    '<path d="M0 214C46 150 104 160 150 196S222 232 248 186V340H0Z" fill="#fff" fill-opacity=".07"/>' +
    '<path d="M0 270C52 214 110 232 156 262S226 286 248 252V340H0Z" fill="#fff" fill-opacity=".09"/>' +
    '<path d="M0 312C58 276 118 296 164 314S230 326 248 306V340H0Z" fill="#fff" fill-opacity=".1"/></svg>');
  var WAVE_HERO = svgUrl('<svg xmlns="http:/' + '/www.w3.org/2000/svg" viewBox="0 0 900 140" preserveAspectRatio="none">' +
    '<path d="M0 140C120 70 230 120 370 74S610 4 760 40 880 70 900 54V140Z" fill="#fff" fill-opacity=".1"/>' +
    '<path d="M150 140C270 96 370 132 510 88S720 40 820 66 890 96 900 90V140Z" fill="#fff" fill-opacity=".1"/>' +
    '<path d="M330 140C440 112 530 138 650 106S810 84 900 112V140Z" fill="#fff" fill-opacity=".12"/>' +
    '<path d="M520 0C600 30 690 6 780 26S870 44 900 30V0Z" fill="#fff" fill-opacity=".07"/></svg>');
  /* Royal design: full-colour waves, as in the reference artwork (bright blue swell in the sidebar, lavender ribbon in the banner) */
  var WAVE_SIDE_R = svgUrl('<svg xmlns="http:/' + '/www.w3.org/2000/svg" viewBox="0 0 248 380" preserveAspectRatio="none"><defs>' +
    '<linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0E2C82"/><stop offset="1" stop-color="#1B45B4"/></linearGradient>' +
    '<linearGradient id="b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1D4FD8"/><stop offset=".6" stop-color="#2F6FF2"/><stop offset="1" stop-color="#5B9BFF"/></linearGradient>' +
    '<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#1E40C8"/></linearGradient></defs>' +
    '<path d="M0 120C44 84 104 104 146 160S214 262 248 232V380H0Z" fill="url(#a)" fill-opacity=".85"/>' +
    '<path d="M0 286C36 226 104 240 156 204S224 132 248 96V380H0Z" fill="url(#b)"/>' +
    '<path d="M0 286C36 226 104 240 156 204S224 132 248 96" fill="none" stroke="#9CC4FF" stroke-opacity=".55" stroke-width="1.500"/>' +
    '<path d="M0 338C58 290 126 330 178 288S232 226 248 206V380H0Z" fill="url(#c)" fill-opacity=".9"/>' +
    '<path d="M0 366C70 340 150 372 248 318V380H0Z" fill="#0B2A8A" fill-opacity=".55"/></svg>');
  var WAVE_HERO_R = svgUrl('<svg xmlns="http:/' + '/www.w3.org/2000/svg" viewBox="0 0 1000 120" preserveAspectRatio="none"><defs>' +
    '<linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B3A4FB"/><stop offset=".55" stop-color="#8C8CF6"/><stop offset="1" stop-color="#5C74EE"/></linearGradient>' +
    '<linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4E9BF8"/><stop offset="1" stop-color="#2A62E4"/></linearGradient>' +
    '<linearGradient id="c" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2B3FAE"/><stop offset="1" stop-color="#5566DC"/></linearGradient></defs>' +
    '<path d="M450 120C530 60 590 20 670 30S800 72 1000 14V120Z" fill="url(#c)" fill-opacity=".75"/>' +
    '<path d="M360 120C430 96 480 50 540 46S640 86 710 100 860 118 1000 92V120Z" fill="url(#a)" fill-opacity=".92"/>' +
    '<path d="M360 120C430 96 480 50 540 46S640 86 710 100" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.200"/>' +
    '<path d="M490 120C550 100 600 78 660 84S800 116 1000 64V120Z" fill="url(#b)" fill-opacity=".9"/>' +
    '<path d="M700 0C780 26 860 4 1000 34V0Z" fill="#fff" fill-opacity=".06"/></svg>');
  var CSS = [
    ':host{all:initial}',
    '.app{--wave-hero:' + WAVE_HERO + ';--wave-side:' + WAVE_SIDE + '}',
    '.app.th-royal{--wave-hero:' + WAVE_HERO_R + ';--wave-side:' + WAVE_SIDE_R + '}',
    '*{box-sizing:border-box}',
    '.app{--bg:#F4F5F7;--surface:#fff;--ink:#131920;--ink2:#38424F;--muted:#677180;--line:#E2E6EB;--line2:#EEF0F3;--accent:#0A6C7C;--accent-ink:#07505C;--accent-soft:#E2F1F3;--hover:#F2F5F7;--shadow:0 18px 48px -12px rgba(16,28,40,.22),0 2px 6px rgba(16,28,40,.06);position:absolute;inset:0;overflow:auto;background:var(--bg);color:var(--ink);font:14px/1.45 "Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}',
    'svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.600;stroke-linecap:round;stroke-linejoin:round;flex:none}',
    'a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}',
    'mark{background:none;color:var(--accent-ink);font-weight:650}',
    ':focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}',
    /* top */
    '.top{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.94);backdrop-filter:saturate(1.400) blur(10px);border-bottom:1px solid var(--line)}',
    '.bar{height:56px;display:flex;align-items:center;gap:14px;padding:0 20px}',
    '.navbtn{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 12px 0 10px;border-radius:9px;font-weight:600;color:var(--ink2);border:1px solid var(--line)}',
    '.navbtn:hover,.navbtn.on{background:var(--accent);border-color:var(--accent);color:#fff}',
    '.brand{display:flex;align-items:baseline;gap:8px;font-weight:760;font-size:18px;letter-spacing:-.015em;margin-right:6px;white-space:nowrap}',
    /* the P mark (same as the sign-in page): accent tile on a light top bar; white tile on a coloured one (psx-themes.js) */
    '.bmk{width:30px;height:30px;flex:none;align-self:center;margin-right:2px;filter:drop-shadow(0 3px 8px rgba(12,24,48,.18))}',
    '.bmk rect{fill:var(--accent)}.bmk path{fill:none;stroke:#fff;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}.bmk circle{fill:#fff}',
    '.brand i{font-style:normal;font-size:11px;font-weight:650;letter-spacing:.060em;color:var(--accent-ink);background:var(--accent-soft);padding:2px 7px;border-radius:999px;transform:translateY(-1px)}',
    '.search{position:relative;flex:1;max-width:620px;margin:0 auto}',
    '.search svg{position:absolute;left:12px;top:10px;color:var(--muted)}',
    '.search input{width:100%;height:38px;border-radius:10px;border:1px solid var(--line);background:#F7F8FA;padding:0 64px 0 38px;font:inherit;color:var(--ink);outline:none}',
    '.search input::placeholder{color:var(--muted)}',
    '.search input:focus{background:#fff;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}',
    '.kbd{position:absolute;right:10px;top:9px;font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:1px 6px;background:#fff}',
    '.acts{display:flex;align-items:center;gap:4px}',
    '.ib{width:36px;height:36px;border-radius:9px;display:grid;place-items:center;color:var(--ink2);position:relative}',
    '.ib:hover,.ib.on{background:var(--hover);color:var(--ink)}.ib svg{width:20px;height:20px}',
    '.av{width:32px;height:32px;border-radius:50%;background:var(--accent);color:#fff;font-weight:650;font-size:12px;display:grid;place-items:center;margin-left:6px}',
    '.bdg{position:absolute;top:2px;right:1px;min-width:16px;height:16px;border-radius:8px;background:#D92D20;color:#fff;font-size:10px;font-weight:700;line-height:16px;text-align:center;padding:0 4px;display:none}.bdg.on{display:block}',
    '.ver{padding:8px 12px 2px;margin-top:6px;border-top:1px solid var(--line2);font-size:11px;color:var(--muted)}',
    '.uh{padding:10px 12px 8px;border-bottom:1px solid var(--line2);margin-bottom:6px}.uh b{display:block;font-weight:650}.uh i{display:block;font-style:normal;font-size:12px;color:var(--muted)}',
    'button.pr{width:100%;text-align:left}.pr:hover,.pr:focus-visible{background:var(--accent-soft)}',
    /* overlay mode (pages other than the homepage): only a small button, the Navigator and the search box */
    '.fab{display:none}',
    '.app.lite{background:transparent;overflow:visible;pointer-events:none}',
    '.app.lite .home,.app.lite .top{display:none}',
    '.app.lite .pop,.app.lite .scrim.on,.app.lite .fab{pointer-events:auto}',
    '.app.lite .scrim{inset:0}',
    '.app.lite .fab{display:inline-flex;position:fixed;left:16px;bottom:16px;z-index:30;height:38px;padding:0 14px 0 12px;border-radius:999px;background:var(--accent);color:#fff;font-weight:600;align-items:center;gap:8px;box-shadow:var(--shadow)}',
    '.app.lite .fab kbd{font:inherit;font-size:11px;font-weight:500;background:rgba(255,255,255,.2);border-radius:5px;padding:0 6px}',
    '.app.lite.cmd .top{display:block;pointer-events:auto;position:fixed;top:12vh;left:50%;transform:translateX(-50%);width:min(680px,calc(100vw - 32px));border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);z-index:45;overflow:hidden}',
    '.app.lite .navbtn,.app.lite .brand,.app.lite .acts,.app.lite .ws,.app.lite .kbd,.app.lite .mb,.app.lite .bc,.app.lite .tree{display:none!important}',
    '.app.lite .bar{padding:0 9px}.app.lite .search{max-width:none}',
    '.app.lite .fab2{left:162px;background:#131920}',
    /* classic page: the bars are drawn around the delivered content frame, which shows through the rest */
    '.app.shell{background:transparent;overflow:visible;pointer-events:none}',
    '.app.shell .home{display:none}',
    '.app.shell .top{position:fixed;left:0;right:0;top:0}',
    '.app.shell .top,.app.shell .side,.app.shell .pbn,.app.shell .pop,.app.shell .scrim.on{pointer-events:auto}',
    '.app.fluid .side{display:none!important}.app.fluid .navbtn{display:inline-flex!important}',
    '.hit{pointer-events:auto}', /* panels added by other PSX files (right-hand panel, tour card and builder, theme builder) take clicks too */
    '.ws{display:flex;gap:2px;padding:0 14px;height:40px;align-items:stretch;border-top:1px solid var(--line2);overflow:hidden}',
    '.wt{display:inline-flex;align-items:center;gap:6px;padding:0 12px;color:var(--ink2);font-weight:620;white-space:nowrap;position:relative;border-radius:8px 8px 0 0}',
    '.wt svg{width:14px;height:14px;opacity:.550}',
    '.wt:hover,.wt.open{color:var(--ink);background:var(--hover)}',
    '.wt.cur{color:var(--accent-ink);font-weight:720}.wt.cur:after{content:"";position:absolute;left:10px;right:10px;bottom:0;height:3px;background:var(--accent);border-radius:2px}',
    '.wt small{font-size:11px;color:var(--muted);font-weight:500}',
    /* overlays */
    '.scrim{position:fixed;inset:97px 0 0 0;background:rgba(16,24,34,.280);opacity:0;pointer-events:none;transition:opacity .140s;z-index:20}.scrim.on{opacity:1}',
    '.pop{position:fixed;z-index:40;background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);display:none}.pop.on{display:block}',
    /* mega */
    '.mega{top:52px;left:16px;width:min(1180px,calc(100vw - 32px));height:min(640px,calc(100vh - 76px));overflow:hidden}',
    '.mega.on{display:grid;grid-template-columns:264px 1fr;grid-template-rows:1fr auto}',
    '.rail{grid-row:1;overflow:auto;padding:10px;border-right:1px solid var(--line2);background:#FAFBFC}',
    '.rl{font-size:11px;font-weight:650;letter-spacing:.070em;text-transform:uppercase;color:var(--muted);padding:8px 10px 6px}',
    '.ri{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:5.500px 10px;border-radius:8px;color:var(--ink2);font-weight:500}',
    '.ri span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ri svg{width:14px;height:14px;opacity:0}',
    '.ri em{font-style:normal;font-size:11px;color:var(--muted)}',
    '.ri:hover{background:var(--hover)}.ri.on{background:var(--accent-soft);color:var(--accent-ink);font-weight:650}.ri.on svg{opacity:1}.ri.on em{color:var(--accent-ink)}',
    '.pane{grid-row:1;display:flex;flex-direction:column;min-width:0;min-height:0}',
    '.ph{display:flex;align-items:center;gap:12px;padding:16px 22px 12px}',
    '.ph h2{margin:0;font-size:18px;font-weight:680;letter-spacing:-.010em;white-space:nowrap}',
    '.ph .cnt{color:var(--muted);font-size:12.500px;white-space:nowrap}',
    '.crumbs{display:flex;align-items:center;gap:4px;color:var(--muted);font-size:13px;min-width:0}.crumbs button{color:var(--accent-ink);font-weight:550}.crumbs button:hover{text-decoration:underline}.crumbs svg{width:12px;height:12px}',
    '.flt{margin-left:auto;position:relative}.flt input{height:32px;width:230px;border:1px solid var(--line);border-radius:8px;padding:0 10px 0 32px;font:inherit;outline:none;background:#F7F8FA}.flt input:focus{border-color:var(--accent);background:#fff}.flt svg{position:absolute;left:9px;top:8px;width:16px;height:16px;color:var(--muted)}',
    '.pb{flex:1;overflow:auto;padding:4px 22px 18px}',
    '.cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 28px;align-items:start}',
    '.grp{min-width:0;padding:10px 0 8px}',
    '.gh{display:flex;align-items:center;gap:6px;font-weight:660;font-size:13px;color:var(--ink);padding:3px 6px;margin-left:-6px;border-radius:6px;width:calc(100% + 6px);text-align:left}',
    '.gh svg{width:13px;height:13px;color:var(--muted)}.gh:hover{color:var(--accent-ink);background:var(--hover)}.gh em{font-style:normal;font-weight:500;font-size:11px;color:var(--muted);margin-left:auto}',
    '.it{display:flex;align-items:center;gap:6px;padding:3.500px 6px;margin-left:-6px;border-radius:6px;color:var(--ink2);width:calc(100% + 6px);text-align:left;font-size:13.500px}',
    '.it span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.it svg{width:12px;height:12px;color:var(--muted)}',
    '.it:hover,.it.hot{background:var(--accent-soft);color:var(--accent-ink)}',
    '.more{color:var(--accent-ink);font-weight:550;font-size:12.500px}',
    '.mf{grid-column:1/-1;display:flex;align-items:center;gap:8px;padding:9px 16px;border-top:1px solid var(--line2);font-size:12px;color:var(--muted);background:#FAFBFC}.mf svg{width:14px;height:14px;color:var(--accent)}.mf b{color:var(--ink2);font-weight:600}.mf .sp{margin-left:auto}',
    '.fly{width:290px;max-height:420px;overflow:auto;padding:8px;z-index:50}.fly h4{margin:2px 6px 6px;font-size:11px;font-weight:650;letter-spacing:.060em;text-transform:uppercase;color:var(--muted)}.fly .it{margin:0;width:100%}',
    '.res{display:block;padding:7px 10px;border-radius:8px}.res b{display:block;font-weight:560;color:var(--ink)}.res i{font-style:normal;font-size:12px;color:var(--muted);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.res:hover,.res.hot{background:var(--accent-soft)}',
    /* workspace panel */
    '.wsp{top:96px;width:760px;padding:16px}.wsp h3{margin:0 4px 10px;font-size:12px;font-weight:650;letter-spacing:.060em;text-transform:uppercase;color:var(--muted);display:flex}.wsp h3 span{margin-left:auto;text-transform:none;letter-spacing:0;font-weight:500}',
    '.tg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}',
    '.tm{min-width:0;display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:9px;text-align:left;font-weight:520;color:var(--ink2)}.tm:hover{background:var(--accent-soft);color:var(--accent-ink)}',
    '.tm .ic,.tile .ic{width:34px;height:34px;border-radius:9px;background:#F1F4F6;display:grid;place-items:center;flex:none;color:var(--accent)}.ic img{width:24px;height:24px;object-fit:contain}',
    '.tm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    /* palette */
    '.pal{top:52px;width:620px;max-height:min(560px,calc(100vh - 80px));overflow:auto;padding:8px}',
    '.pl{font-size:11px;font-weight:650;letter-spacing:.070em;text-transform:uppercase;color:var(--muted);padding:8px 10px 4px;display:flex}.pl span{margin-left:auto;text-transform:none;letter-spacing:0;font-weight:500}',
    '.pr{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:9px}.pr .pi{width:30px;height:30px;border-radius:8px;background:#F1F4F6;display:grid;place-items:center;color:var(--muted);flex:none}.pr .pi svg{width:16px;height:16px}',
    '.pr div{min-width:0;flex:1}.pr b{display:block;font-weight:560}.pr i{display:block;font-style:normal;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pr kbd{font:inherit;font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:5px;padding:0 5px;visibility:hidden}.pr.hot{background:var(--accent-soft)}.pr.hot kbd{visibility:visible}.pr.hot .pi{background:#fff;color:var(--accent)}',
    '.pe{padding:22px 12px;color:var(--muted);text-align:center}',
    '.pfoot{display:flex;gap:14px;padding:8px 10px 4px;border-top:1px solid var(--line2);margin-top:6px;font-size:11.500px;color:var(--muted)}.pfoot span:last-child{margin-left:auto}',
    /* home */
    '.home{max-width:1360px;margin:0 auto;padding:24px 28px 60px;display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:24px}',
    '.hero{grid-column:1/-1;display:flex;align-items:flex-end;gap:20px;margin-bottom:2px}',
    '.hero h1{margin:0;font-size:34px;line-height:1.150;font-weight:760;letter-spacing:-.025em}.hero p{margin:8px 0 0;color:var(--muted);font-size:15.500px;font-weight:520}',
    '.hint{margin-left:auto;display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13px;white-space:nowrap}.hint kbd{font:inherit;font-size:11.500px;border:1px solid var(--line);background:#fff;border-radius:6px;padding:1px 7px;color:var(--ink2)}',
    '.sec{margin-bottom:26px}.sh{display:flex;align-items:center;gap:10px;margin:0 0 12px}.sh h2{margin:0;font-size:18px;font-weight:740;letter-spacing:-.015em}.sh small{color:var(--muted);font-size:12.500px}.sh a,.sh button.lnk{margin-left:auto;color:var(--accent-ink);font-weight:560;font-size:13px}',
    '.rec{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}',
    '.rc{display:flex;align-items:center;gap:12px;padding:14px 14px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-width:0;transition:border-color .120s,box-shadow .120s,transform .120s}',
    '.rc:hover{border-color:#B9D8DD;box-shadow:0 6px 18px -8px rgba(10,108,124,.350);transform:translateY(-1px)}',
    '.rc .pi{width:40px;height:40px;border-radius:11px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;flex:none}',
    '.rc div{min-width:0;flex:1}.rc>svg{width:16px;height:16px;color:var(--muted)}.rc b{display:block;font-weight:660;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rc i{display:block;font-style:normal;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.seg{display:inline-flex;padding:3px;background:var(--line2);border-radius:999px;gap:2px}.seg button{height:28px;padding:0 14px;border-radius:999px;font-weight:620;font-size:12.500px;color:var(--muted)}.seg button:hover{color:var(--ink)}.seg button.on{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.140)}',
    '.pills{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}',
    '.pill{height:36px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink2);font-weight:620;font-size:13.500px;display:inline-flex;align-items:center;gap:7px}.pill em{font-style:normal;font-size:11px;color:var(--muted)}',
    '.pill:hover{border-color:#B9D8DD}.pill.on{background:var(--ink);border-color:var(--ink);color:#fff}.pill.on em{color:rgba(255,255,255,.650)}',
    '.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:14px}',
    '.tile{position:relative;display:flex;flex-direction:column;gap:3px;align-items:flex-start;padding:16px 16px 14px;background:var(--surface);border:1px solid var(--line);border-radius:16px;text-align:left;min-height:128px;box-shadow:0 1px 2px rgba(16,28,40,.05);transition:border-color .120s,box-shadow .120s,transform .120s}',
    '.tile:hover{border-color:#B9D8DD;box-shadow:0 10px 26px -10px rgba(10,108,124,.400);transform:translateY(-2px)}',
    '.tile .ic{width:48px;height:48px;border-radius:13px;margin-bottom:9px}.tile .ic img{width:32px;height:32px}.tile .ic svg{width:24px;height:24px}',
    '.tile b{font-weight:700;font-size:15px;line-height:1.250;letter-spacing:-.005em;padding-right:22px}',
    '.tile i{font-style:normal;font-size:12.500px;line-height:1.350;color:var(--muted);padding-right:22px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.tile .go{position:absolute;right:13px;top:50%;width:16px;height:16px;color:var(--muted);transition:transform .120s,color .120s}.tile:hover .go{transform:translateX(3px);color:var(--accent)}',
    '.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:16px;box-shadow:0 1px 2px rgba(16,28,40,.05)}',
    '.card h3{margin:0 0 12px;font-size:16px;font-weight:740;letter-spacing:-.010em;display:flex;align-items:center;gap:9px}.card h3 svg{width:20px;height:20px;color:var(--muted)}.card h3 a,.card h3 button{margin-left:auto;font-weight:650;font-size:13px;color:var(--accent-ink)}',
    '.at{display:flex;align-items:center;gap:10px;width:calc(100% + 16px);margin:0 -8px;padding:9px 8px;border-radius:9px;text-align:left;font-weight:600;color:var(--ink)}button.at:hover{background:var(--hover)}',
    '.at span{flex:1}.at svg{width:16px;height:16px;color:var(--muted)}.at .dot{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;flex:none;font-size:12px;font-weight:800;color:#fff;background:#F08A24}.at .dot.g{background:none}.at .dot.g svg{width:22px;height:22px;color:#1F8A5B}',
    '.li small{font-size:12px;font-weight:680;color:var(--ink2);background:var(--line2);border-radius:999px;padding:1px 9px;min-width:34px;text-align:center}',
    '.ok{display:flex;gap:11px;align-items:center;color:var(--ink2)}.ok svg{width:30px;height:30px;color:#1F8A5B;stroke-width:1.400}.ok b{display:block;font-weight:600;color:var(--ink)}.ok span{font-size:12.500px;color:var(--muted)}',
    '.li{display:flex;align-items:center;gap:10px;padding:8px 8px;margin:0 -8px;border-radius:8px;color:var(--ink2);font-weight:560}.li:hover{background:var(--hover);color:var(--ink)}.li svg{width:15px;height:15px;color:var(--muted)}.li span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.nt{font-size:12.500px;color:var(--muted);margin:6px 0 0}',
    '.fact{display:grid;grid-template-columns:1fr 1fr;gap:12px 10px}.fact div b{display:block;font-size:20px;font-weight:680;letter-spacing:-.015em}.fact div span{font-size:12px;color:var(--muted)}',
    '.empty{border:1px dashed var(--line);border-radius:14px;padding:26px;text-align:center;color:var(--muted);background:rgba(255,255,255,.500)}',
    /* ---- sidebar layout ---- */
    '.ws{display:none}.app.m-tree .ws{display:flex}',
    '.navbtn{padding:0;width:38px;justify-content:center}.navbtn span{display:none}',
    /* the sidebar has its own Navigator button: the top-bar one only where there is no sidebar (Side tree style on the
       homepage, narrow screens) */
    '.app:not(.m-tree) .navbtn,.app.shell .navbtn{display:none}',
    '.home{max-width:none;padding:22px 26px 60px}',
    '.app:not(.lite):not(.m-tree) .home{margin-left:248px}',
    '.side{position:fixed;left:0;top:56px;bottom:0;width:248px;z-index:25;display:flex;flex-direction:column;gap:2px;padding:16px 10px 20px;overflow-y:auto;overflow-x:hidden;background:var(--wave-side) left bottom/100% 380px no-repeat,var(--side,linear-gradient(180deg,#0C2530,#0A4753));color:rgba(255,255,255,.86)}',
    '.app.lite .side,.app.m-tree:not(.shell) .side{display:none}',
    '.side svg{width:19px;height:19px}.side :focus-visible{outline-color:#fff}',
    '.snav{display:flex;align-items:center;gap:11px;height:44px;padding:0 14px;margin-bottom:16px;border-radius:11px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.1);color:#fff;font-weight:720;font-size:14.500px;flex:none}.snav:hover{background:rgba(255,255,255,.2)}',
    '.si{display:flex;align-items:center;gap:12px;width:100%;height:42px;padding:0 14px;border-radius:10px;color:rgba(255,255,255,.86);font-weight:620;font-size:14.500px;text-align:left;flex:none}.si span{flex:1}.si:hover{background:rgba(255,255,255,.1);color:#fff}',
    '.si.cur{background:rgba(255,255,255,.16);color:#fff;font-weight:740;box-shadow:inset 3px 0 0 #fff}',
    '.si em{font-style:normal;font-size:11px;font-weight:750;min-width:20px;height:20px;line-height:20px;text-align:center;border-radius:10px;background:#2F7BF2;color:#fff;padding:0 6px}',
    '.si .cv{width:14px;height:14px;transition:transform .120s;transform:rotate(-90deg)}.si.shut .cv{transform:rotate(90deg)}',
    '.sw{display:flex;flex-direction:column;gap:2px;padding:2px 0 6px 20px;flex:none}.sw.shut{display:none}',
    '.swi{display:flex;align-items:center;gap:10px;height:36px;padding:0 14px;border-radius:9px;color:rgba(255,255,255,.8);font-weight:560;font-size:13.500px;text-align:left}.swi span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.swi:hover{background:rgba(255,255,255,.1);color:#fff}',
    '.swi.on{background:rgba(255,255,255,.18);color:#fff;font-weight:700}.swi.on:before{content:"";width:7px;height:7px;border-radius:50%;background:#7DB8FF;flex:none}',
    '.sdiv{height:1px;background:rgba(255,255,255,.16);margin:10px 8px;flex:none}',
    /* banner */
    '.hero{align-items:center;gap:18px}',
    '.hav{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;flex:none;font-size:22px;font-weight:750;background:var(--accent-soft);color:var(--accent-ink)}.hav svg{width:30px;height:30px}',
    '.hws{margin-left:auto;display:flex;flex-direction:column;gap:6px;width:280px;font-size:13px;font-weight:650;color:var(--muted)}',
    '.hws select{height:44px;border-radius:11px;border:1px solid var(--line);background:#fff;color:#0C1830;font:inherit;font-size:15px;font-weight:650;padding:0 12px;outline:none;cursor:pointer}',
    /* summary cards */
    '.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:26px}',
    '.kpi{display:flex;align-items:center;gap:13px;padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:16px;text-align:left;box-shadow:0 1px 2px rgba(16,28,40,.05);min-width:0;transition:box-shadow .120s,transform .120s,border-color .120s}.kpi:hover{transform:translateY(-2px);border-color:var(--accent)}',
    '.kpi .ki{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;flex:none;background:var(--accent-soft);color:var(--accent)}.kpi .ki svg{width:23px;height:23px}',
    '.kpi div{flex:1;min-width:0}.kpi div span{display:block;font-size:12.500px;font-weight:620;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kpi b{display:block;font-size:25px;font-weight:780;letter-spacing:-.020em;line-height:1.200}.kpi i{display:block;font-style:normal;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kpi>svg{width:16px;height:16px;color:var(--muted)}',
    /* workspace section and wide tiles */
    '.shx{display:flex;align-items:flex-end;gap:12px;margin:0 0 16px}.shx h2{margin:0;font-size:22px;font-weight:780;letter-spacing:-.020em;position:relative;padding-left:16px}.shx h2:before{content:"";position:absolute;left:0;top:3px;bottom:3px;width:5px;border-radius:5px;background:var(--accent)}',
    '.shx p{margin:4px 0 0 16px;color:var(--ink2);font-size:14px}.shx button{margin-left:auto;display:inline-flex;align-items:center;gap:4px;color:var(--accent-ink);font-weight:680;white-space:nowrap}.shx button svg{width:14px;height:14px}',
    '.tiles{grid-template-columns:repeat(auto-fill,minmax(236px,1fr))}',
    '.tile{flex-direction:row;align-items:center;gap:14px;padding:16px 14px 16px 16px;min-height:96px}.tile .ic{width:52px;height:52px;margin:0}.tile .ic img{width:34px;height:34px}',
    '.tile .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.tile b,.tile i{padding-right:0}.tile .go{position:static;flex:none}',
    /* right-hand panels */
    '.qas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}',
    '.qa{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 4px 10px;border:1px solid var(--line);border-radius:12px;text-align:center;font-size:12px;font-weight:650;line-height:1.250;color:var(--ink);min-width:0}.qa:hover{border-color:var(--accent);background:var(--accent-soft)}.qa svg{width:22px;height:22px;color:var(--accent)}.qa span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}',
    '.li .cv{width:14px;height:14px}',
    '@media (max-width:1280px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media (max-width:1140px){.home{grid-template-columns:1fr}}',
    '@media (max-width:900px){.side{display:none}.app:not(.lite):not(.m-tree) .home{margin-left:0}.ws{display:flex}.brand i,.hws{display:none}.app:not(.lite) .navbtn{display:inline-flex}}'
  ].join('\n');

  var HOMEPAGE = ORIGIN + '/psc/' + PSITE + '/' + PSM[2] + '/' + PSM[3] + '/c/NUI_FRAMEWORK.PT_LANDINGPAGE.GBL';
  var uname = String(USER.name || USER.id || '').trim();
  var uid = (function () { /* avatar initials */
    var w = uname.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    return (w.length > 1 ? w[0].charAt(0) + w[w.length - 1].charAt(0) : (w[0] || '').slice(0, 2)).toUpperCase();
  })();
  var BRAND = CFG.brand == null ? 'PSX' : CFG.brand, PRODUCT = CFG.product || '', PRODUCT_NAME = CFG.productName || '';
  root.innerHTML = '<style>' + CSS + '</style>' +
    '<div class="app' + (SHELL ? ' shell' : LITE ? ' lite' : '') + (FLUID ? ' fluid' : '') + (PHONE ? ' phone' : '') + '" id="app">' +
    '<header class="top">' +
    '<div class="bar">' +
    '<button class="navbtn" id="navbtn" aria-haspopup="true" aria-expanded="false" aria-label="Navigator" title="Navigator">' + ICON.menu + '<span>Navigator</span></button>' +
    '<a class="brand" href="' + (SHELL ? esc(HOMEPAGE) : '#') + '" id="brand"><svg class="bmk" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11"/><path d="M13 29V11h8.2c4.1 0 6.8 2.4 6.8 6s-2.7 6-6.8 6H17.6"/><circle cx="27.5" cy="28" r="2.6"/></svg>' + esc(BRAND) + (PRODUCT ? ' <i>' + esc(PRODUCT) + '</i>' : '') + '</a>' +
    '<div class="search">' + ICON.search + '<input id="q" type="text" autocomplete="off" spellcheck="false" placeholder="Search pages, tasks and workspaces" aria-label="Search"><span class="kbd">Ctrl K</span></div>' +
    '<div class="acts">' +
    '<button class="ib" id="bRec" title="Recently visited" aria-label="Recently visited">' + ICON.clock + '</button>' +
    '<button class="ib" id="bFav" title="Favorites" aria-label="Favorites">' + ICON.heart + '</button>' +
    '<button class="ib" id="bBell" title="Notifications" aria-label="Notifications">' + ICON.bell + '<span class="bdg" id="bdg"></span></button>' +
    '<button class="av" id="bUser" aria-haspopup="true" title="' + esc(uname ? 'Signed in as ' + uname : 'Account') + '" aria-label="Account menu">' + (esc(uid) || ICON.menu) + '</button>' +
    '</div></div>' +
    '<nav class="ws" id="ws" aria-label="Workspaces"></nav>' +
    '</header>' +
    '<nav class="side" id="side" aria-label="Main"></nav>' +
    '<main class="home" id="home"></main>' +
    '<div class="scrim" id="scrim"></div>' +
    '<div class="pop mega" id="mega" role="menu"></div>' +
    '<div class="pop fly" id="fly"></div>' +
    '<div class="pop wsp" id="wsp"></div>' +
    '<div class="pop pal" id="pal"></div>' +
    '<div class="pop pal" id="qab" style="width:360px"></div>' +
    '<button class="fab" id="fab" aria-haspopup="true">' + ICON.menu + '<span>Menu</span><kbd>Ctrl K</kbd></button>' +
    (OVERLAY && CFG.shellOff ? '<button class="fab fab2" id="fab2" title="Show this page in the new design">' + ICON.swap + '<span>New design</span></button>' : '') +
    '</div>';

  function $(id) { return root.getElementById(id); }
  function go(url) { location.href = ORIGIN + url; }
  function pathText(p) { return p && p.length ? p.join('  ›  ') : 'Personal'; }

  /* ---------- delivered homepage on demand ---------- */
  /* Everything PSX does not offer yet (Personalize Homepage, My Preferences, the notification list, live tile content)
     stays one click away: the delivered page is still in the DOM, so it is shown again without a reload. */
  var pill = null;
  function showNative(on) {
    if (LITE) { if (SHELL && window.__PSX_API__ && window.__PSX_API__.shellNative) window.__PSX_API__.shellNative(on); return; }
    hide.disabled = !!on; host.style.display = on ? 'none' : '';
    try { on ? sessionStorage.setItem('psx-native', '1') : sessionStorage.removeItem('psx-native'); } catch (e) { }
    if (on && !pill) {
      pill = document.createElement('button'); pill.id = 'psx-back'; pill.type = 'button'; pill.textContent = 'New homepage';
      pill.style.cssText = 'position:fixed;z-index:2147483600;right:16px;bottom:16px;height:36px;padding:0 16px;border:0;border-radius:999px;background:#131920;color:#fff;font:600 13px Segoe UI,Arial,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.3);visibility:visible';
      pill.onclick = function () { showNative(false); };
      document.body.appendChild(pill);
    }
    if (pill) pill.style.display = on ? '' : 'none';
  }
  function signOut() { /* the cached menu must not outlive the session on a shared computer */
    try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && k.indexOf('psx-nav:') === 0) localStorage.removeItem(k); } sessionStorage.removeItem('psx-native'); sessionStorage.removeItem('psx-stampok:' + PSITE + ':' + PSM[2]); if (CFG.fbKey) sessionStorage.removeItem(CFG.fbKey); } catch (e) { }
  }
  var LOGOUT = '/psp/' + PSITE + '/' + PSM[2] + '/' + PSM[3] + '/?cmd=logout';

  /* ---------- workspace tabs ---------- */
  function renderTabs() {
    $('ws').innerHTML = '<a class="wt' + (state.ws < 0 ? ' cur' : '') + '" href="#" data-home="1">' + ICON.home + 'Home</a>' + WS.map(function (w, i) {
      return '<button class="wt' + (i === state.ws ? ' cur' : '') + '" data-ws="' + i + '">' + esc(w.label) + (w.tiles.length ? ICON.down : ' <small>empty</small>') + '</button>';
    }).join('');
  }
  var wsTimer, wsOpen = -1;
  function openWs(i, anchor) {
    var w = WS[i];
    if (!w || !w.tiles.length) return closeWs();
    wsOpen = i;
    var r = anchor.getBoundingClientRect(), p = $('wsp');
    p.innerHTML = '<h3>' + esc(w.label) + '<span>' + w.tiles.length + ' apps</span></h3><div class="tg">' + w.tiles.map(function (t, k) {
      return '<button class="tm" data-tile="' + i + ':' + k + '"><span class="ic">' + (t.img ? '<img src="' + esc(t.img) + '" alt="">' : ICON.grid) + '</span><span>' + esc(t.label) + '</span></button>';
    }).join('') + '</div>';
    p.style.left = Math.max(12, Math.min(r.left - 8, window.innerWidth - 772)) + 'px';
    p.classList.add('on'); overlay(true);
    [].forEach.call(root.querySelectorAll('.wt'), function (b) { b.classList.toggle('open', b === anchor); });
  }
  function closeWs() { wsOpen = -1; $('wsp').classList.remove('on'); [].forEach.call(root.querySelectorAll('.wt'), function (b) { b.classList.remove('open'); }); overlay(); }
  function launchTile(key) { var a = key.split(':'), t = WS[+a[0]].tiles[+a[1]]; if (t && t.url) return go(t.url); if (t && t.el) t.el.click(); }

  /* ---------- mega menu ---------- */
  var mega = { open: false, l1: 0, stack: [], filter: '' }, megaTimer, railTimer, flyTimer;
  var L1 = (NAV.children || []).filter(function (c) { return c.kind === 'folder'; });
  var L1LINKS = (NAV.children || []).filter(function (c) { return c.kind !== 'folder'; });
  function overlay(force) {
    var on = force || mega.open || wsOpen >= 0 || $('pal').classList.contains('on');
    $('scrim').classList.toggle('on', !!on);
  }
  function openMega() {
    clearTimeout(megaTimer); if (window.__PSX_API__ && window.__PSX_API__.navOverride && window.__PSX_API__.navOverride()) return; if (mega.open) return;
    closeWs(); closePal(); closeQab();
    mega.open = true; $('navbtn').classList.add('on'); $('navbtn').setAttribute('aria-expanded', 'true');
    renderMega(); $('mega').classList.add('on'); overlay();
  }
  function closeMega() { mega.open = false; mega.stack = []; mega.filter = ''; $('navbtn').classList.remove('on'); $('navbtn').setAttribute('aria-expanded', 'false'); $('mega').classList.remove('on'); closeFly(); overlay(); }
  function curNode() { return mega.stack.length ? mega.stack[mega.stack.length - 1] : L1[mega.l1]; }
  function renderMega() {
    var total = stats(NAV);
    $('mega').innerHTML = '<div class="rail"><div class="rl">Areas</div>' + L1.map(function (f, i) {
      return '<button class="ri' + (i === mega.l1 ? ' on' : '') + '" data-l1="' + i + '"><span>' + esc(f.label) + '</span>' + ICON.chev + '</button>';
    }).join('') + '<div class="rl" style="margin-top:8px">Personal</div>' + L1LINKS.map(function (l) {
      return '<a class="ri" href="' + esc(ORIGIN + l.url) + '"><span>' + esc(l.label) + '</span></a>';
    }).join('') + '</div><div class="pane" id="pane"></div>' +
      '<div class="mf">' + ICON.bolt + '<span><b>' + fmt(INDEX.length) + ' pages</b> in ' + fmt(total.folders) + ' folders</span><span class="sp">Hover to browse · click a heading to drill in · Esc to close</span></div>';
    renderPane();
  }
  function renderPane() {
    var node = curNode(), st = stats(node), q = mega.filter.trim();
    var crumbs = '';
    if (mega.stack.length) {
      crumbs = '<div class="crumbs"><button data-up="-1">' + esc(L1[mega.l1].label) + '</button>' + mega.stack.slice(0, -1).map(function (n, i) { return ICON.chev + '<button data-up="' + i + '">' + esc(n.label) + '</button>'; }).join('') + ICON.chev + '</div>';
    }
    var head = '<div class="ph">' + crumbs + '<h2>' + esc(node.label) + '</h2><span class="cnt">' + fmt(st.pages) + (st.partial ? '+' : '') + ' pages' + (st.folders ? ' · ' + fmt(st.folders) + ' folders' : '') + '</span>' +
      '<label class="flt">' + ICON.search + '<input id="flt" type="text" placeholder="Filter this area" value="' + esc(mega.filter) + '"></label></div>';
    var body;
    if (q) {
      var prefix = L1[mega.l1].label;
      var pool = INDEX.filter(function (it) { return it.path[0] === prefix; });
      var res = search(q, pool, 60);
      body = res.length ? '<div class="cols">' + res.map(function (it) {
        return '<a class="res" href="' + esc(ORIGIN + it.url) + '"><b>' + mark(it.label, q) + '</b><i>' + esc(pathText(it.path.slice(1))) + '</i></a>';
      }).join('') + '</div>' : '<div class="pe">No pages in ' + esc(prefix) + ' match “' + esc(q) + '”.</div>';
    } else {
      var links = node.children.filter(function (c) { return c.kind !== 'folder'; });
      var folders = node.children.filter(function (c) { return c.kind === 'folder'; });
      var CAP = folders.length > 14 ? 5 : 7;
      body = '<div class="cols">';
      if (links.length) body += '<div class="grp">' + (folders.length ? '<div class="gh" style="pointer-events:none">' + ICON.page + 'Pages</div>' : '') + links.map(itemHtml).join('') + '</div>';
      folders.forEach(function (f, fi) {
        var kids = f.children, shown = kids.slice(0, CAP), s = stats(f);
        body += '<div class="grp"><button class="gh" data-drill="' + node.children.indexOf(f) + '">' + esc(f.label) + ICON.chev + '<em>' + (s.pages ? fmt(s.pages) + (s.partial ? '+' : '') : '') + '</em></button>' +
          shown.map(function (c) { return itemHtml(c, node.children.indexOf(f)); }).join('') +
          (kids.length > CAP ? '<button class="it more" data-drill="' + node.children.indexOf(f) + '"><span>View all ' + kids.length + '</span></button>' : '') +
          (!kids.length ? '<button class="it more" data-drill="' + node.children.indexOf(f) + '"><span>Browse</span>' + ICON.chev + '</button>' : '') + '</div>';
      });
      body += '</div>';
      if (!node.children.length) body = '<div class="pe">Loading…</div>';
    }
    $('pane').innerHTML = head + '<div class="pb">' + body + '</div>';
    if (!node.children.length || node.truncated) ensureLoaded(node).then(function () { if (mega.open && curNode() === node && node.children.length) { buildIndex(); renderPane(); } });
  }
  function itemHtml(c, parentIdx) {
    if (c.kind === 'folder') return '<button class="it" data-sub="' + (parentIdx == null ? '' : parentIdx) + ':' + c._parent.children.indexOf(c) + '"><span>' + esc(c.label) + '</span>' + ICON.chev + '</button>';
    return '<a class="it" href="' + esc(ORIGIN + c.url) + '" title="' + esc(c.label) + '"><span>' + esc(c.label) + '</span></a>';
  }
  function nodeFromSub(key) {
    var a = key.split(':'), base = curNode();
    if (a[0] !== '') base = base.children[+a[0]];
    return base.children[+a[1]];
  }
  function drillTo(n) {
    var chain = []; for (var x = n; x && x !== L1[mega.l1] && x !== NAV; x = x._parent) chain.unshift(x);
    mega.stack = chain; mega.filter = ''; closeFly(); renderPane();
  }
  function openFly(n, anchor) {
    clearTimeout(flyTimer);
    var f = $('fly'), r = anchor.getBoundingClientRect();
    function paint() {
      f.innerHTML = '<h4>' + esc(n.label) + '</h4>' + (n.children.length ? n.children.map(function (c) {
        return c.kind === 'folder' ? '<button class="it" data-flydrill="' + n.children.indexOf(c) + '"><span>' + esc(c.label) + '</span>' + ICON.chev + '</button>' : '<a class="it" href="' + esc(ORIGIN + c.url) + '"><span>' + esc(c.label) + '</span></a>';
      }).join('') : '<div class="pe" style="padding:10px">Loading…</div>');
    }
    f._node = n; paint();
    var left = r.right + 6; if (left + 296 > window.innerWidth) left = r.left - 296;
    f.style.left = left + 'px'; f.style.top = Math.max(60, Math.min(r.top - 10, window.innerHeight - 440)) + 'px';
    f.classList.add('on');
    [].forEach.call(root.querySelectorAll('.it.hot'), function (e) { e.classList.remove('hot'); }); anchor.classList.add('hot');
    if (!n.children.length || n.truncated) ensureLoaded(n).then(function () { if (f._node === n) paint(); });
  }
  function closeFly() { $('fly').classList.remove('on'); [].forEach.call(root.querySelectorAll('#mega .it.hot'), function (e) { e.classList.remove('hot'); }); }

  /* ---------- search palette ---------- */
  var pal = { hot: 0, items: [] };
  function closePal() { $('pal').classList.remove('on'); if (LITE) app.classList.remove('cmd'); overlay(); }
  function renderPal() {
    var q = $('q').value.trim(), p = $('pal'), html = '';
    var r = root.querySelector('.search').getBoundingClientRect();
    if (OVERLAY) { r = root.querySelector('.top').getBoundingClientRect(); p.style.top = (r.bottom + 6) + 'px'; p.style.left = r.left + 'px'; p.style.width = r.width + 'px'; }
    else { p.style.left = r.left + 'px'; p.style.width = Math.max(r.width, 560) + 'px'; }
    pal.items = [];
    var rx = [], tail = '';
    RESOLVERS.forEach(function (f) { try { rx = rx.concat(f(q) || []); } catch (e) { } });
    rx.forEach(function (x, i) { pal.items.push({ cmd: x, label: x.label, sub: x.sub || '', icon: x.icon || ICON.bolt, _head: x.head && (i === 0 || rx[i - 1].head !== x.head) ? x.head : '' }); });
    if (!q) {
      var rec = (state.recents || []).slice(0, 7);
      rec.forEach(function (it, i) { pal.items.push({ url: it.url, label: it.label, sub: it.path ? pathText(it.path) : 'Recently visited', icon: ICON.clock, _head: i === 0 ? 'Recently visited' : '' }); });
      if (!rec.length) tail = '<div class="pe">Type to search ' + fmt(INDEX.length) + ' pages.</div>';
    } else {
      var tiles = [];
      WS.forEach(function (w, i) { w.tiles.forEach(function (t, k) { if (t.label.toLowerCase().indexOf(q.toLowerCase()) >= 0) tiles.push({ tile: i + ':' + k, label: t.label, sub: w.label + ' workspace', icon: ICON.grid, img: t.img }); }); });
      var seenT = {}; tiles = tiles.filter(function (t) { if (seenT[t.label]) return false; seenT[t.label] = 1; return true; }).slice(0, 3);
      var all = search(q, INDEX, 40), tot = all.total, recU = {}; (state.recents || []).forEach(function (r) { recU[r.url] = 1; }); (state.favs || []).forEach(function (r) { recU[r.url] = 1; }); var res = all.filter(function (x) { return recU[x.url]; }).concat(all.filter(function (x) { return !recU[x.url]; })).slice(0, 9); res.total = tot;
      var ql = q.toLowerCase().split(/\s+/).filter(Boolean), cmds = COMMANDS.filter(function (c) { var t = (c.label + ' ' + (c.keywords || '')).toLowerCase(); return ql.every(function (w) { return t.indexOf(w) >= 0; }); }).slice(0, 3);
      cmds.forEach(function (c, i) { pal.items.push({ cmd: c, label: c.label, sub: c.sub || 'Action', icon: c.icon || ICON.bolt, _head: i === 0 ? 'Actions' : '' }); });
      tiles.forEach(function (t, i) { t._head = i === 0 ? 'Apps' : ''; pal.items.push(t); });
      res.forEach(function (it, i) { pal.items.push({ url: it.url, label: it.label, sub: pathText(it.path), icon: ICON.page, _first: i === 0, _total: res.total }); });
      if (!pal.items.length) html += '<div class="pe">Nothing matches “' + esc(q) + '”.</div>';
    }
    if (pal.hot >= pal.items.length) pal.hot = 0;
    var seenPages = false;
    pal.items.forEach(function (it, i) {
      if (it._head) html += '<div class="pl">' + esc(it._head) + '</div>';
      if (it._first && !seenPages) { html += '<div class="pl">Pages<span>' + fmt(it._total) + ' matches</span></div>'; seenPages = true; }
      var inner = '<span class="pi">' + (it.img ? '<img src="' + esc(it.img) + '" alt="" style="width:20px;height:20px">' : it.icon) + '</span><div><b>' + (q ? mark(it.label, q) : esc(it.label)) + '</b><i>' + esc(it.sub) + '</i></div><kbd>Enter</kbd>';
      html += it.url ? '<a class="pr' + (i === pal.hot ? ' hot' : '') + '" data-i="' + i + '" href="' + esc(ORIGIN + it.url) + '">' + inner + '</a>' : it.cmd ? '<button class="pr' + (i === pal.hot ? ' hot' : '') + '" data-i="' + i + '" data-cmd="1" style="width:100%;text-align:left">' + inner + '</button>' : '<button class="pr' + (i === pal.hot ? ' hot' : '') + '" data-i="' + i + '" data-tile="' + it.tile + '" style="width:100%;text-align:left">' + inner + '</button>';
    });
    html += tail + '<div class="pfoot"><span>↑↓ navigate</span><span>Enter open</span><span>Esc close</span><span>' + fmt(INDEX.length) + ' pages indexed' + (state.indexing ? ' · still reading the menu…' : '') + '</span></div>';
    p.innerHTML = html; p.classList.add('on'); overlay();
  }

  /* ---------- quick lists (recents / favorites / notifications) ---------- */
  function closeQab() { $('qab').classList.remove('on'); [].forEach.call(root.querySelectorAll('.ib'), function (b) { b.classList.remove('on'); }); }
  function openQab(kind, btn) {
    var p = $('qab'), was = p.classList.contains('on') && p._kind === kind;
    closeQab(); if (was) return;
    closeMega(); closeWs(); closePal();
    if (kind !== 'user') loadData(); /* classic pages ask for these only now */
    var r = btn.getBoundingClientRect(), html = '';
    if (kind === 'bell') html = '<div class="pl">Notifications</div><div class="pe">' + (state.notif === 0 ? 'You’re all caught up — no actions or alerts.' : (state.notif == null ? 'Loading…' : fmt(state.notif) + ' new')) + '</div>' +
      (state.notif ? '<button class="pr" data-act="notif"><span class="pi">' + ICON.bell + '</span><div><b>Open notifications</b><i>Shows the delivered notification panel</i></div></button>' : '');
    else if (kind === 'user') html = (uname ? '<div class="uh"><b>' + esc(uname) + '</b>' + (USER.id && USER.id !== uname ? '<i>' + esc(USER.id) + '</i>' : '') + '</div>' : '') +
      (SHELL ? '<button class="pr" data-act="native"><span class="pi">' + ICON.swap + '</span><div><b>Delivered header</b><i>Add to favorites, preferences, NavBar</i></div></button>' +
        '<button class="pr" data-act="shelloff"><span class="pi">' + ICON.page + '</span><div><b>Switch off the new page design</b><i>Classic pages go back to the delivered look</i></div></button>'
        : '<button class="pr" data-act="native"><span class="pi">' + ICON.swap + '</span><div><b>Delivered homepage</b><i>Personalize, preferences and live tiles</i></div></button>') +
      (HOOKS.userExtra ? HOOKS.userExtra() || '' : '') +
      '<a class="pr" data-act="signout" href="' + esc(ORIGIN + LOGOUT) + '"><span class="pi">' + ICON.out + '</span><div><b>Sign out</b></div></a>' +
      (CFG.build ? '<div class="ver">PSX ' + esc(CFG.build) + '</div>' : '');
    else {
      var list = kind === 'rec' ? state.recents : state.favs;
      html = '<div class="pl">' + (kind === 'rec' ? 'Recently visited' : 'Favorites') + '</div>' + (list == null ? '<div class="pe">Loading…</div>' : list.length ? list.map(function (it) {
        return '<a class="pr" href="' + esc(ORIGIN + it.url) + '"><span class="pi">' + (kind === 'rec' ? ICON.clock : ICON.heart) + '</span><div><b>' + esc(it.label) + '</b><i>' + esc(it.path ? pathText(it.path) : '') + '</i></div></a>';
      }).join('') : '<div class="pe">Nothing here yet.</div>');
    }
    p.innerHTML = html; p._kind = kind; p._btn = btn;
    if (btn.closest('.side')) { p.style.top = Math.max(60, Math.min(r.top - 8, window.innerHeight - 420)) + 'px'; p.style.left = (r.right + 14) + 'px'; } /* opened from the sidebar: beside it */
    else if (btn.closest('.home')) { p.style.top = Math.max(60, Math.min(r.bottom + 8, window.innerHeight - 340)) + 'px'; p.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 376)) + 'px'; } /* from a card: below it */
    else { p.style.top = '52px'; p.style.left = Math.max(8, Math.min(r.left - 150, window.innerWidth - 376)) + 'px'; }
    p.classList.add('on'); btn.classList.add('on');
  }
  function paintBadge() { var b = $('bdg'); b.textContent = state.notif > 99 ? '99+' : (state.notif || ''); b.classList.toggle('on', state.notif > 0); }

  /* ---------- home ---------- */
  function greeting() { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
  function renderSide() {
    if (LITE) return;
    var cv = ICON.chev.replace('<svg', '<svg class="cv"');
    $('side').innerHTML = '<button class="snav" data-openmega="1" aria-haspopup="true">' + ICON.layers + '<span>Navigator</span></button>' +
      '<a class="si cur" href="#" data-home="1">' + ICON.home + '<span>Home</span></a>' +
      '<button class="si' + (state.fold ? ' shut' : '') + '" data-fold="1" aria-expanded="' + (state.fold ? 'false' : 'true') + '">' + ICON.grid + '<span>Workspaces</span>' + cv + '</button>' +
      '<div class="sw' + (state.fold ? ' shut' : '') + '">' + WS.map(function (x, i) {
        return '<button class="swi' + (i === state.ws ? ' on' : '') + '" data-pick="' + i + '" title="' + esc(x.label) + '"><span>' + esc(x.label) + '</span></button>';
      }).join('') + (HOOKS.sideExtra ? HOOKS.sideExtra() : '') + '</div>' +
      '<div class="sdiv"></div>' +
      '<button class="si" data-side="bell">' + ICON.bell + '<span>Notifications</span>' + (state.notif > 0 ? '<em>' + (state.notif > 99 ? '99+' : state.notif) + '</em>' : '') + '</button>' +
      '<button class="si" data-side="fav">' + ICON.heart + '<span>Favorites</span></button>' +
      '<button class="si" data-side="rec">' + ICON.clock + '<span>Recently visited</span></button>';
  }
  function renderHome() {
    var total = stats(NAV), w = WS[state.ws] || { tiles: [], label: '' };
    var dopt = { weekday: 'long', month: 'long', day: 'numeric' }, today;
    try { today = new Date().toLocaleDateString(LOCALE, dopt); } catch (e) { today = new Date().toLocaleDateString(undefined, dopt); }
    var rec = state.recents, fav = state.favs, n = state.notif;
    var cv = ICON.chev.replace('<svg', '<svg class="cv"');
    var html = '<div class="hero"><span class="hav" aria-hidden="true">' + (esc(uid) || ICON.user) + '</span><div><h1>' + greeting() + (uname ? ', ' + esc(uname) : '') + '</h1><p>' + (w.label ? esc(w.label) + '  •  ' : '') + esc(today) + '</p></div>' +
      (WS.length > 1 && !PHONE ? '<label class="hws">Workspace<select id="wsSel">' + WS.map(function (x, i) { return '<option value="' + i + '"' + (i === state.ws ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select></label>' : '') + '</div>';
    if (PHONE && WS.length > 1) html += '<div class="wchips" role="tablist" aria-label="Workspaces">' + WS.map(function (x, i) { return '<button class="wchip' + (i === state.ws ? ' on' : '') + '" role="tab" aria-selected="' + (i === state.ws) + '" data-pick="' + i + '">' + esc(x.label) + '</button>'; }).join('') + '</div>'; /* phone: the workspaces as a row of chips */
    if (HOOKS.homeBanner) try { html += HOOKS.homeBanner() || ''; } catch (e) { } /* e.g. "Get PSX on your home screen" (psx-install.js) */
    html += '<div>';
    /* summary cards: only numbers this script really has */
    function kpi(attr, icon, label, value, note) { return '<button class="kpi" ' + attr + '><span class="ki">' + icon + '</span><div><span>' + label + '</span><b>' + value + '</b><i>' + note + '</i></div>' + ICON.chev + '</button>'; }
    html += '<div class="kpis">' +
      kpi('data-side="bell"', ICON.bell, 'Notifications', n == null ? '–' : fmt(n), n == null ? 'Checking…' : n ? 'Need your attention' : 'All caught up') +
      kpi('data-side="fav"', ICON.heart, 'Favorites', fav == null ? '–' : fmt(fav.length), 'Pages you marked') +
      kpi('data-side="rec"', ICON.clock, 'Recently visited', rec == null ? '–' : fmt(rec.length), 'Pick up where you left off') +
      kpi('data-openmega="1"', ICON.layers, 'Pages you can open', fmt(INDEX.length), fmt(total.folders) + ' folders in the Navigator') + '</div>';
    if (w.mine && HOOKS.mineSection) html += HOOKS.mineSection(w, state.ws); else
    html += '<section class="sec"><div class="shx"><div><h2>' + esc(w.label || 'Workspace') + '</h2><p>' + (w.tiles.length ? fmt(w.tiles.length) + (w.tiles.length === 1 ? ' app' : ' apps') + ' in this workspace' : 'No apps in this workspace yet') + '</p></div><button data-openmega="1">Open Navigator' + ICON.chev + '</button></div>' +
      (w.tiles.length ? '<div class="tiles">' + w.tiles.map(function (t, k) {
        return '<button class="tile" data-tile="' + state.ws + ':' + k + '"><span class="ic">' + (t.img ? '<img src="' + esc(t.img) + '" alt="">' : ICON.grid) + '</span><span class="tx"><b>' + esc(t.label) + '</b>' + (t.sub ? '<i>' + esc(t.sub) + '</i>' : '') + '</span><svg class="go" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>';
      }).join('') + '</div>' : '<div class="empty">“' + esc(w.label) + '” has no tiles yet.</div>') + '</section>';
    html += '</div><aside>';
    CARDS.forEach(function (f) { if (f.top) try { html += f() || ''; } catch (e) { } }); /* cards marked top come first in the right column */
    html += '<div class="card"><h3>' + ICON.bell + 'Needs your attention</h3>' + (n === 0 ? '<div class="at"><span class="dot g">' + ICON.check + '</span><span>You’re all caught up</span></div>' : n == null ? '<p class="nt">Checking…</p>' : '<button class="at" data-act="notif"><span class="dot">!</span><span>' + fmt(n) + (n === 1 ? ' item needs' : ' items need') + ' your attention</span>' + ICON.chev + '</button>') + '</div>';
    html += '<div class="card"><h3>' + ICON.bolt + 'Quick actions' + (fav && fav.length > 4 ? '<button data-side="fav">View all</button>' : '') + '</h3>' +
      (fav == null ? '<p class="nt">Loading…</p>' : fav.length ? '<div class="qas">' + fav.slice(0, 4).map(function (it) {
        return '<a class="qa" href="' + esc(ORIGIN + it.url) + '" title="' + esc(it.label) + '">' + ICON.page + '<span>' + esc(it.label) + '</span></a>';
      }).join('') + '</div>' : '<p class="nt">Your favorites become one-click actions here. Add a page from its Actions menu.</p>') + '</div>';
    html += '<div class="card"><h3>' + ICON.clock + 'Recent items' + (rec && rec.length > 5 ? '<button data-side="rec">View all</button>' : '') + '</h3>' +
      (rec == null ? '<p class="nt">Loading…</p>' : rec.length ? rec.slice(0, 5).map(function (it) {
        return '<a class="li" href="' + esc(ORIGIN + it.url) + '" title="' + esc(it.path ? pathText(it.path) : it.label) + '">' + ICON.page + '<span style="flex:1">' + esc(it.label) + '</span>' + cv + '</a>';
      }).join('') : '<p class="nt">Pages you open will appear here.</p>') + '</div>';
    html += '<div class="card"><h3>' + ICON.folder + 'Browse by area<button data-openmega="1">Open Navigator</button></h3>' + L1.slice(0, 6).map(function (f, i) {
      return '<button class="li" data-area="' + i + '" style="width:calc(100% + 16px);text-align:left">' + ICON.folder + '<span style="flex:1">' + esc(f.label) + '</span><small>' + fmt(stats(f).pages) + '</small></button>';
    }).join('') + '</div>';
    CARDS.forEach(function (f) { if (!f.top) try { html += f() || ''; } catch (e) { } });
    html += '</aside>';
    $('home').innerHTML = html;
    renderSide();
  }

  /* ---------- events ---------- */
  var app = $('app');
  $('navbtn').addEventListener('mouseenter', function () { clearTimeout(megaTimer); megaTimer = setTimeout(openMega, 90); });
  $('navbtn').addEventListener('mouseleave', function () { clearTimeout(megaTimer); megaTimer = setTimeout(function () { if (mega.open) closeMega(); }, 260); });
  function toggleMega(e) {
    clearTimeout(megaTimer);
    if (mega.open) return closeMega();
    openMega();
    if (e && e.detail === 0) { var first = root.querySelector('#mega .ri'); if (first) first.focus(); } /* opened from the keyboard */
  }
  function selectL1(i) {
    if (i === mega.l1 && !mega.stack.length) return;
    mega.l1 = i; mega.stack = []; mega.filter = ''; closeFly();
    [].forEach.call(root.querySelectorAll('.ri[data-l1]'), function (b, k) { b.classList.toggle('on', k === i); });
    renderPane();
  }
  $('navbtn').addEventListener('click', toggleMega);
  $('fab').addEventListener('click', toggleMega);
  $('mega').addEventListener('mouseenter', function () { clearTimeout(megaTimer); });
  $('mega').addEventListener('mouseleave', function () { megaTimer = setTimeout(function () { if (root.activeElement && root.activeElement.id === 'flt') return; closeMega(); }, 320); });
  $('fly').addEventListener('mouseenter', function () { clearTimeout(megaTimer); clearTimeout(flyTimer); });
  $('fly').addEventListener('mouseleave', function () { flyTimer = setTimeout(closeFly, 220); megaTimer = setTimeout(closeMega, 420); });

  $('mega').addEventListener('mouseover', function (e) {
    var ri = e.target.closest('[data-l1]');
    if (ri) {
      clearTimeout(railTimer);
      railTimer = setTimeout(function () { selectL1(+ri.getAttribute('data-l1')); }, 70);
      return;
    }
    var sub = e.target.closest('[data-sub]');
    if (sub) { clearTimeout(flyTimer); flyTimer = setTimeout(function () { openFly(nodeFromSub(sub.getAttribute('data-sub')), sub); }, 140); return; }
    if (e.target.closest('.it,.gh')) { clearTimeout(flyTimer); flyTimer = setTimeout(closeFly, 220); }
  });
  $('mega').addEventListener('click', function (e) {
    var d = e.target.closest('[data-drill]'), s = e.target.closest('[data-sub]'), u = e.target.closest('[data-up]'), l1 = e.target.closest('[data-l1]');
    if (l1) { clearTimeout(railTimer); selectL1(+l1.getAttribute('data-l1')); }
    else if (d) drillTo(curNode().children[+d.getAttribute('data-drill')]);
    else if (s) drillTo(nodeFromSub(s.getAttribute('data-sub')));
    else if (u) { var k = +u.getAttribute('data-up'); mega.stack = k < 0 ? [] : mega.stack.slice(0, k + 1); renderPane(); }
  });
  $('mega').addEventListener('input', function (e) {
    if (e.target.id !== 'flt') return;
    mega.filter = e.target.value; var pos = e.target.selectionStart; renderPane();
    var f = $('flt'); f.focus(); f.setSelectionRange(pos, pos);
  });
  $('fly').addEventListener('click', function (e) { var d = e.target.closest('[data-flydrill]'); if (d) drillTo($('fly')._node.children[+d.getAttribute('data-flydrill')]); });

  $('ws').addEventListener('mouseover', function (e) {
    var b = e.target.closest('[data-ws]'); clearTimeout(wsTimer);
    if (b) wsTimer = setTimeout(function () { if (mega.open) closeMega(); closePal(); openWs(+b.getAttribute('data-ws'), b); }, 110);
    else if (e.target.closest('[data-home]')) wsTimer = setTimeout(closeWs, 150);
  });
  $('ws').addEventListener('mouseleave', function () { clearTimeout(wsTimer); wsTimer = setTimeout(closeWs, 280); });
  $('wsp').addEventListener('mouseenter', function () { clearTimeout(wsTimer); });
  $('wsp').addEventListener('mouseleave', function () { wsTimer = setTimeout(closeWs, 260); });
  $('ws').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ws]');
    if (b) { pickWs(+b.getAttribute('data-ws')); closeWs(); renderTabs(); renderHome(); }
    if (e.target.closest('[data-home]')) { e.preventDefault(); app.scrollTo({ top: 0 }); }
  });
  app.addEventListener('click', function (e) {
    var act = e.target.closest('[data-act]');
    if (act) {
      var what = act.getAttribute('data-act');
      if (what === 'signout') { signOut(); return; } /* the link itself then goes to ?cmd=logout */
      if (what === 'shelloff') { try { localStorage.setItem('psx-shell', 'off'); } catch (e3) { } location.reload(); return; }
      closeQab(); showNative(true);
      if (what === 'notif') { var nb = document.getElementById('PT_NOTIFY') || document.querySelector('#pthdr2notify,#pthdr2notification,a[id*="notif" i]'); if (nb) nb.click(); } /* delivered notification button, when the banner has one */
      return;
    }
    var cm = e.target.closest('[data-cmd]'); if (cm) { var ci = pal.items[+cm.getAttribute('data-i')]; closePal(); if (ci && ci.cmd) ci.cmd.run(); return; }
    var t = e.target.closest('[data-tile]'); if (t) { launchTile(t.getAttribute('data-tile')); return; }
    var sd = e.target.closest('[data-side]'); if (sd) { openQab(sd.getAttribute('data-side'), sd); return; }
    if (e.target.closest('.side [data-home]')) { e.preventDefault(); closeQab(); app.scrollTo({ top: 0 }); return; }
    if (e.target.closest('[data-fold]')) { state.fold = !state.fold; renderSide(); return; }
    var rf = e.target.closest('[data-rf]'); if (rf) { state.rf = rf.getAttribute('data-rf'); try { localStorage.setItem('psx-rf', state.rf); } catch (e2) { } renderHome(); return; }
    var p = e.target.closest('[data-pick]'); if (p) { pickWs(+p.getAttribute('data-pick')); renderTabs(); renderHome(); return; }
    var a = e.target.closest('[data-area]'); if (a) { mega.l1 = +a.getAttribute('data-area'); openMega(); return; }
    if (e.target.closest('[data-openmega]')) { openMega(); return; }
    if (e.target.id === 'scrim') { closeMega(); closeWs(); closePal(); }
    if (!e.target.closest('#qab,.ib,.av')) closeQab();
    if (!e.target.closest('#pal,.search')) closePal();
  });
  app.addEventListener('change', function (e) { if (e.target.id === 'wsSel') { pickWs(+e.target.value); renderTabs(); renderHome(); } });
  $('brand').addEventListener('click', function (e) { if (SHELL) return; e.preventDefault(); app.scrollTo({ top: 0 }); });
  if ($('fab2')) $('fab2').addEventListener('click', function () { try { localStorage.removeItem('psx-shell'); } catch (e) { } location.reload(); });
  $('bRec').addEventListener('click', function () { openQab('rec', this); });
  $('bFav').addEventListener('click', function () { openQab('fav', this); });
  $('bBell').addEventListener('click', function () { openQab('bell', this); });
  $('bUser').addEventListener('click', function () { openQab('user', this); });
  /* arrow keys move through the links of whichever panel has the focus */
  app.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var cur = root.activeElement, box = cur && cur.closest && cur.closest('.pop');
    if (!box || cur.tagName === 'INPUT') return;
    var items = [].slice.call(box.querySelectorAll('a,button')), i = items.indexOf(cur);
    if (i < 0) return;
    e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
  });

  var q = $('q');
  q.addEventListener('focus', function () { loadData(); closeMega(); closeWs(); closeQab(); pal.hot = 0; renderPal(); });
  q.addEventListener('input', function () { pal.hot = 0; renderPal(); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = pal.items.length; if (!n) return; pal.hot = (pal.hot + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; renderPal(); var h = root.querySelector('.pr.hot'); if (h) h.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { var it = pal.items[pal.hot]; if (it) { if (it.url) go(it.url); else if (it.cmd) { closePal(); q.blur(); it.cmd.run(); } else launchTile(it.tile); } }
    else if (e.key === 'Escape') { q.blur(); closePal(); }
  });
  $('pal').addEventListener('mousemove', function (e) { var r = e.target.closest('.pr'); if (r && +r.getAttribute('data-i') !== pal.hot) { pal.hot = +r.getAttribute('data-i'); [].forEach.call(root.querySelectorAll('#pal .pr'), function (x) { x.classList.toggle('hot', x === r); }); } });
  document.addEventListener('keydown', function (e) {
    if (host.style.display === 'none') return; /* delivered homepage is showing */
    if ((e.ctrlKey || e.metaKey) && !e.altKey && String(e.key).toLowerCase() === 'k') { e.preventDefault(); if (OVERLAY) { closeMega(); app.classList.add('cmd'); } q.focus(); q.select(); }
    else if (e.key === 'Escape') { closeMega(); closeWs(); closePal(); closeQab(); }
  }, true);

  /* ---------- boot ---------- */
  buildIndex();
  renderTabs();
  renderHome();
  function withPath(list) { return list.filter(function (x) { return x.kind === 'link'; }).map(function (x) { var hit = BY_URL[x.url]; return { label: x.label, url: x.url, path: hit ? hit.path : null }; }); }
  /* Recents, favorites and the notification count arrive when the server gets to them (it answers one request per session
     at a time, after the delivered tiles). The page does not wait for them: it is usable at once and fills these in later.
     The homepage shows them, so it asks at once. Other pages ask only when the user opens one of those lists or the
     search box: most classic page views then make no extra request at all. */
  var dataListeners = [], dataP = null;
  function loadData() {
    if (dataP) return dataP;
    dataP = Promise.all([
      getComp('PTNUI_MRU_COMP').then(function (t) { state.recents = withPath(parseMenu(t)); }).catch(function () { state.recents = []; }),
      getComp('PTNUI_MYFAV_COMP').then(function (t) { state.favs = withPath(parseMenu(t)); }).catch(function () { state.favs = []; }),
      OVERLAY ? null : fetch(ORIGIN + '/psc/' + PSITE + '/' + PSM[2] + '/' + PSM[3] + '/s/WEBLIB_PTPN.PTPN_ISCRIPT.FieldFormula.IScript_Notification_Count?name=', { credentials: 'include' }).then(function (r) { return r.text(); }).then(function (t) { var n = parseInt(t, 10); state.notif = isNaN(n) ? null : n; paintBadge(); }).catch(function () { })
    ]).then(function () {
      renderHome(); dataListeners.forEach(function (f) { try { f(); } catch (e) { } });
      var p = $('qab'); if (p.classList.contains('on') && p._kind !== 'user' && p._btn) { var k = p._kind, b = p._btn; closeQab(); openQab(k, b); } /* a list opened while loading */
      if ($('pal').classList.contains('on')) renderPal();
      if (CFG.crawl && !LITE) crawl();
    });
    return dataP;
  }
  if (!LITE) loadData();

  /* ---------- fallback only: fill the whole menu in the background ---------- */
  /* Without the WEBLIB_PSX iScript the menu arrives as unopened folders, so search would only know the pages of folders
     already opened. This reads the remaining folders a few at a time (one request each), then keeps the result for the
     browser session so it is done once, not on every homepage load. */
  function resetStats() { (function walk(n) { n._stats = null; (n.children || []).forEach(function (c) { if (c.kind === 'folder') walk(c); }); })(NAV); }
  function crawl() {
    var queue = [], active = 0, done = 0, LIMIT = 6000, PARALLEL = 3;
    (function collect(n) { (n.children || []).forEach(function (c) { if (c.kind !== 'folder') return; if (c.truncated) queue.push(c); else collect(c); }); })(NAV);
    if (!queue.length) return;
    state.indexing = true;
    function refresh(last) {
      resetStats(); buildIndex();
      if ($('pal').classList.contains('on')) renderPal();
      if (last) {
        state.indexing = false; state.recents = state.recents && withPath(state.recents.map(function (r) { return { kind: 'link', label: r.label, url: r.url }; }));
        renderHome();
        try {
          var ser = function (n) { return n.kind === 'folder' ? { label: n.label, name: n.name, kind: 'folder', children: (n.children || []).map(ser) } : { label: n.label, name: n.name, kind: 'link', url: n.url }; };
          if (CFG.fbKey) sessionStorage.setItem(CFG.fbKey, JSON.stringify({ t: Date.now(), tree: ser(NAV) }));
        } catch (e) { }
      }
    }
    (function next() {
      if (!queue.length && !active) return refresh(true);
      while (active < PARALLEL && queue.length && done + active < LIMIT) {
        active++;
        ensureLoaded(queue.shift()).then(function (node) {
          active--; done++;
          if (!node.truncated) node.children.forEach(function (c) { if (c.kind === 'folder' && c.truncated) queue.push(c); });
          if (done % 40 === 0) refresh(false);
          next();
        });
      }
      if (!active) refresh(true); /* limit reached */
    })();
  }
  if (!LITE && window.MutationObserver) {
    var tileTimer, lp = document.querySelector('[id^="win0divPTNUI_LP_PAGE_row$"]');
    var watch = lp && (document.getElementById('PT_WRAPPER') || lp.parentNode);
    if (watch) new MutationObserver(function () {
      clearTimeout(tileTimer);
      tileTimer = setTimeout(function () { if (readTileContent() && !root.querySelector('.tile:hover')) renderHome(); }, 500);
    }).observe(watch, { childList: true, subtree: true, characterData: true });
  }
  try { if (!LITE && sessionStorage.getItem('psx-native') === '1') showNative(true); } catch (e) { }
  window.__PSX_READY__ = true;
  window.__PSX_API__ = { commands: COMMANDS, cards: CARDS, resolvers: RESOLVERS, hooks: HOOKS, ws: WS, pickWs: pickWs, pal: pal, renderTabs: renderTabs, renderSide: renderSide, launchTile: launchTile, go: go, renderHome: renderHome, overlay: overlay, lite: LITE, shell: SHELL && !FLUID, fluid: FLUID, host: host, homepage: HOMEPAGE, showNative: showNative, onData: function (f) { dataListeners.push(f); }, ensureLoaded: function (n) { return ensureLoaded(n).then(function () { buildIndex(); return n; }); }, openMega: openMega, closeMega: closeMega, openQab: openQab, loadData: loadData, phone: PHONE, logout: LOGOUT, signOut: signOut, closeWs: closeWs, closePal: closePal, closeQab: closeQab, state: state, mega: mega, root: root, NAV: NAV, L1: L1, L1LINKS: L1LINKS, esc: esc, ICON: ICON, ORIGIN: ORIGIN, fmt: fmt, stats: stats, search: search, mark: mark, pathText: pathText, index: function () { return INDEX; } };
})();
