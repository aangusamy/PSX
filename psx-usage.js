/* psx-usage.js : usage analytics. Loads after psx.js and psx-shell.js.
   Counts, per day: pages opened (by menu name), Ctrl+K searches (the text, when a result is opened), searches that
   found nothing (dead ends: a menu label or a smart search word is missing), and use of PSX features (banner
   buttons, Ctrl+K actions, records opened from Ctrl+K, homepage tiles, error explainer buttons).
   analytics: 'local'  (default) counts stay in this browser; Ctrl+K "Usage analytics" shows them. Nothing is sent.
   analytics: 'server' counts are also sent, in small batches, to IScript_PSXLog on your own PeopleSoft (table
                       PSX_USAGE, see WEBLIB_PSX.peoplecode.txt); the dashboard can then show everyone
                       (IScript_PSXStats, which only people with access to it may call).
   analyticsAnonymous: true  stores "-" instead of the user ID on the server.
   analytics: false    nothing is counted. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.pal || !A.commands) return setTimeout(boot, 80);
    if (window.__PSX_USAGE__) return; window.__PSX_USAGE__ = true;
    var CFG = window.__PSX_CFG__ || {};
    var MODE = CFG.analytics === false ? '' : CFG.analytics === 'server' ? 'server' : 'local';
    if (!MODE) return;
    var root = A.root, esc = A.esc, fmt = A.fmt;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\//.exec(location.pathname) || [0, 'ps', 'EMPLOYEE', 'HRMS'];
    var KEY = 'psx-usage:' + PSM[1], KEEP_DAYS = 35;
    var SURL = A.ORIGIN + '/psc/' + PSM[1] + '/' + PSM[2] + '/' + PSM[3] + '/s/' + (CFG.weblib || 'WEBLIB_PSX.ISCRIPT1.FieldFormula') + '.';
    var ICO = '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>';

    /* ---------- counting ---------- */
    function day(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function clean(s) { return String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120); }
    function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.days) return v; } catch (e) { } return { days: {}, queue: {} }; }
    function store(v) {
      var keys = Object.keys(v.days).sort(), cut = day(Date.now() - KEEP_DAYS * 864e5);
      keys.forEach(function (k) { if (k < cut) delete v.days[k]; });
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { }
    }
    function track(kind, name) {
      name = clean(name); if (!name) return;
      var v = load(), d = day(), k = kind + '\t' + name;
      v.days[d] = v.days[d] || {};
      if (!v.days[d][k] && Object.keys(v.days[d]).length > 400) return; /* a day's list stays small */
      v.days[d][k] = (v.days[d][k] || 0) + 1;
      if (MODE === 'server') { v.queue[d + '\t' + k] = (v.queue[d + '\t' + k] || 0) + 1; }
      store(v);
    }
    A.track = track;

    /* pages: one count per page opened (a page that stays open through searches and saves counts once a minute at most) */
    var lastPage = { c: '', t: 0 };
    function pageName(comp) {
      var idx = A.index(), up = comp.toUpperCase();
      for (var i = 0; i < idx.length; i++) if (decodeURIComponent(idx[i].url).toUpperCase().indexOf('/C/' + up) >= 0) return idx[i].label;
      return comp;
    }
    if (A.shell && A.onDoc) A.onDoc(function (d, kind) {
      if (kind !== 'page') return;
      var m = /\/c\/([^?#]+)/.exec(d.location ? d.location.pathname : ''); if (!m) return;
      var c = decodeURIComponent(m[1]);
      if (c === lastPage.c && Date.now() - lastPage.t < 60000) return;
      lastPage = { c: c, t: Date.now() }; track('page', pageName(c));
    });
    if (!A.lite) track('page', 'Homepage');

    /* Ctrl+K: what is opened from it, and searches that find nothing */
    var q = $('q'), deadT = null, deadSeen = {};
    function chosen(it) {
      var text = q.value.trim();
      if (!it) return;
      if (text) track('search', text.toLowerCase());
      if (it.cmd && it.cmd.head) track('feature', 'Ctrl+K ' + it.cmd.head);
      else if (it.cmd) track('feature', 'Ctrl+K ' + it.label);
    }
    if (q) {
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') chosen(A.pal.items[A.pal.hot]); }, true);
      q.addEventListener('input', function () {
        clearTimeout(deadT);
        deadT = setTimeout(function () {
          var text = q.value.trim().toLowerCase();
          if (text.length < 3 || A.pal.items.length || deadSeen[text]) return;
          deadSeen[text] = 1; track('search0', text);
        }, 1500);
      });
    }
    var palBox = $('pal');
    if (palBox) palBox.addEventListener('click', function (e) { var r = e.target.closest('[data-i]'); if (r) chosen(A.pal.items[+r.getAttribute('data-i')]); }, true);
    /* banner buttons, homepage tiles */
    app.addEventListener('click', function (e) {
      var b = e.target.closest('#pbn .pact button'); if (b) return track('feature', (b.textContent || '').trim());
      var t = e.target.closest('#home [data-tile]'); if (t) return track('feature', 'Homepage tile');
    }, true);
    /* error explainer buttons live in PeopleSoft's message box (outer page) */
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#psx-explain [data-x]'); if (b) track('feature', 'Error explainer: ' + (b.textContent || '').trim()); }, true);

    /* ---------- sending (analytics: 'server') ---------- */
    function send() {
      if (MODE !== 'server') return;
      var v = load(), keys = Object.keys(v.queue); if (!keys.length) return;
      var lines = keys.slice(0, 300).map(function (k) { return k + '\t' + v.queue[k]; }).join('\n');
      var body = new URLSearchParams(); body.set('data', lines); if (CFG.analyticsAnonymous) body.set('anon', '1');
      var ok = false;
      try { ok = navigator.sendBeacon ? navigator.sendBeacon(SURL + 'IScript_PSXLog', body) : false; } catch (e) { }
      if (!ok) { try { fetch(SURL + 'IScript_PSXLog', { method: 'POST', body: body, credentials: 'include', keepalive: true }); ok = true; } catch (e) { } }
      if (ok) { keys.slice(0, 300).forEach(function (k) { delete v.queue[k]; }); store(v); }
    }
    if (MODE === 'server') {
      setInterval(send, 60000);
      window.addEventListener('pagehide', send);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); });
    }

    /* ---------- dashboard ---------- */
    var st = document.createElement('style');
    st.textContent = [
      '.ua{top:64px;left:50%;transform:translateX(-50%);width:min(1040px,calc(100vw - 32px));max-height:calc(100vh - 84px);display:none;flex-direction:column;overflow:hidden;z-index:46}.ua.on{display:flex}',
      '.uah{display:flex;align-items:center;gap:12px;padding:16px 20px 12px;border-bottom:1px solid var(--line2);flex:none;flex-wrap:wrap}.uah h2{margin:0;font-size:18px;font-weight:740;display:flex;align-items:center;gap:9px}.uah h2 svg{width:20px;height:20px;color:var(--accent);fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}',
      '.uah .sp{margin-left:auto;display:flex;gap:6px;align-items:center}.uah .x{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:var(--muted)}.uah .x:hover{background:var(--hover)}',
      '.seg2{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}.seg2 button{height:30px;padding:0 11px;font-size:12.5px;font-weight:640;color:var(--ink2)}.seg2 button.on{background:var(--accent-soft);color:var(--accent-ink)}.seg2 button[disabled]{opacity:.45;cursor:default}',
      '.uab{overflow:auto;flex:1;padding:14px 20px 18px}',
      '.uak{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}.uak div{border:1px solid var(--line);border-radius:12px;padding:10px 12px}.uak b{display:block;font-size:24px;font-weight:780;letter-spacing:-.02em;color:var(--ink);line-height:1.15}.uak span{font-size:12px;font-weight:620;color:var(--ink2)}.uak i{display:block;font-style:normal;font-size:11.5px;color:var(--muted)}',
      '.uag{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media (max-width:820px){.uag{grid-template-columns:1fr}}',
      '.uac{border:1px solid var(--line);border-radius:12px;padding:12px 14px}.uac h3{margin:0 0 2px;font-size:13.5px;font-weight:720;color:var(--ink)}.uac p{margin:0 0 10px;font-size:12px;color:var(--muted)}.uac.wide{grid-column:1/-1}',
      '.uar{display:grid;grid-template-columns:minmax(0,1fr) 46px;gap:2px 10px;align-items:center;font-size:12.5px;padding:3px 0}.uar span{color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.uar b{text-align:right;font-weight:650;color:var(--ink);font-variant-numeric:tabular-nums}',
      '.uar i{grid-column:1/-1;display:block;height:6px;border-radius:0 4px 4px 0;background:var(--accent);min-width:2px}',
      '.uad{display:flex;align-items:flex-end;gap:2px;height:110px;border-bottom:1px solid var(--line);padding-top:6px}.uad div{flex:1;min-width:3px;display:flex;align-items:flex-end;height:100%;cursor:default}.uad div i{display:block;width:100%;background:var(--accent);border-radius:4px 4px 0 0;min-height:1px}.uad div:hover i{filter:brightness(.85)}',
      '.uax{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:4px}',
      '.uae{padding:30px 0;text-align:center;color:var(--muted);font-size:13.5px}.uan{font-size:12px;color:var(--muted);margin-top:12px;line-height:1.5}'
    ].join('\n');
    root.appendChild(st);
    var box = document.createElement('div'); box.className = 'pop ua'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Usage analytics');
    app.appendChild(box);
    var U = { src: 'local', days: 30, data: null, busy: false, err: '' };

    function localStats(days) {
      var v = load(), from = day(Date.now() - (days - 1) * 864e5), per = {}, tot = {}, top = { page: {}, search: {}, search0: {}, feature: {} };
      Object.keys(v.days).forEach(function (d) {
        if (d < from) return;
        Object.keys(v.days[d]).forEach(function (k) {
          var n = v.days[d][k], p = k.split('\t'), kind = p[0], name = p.slice(1).join(' ');
          per[d] = (per[d] || 0) + n; tot[kind] = (tot[kind] || 0) + n;
          if (top[kind]) top[kind][name] = (top[kind][name] || 0) + n;
        });
      });
      function list(o) { return Object.keys(o).map(function (k) { return { name: k, n: o[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 15); }
      return { ok: true, days: days, perDay: Object.keys(per).sort().map(function (d) { return { d: d, n: per[d] }; }), totals: tot, top: { page: list(top.page), search: list(top.search), search0: list(top.search0), feature: list(top.feature) } };
    }
    function bars(list, empty) {
      if (!list || !list.length) return '<div class="uae" style="padding:12px 0">' + esc(empty) + '</div>';
      var max = list[0].n || 1;
      return list.slice(0, 10).map(function (r) { return '<div class="uar" title="' + esc(r.name + ': ' + fmt(r.n)) + '"><span>' + esc(r.name) + '</span><b>' + fmt(r.n) + '</b><i style="width:' + Math.max(1, Math.round(r.n / max * 100)) + '%"></i></div>'; }).join('');
    }
    function columns(per, days) {
      var map = {}; (per || []).forEach(function (r) { map[r.d] = r.n; });
      var out = [], max = 1;
      for (var i = days - 1; i >= 0; i--) { var d = day(Date.now() - i * 864e5), n = map[d] || 0; out.push({ d: d, n: n }); if (n > max) max = n; }
      return '<div class="uad">' + out.map(function (r) { return '<div title="' + esc(r.d + ': ' + fmt(r.n) + (r.n === 1 ? ' event' : ' events')) + '"><i style="height:' + (r.n ? Math.max(2, Math.round(r.n / max * 100)) : 0) + '%"></i></div>'; }).join('') + '</div>' +
        '<div class="uax"><span>' + esc(out[0].d) + '</span><span>Peak ' + fmt(max) + ' per day</span><span>' + esc(out[out.length - 1].d) + '</span></div>';
    }
    function render() {
      var h = '<div class="uah"><h2>' + ICO + 'Usage analytics</h2><div class="sp">' +
        '<div class="seg2"><button data-ua="src:local"' + (U.src === 'local' ? ' class="on"' : '') + '>This browser</button><button data-ua="src:server"' + (U.src === 'server' ? ' class="on"' : '') + (MODE === 'server' ? '' : ' disabled title="Install the usage table and iScripts, then set analytics: \'server\'"') + '>Everyone</button></div>' +
        '<div class="seg2"><button data-ua="days:7"' + (U.days === 7 ? ' class="on"' : '') + '>7 days</button><button data-ua="days:30"' + (U.days === 30 ? ' class="on"' : '') + '>30 days</button></div>' +
        '<button class="x" data-ua="close" aria-label="Close">✕</button></div></div><div class="uab">';
      var s = U.data;
      if (U.busy) h += '<div class="uae">Reading usage…</div>';
      else if (U.err) h += '<div class="uae">' + esc(U.err) + '</div>';
      else if (s) {
        var t = s.totals || {}, total = (t.page || 0) + (t.search || 0) + (t.search0 || 0) + (t.feature || 0);
        if (!total) h += '<div class="uae">Nothing counted yet ' + (U.src === 'local' ? 'in this browser' : 'on the server') + ' for these days.</div>';
        else {
          h += '<div class="uak">' +
            (U.src === 'server' ? '<div><span>Users</span><b>' + fmt(s.users || 0) + '</b><i>who used PSX</i></div>' : '') +
            '<div><span>Pages opened</span><b>' + fmt(t.page || 0) + '</b><i>last ' + U.days + ' days</i></div>' +
            '<div><span>Ctrl+K searches opened</span><b>' + fmt(t.search || 0) + '</b><i>a result was opened</i></div>' +
            '<div><span>Searches with no result</span><b>' + fmt(t.search0 || 0) + '</b><i>dead ends</i></div>' +
            '<div><span>Feature uses</span><b>' + fmt(t.feature || 0) + '</b><i>buttons and actions</i></div></div>' +
            '<div class="uag"><div class="uac wide"><h3>Activity per day</h3><p>Pages, searches and feature uses together</p>' + columns(s.perDay, U.days) + '</div>' +
            '<div class="uac"><h3>Most used pages</h3><p>Opened, by menu name</p>' + bars(s.top.page, 'No pages counted yet.') + '</div>' +
            '<div class="uac"><h3>Searches that found nothing</h3><p>Add a menu label or a smart search word for these</p>' + bars(s.top.search0, 'None: every search found something.') + '</div>' +
            '<div class="uac"><h3>PSX features used</h3><p>Banner buttons, Ctrl+K actions, tiles, explainer buttons</p>' + bars(s.top.feature, 'No features used yet.') + '</div>' +
            '<div class="uac"><h3>What people search for</h3><p>Ctrl+K text when a result was opened</p>' + bars(s.top.search, 'No searches yet.') + '</div></div>';
        }
        h += '<div class="uan">' + (U.src === 'local' ? 'Counts kept in this browser only (last ' + KEEP_DAYS + ' days). ' + (MODE === 'server' ? 'They are also sent to your PeopleSoft.' : 'Nothing is sent anywhere.') : 'Counts from all users, read from IScript_PSXStats on your PeopleSoft.') + '</div>';
      }
      box.innerHTML = h + '</div>';
    }
    function loadData() {
      U.err = ''; U.data = null;
      if (U.src === 'local') { U.data = localStats(U.days); return render(); }
      send(); U.busy = true; render();
      fetch(SURL + 'IScript_PSXStats?days=' + U.days, { credentials: 'include' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) { if (!j || !j.ok) throw new Error('no data'); U.data = j; })
        .catch(function () { U.err = 'Could not read usage from the server. Is IScript_PSXStats installed, and do you have access to it?'; })
        .then(function () { U.busy = false; render(); });
    }
    function open() { A.closeMega(); A.closePal(); A.closeQab(); box.classList.add('on'); $('scrim').classList.add('on'); loadData(); }
    function close() { box.classList.remove('on'); A.overlay ? A.overlay() : $('scrim').classList.remove('on'); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ua]'); if (!b || b.disabled) return;
      var a = b.getAttribute('data-ua').split(':');
      if (a[0] === 'close') return close();
      if (a[0] === 'src') U.src = a[1]; else if (a[0] === 'days') U.days = +a[1];
      loadData();
    });
    $('scrim').addEventListener('click', function () { if (box.classList.contains('on')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); }, true);
    A.commands.push({ label: 'Usage analytics', sub: 'Most used pages, searches that found nothing, features used', keywords: 'usage analytics statistics stats report adoption dashboard metrics', icon: ICO, run: open });
    A.openUsage = open; A.usageSend = send;
  }
  boot();
})();
