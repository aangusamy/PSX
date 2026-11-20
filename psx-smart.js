/* psx-smart.js : Smart search in Ctrl+K. Loads after psx.js (uses __PSX_API__.resolvers) and psx-shell.js.
   "job KU0005", "dept 10000", "role ACM Administrator", "user PS" open that record directly; "job smith" or
   "dept human" search by name or description. Any other "<page> <id>" works too ("departments 10000").
   How: the page is found in the user's own menu (so security stays PeopleSoft's), its address gets the search key
   (PeopleSoft fills the search page from the address, and opens the record when all keys are given). When the
   search page still shows, PSX presses Search once and opens the result if there is exactly one. Several results:
   the list stays for the user to pick. Nothing is written. Records opened this way are kept under "Recent records". */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.resolvers) return setTimeout(boot, 80);
    if (window.__PSX_SMART__) return; window.__PSX_SMART__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.smartSearch === false) return;
    var esc = A.esc;
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\//.exec(location.pathname) || [0, 'ps', 'EMPLOYEE', 'HRMS'];
    var GO = 'psx-go', REC = 'psx-recrec:' + PSM[1], TTL = 60000;
    var ICO = '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/></svg>';
    var ICO_REC = '<svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';

    /* what a short word opens. comp: the component in the address (found in the user's menu); label: fallback by name;
       keys: the search key(s) the value goes to; alt: field used instead when the value has no digit (a name);
       up: the key is upper case in PeopleSoft; second: an optional second key, typed after the main one (after) or before
       it (before) and recognised by its form (re): "job KU0005 1" = employee record 1, "dept SHARE 10000" = SetID SHARE */
    var SETID = { k: 'SETID', before: 1, re: /^[A-Z0-9]{1,5}$/i };
    var TARGETS = [
      { words: ['job', 'job data', 'jd'], name: 'Job Data', comp: /\.JOB_DATA\.GBL/i, label: /^Job Data$/i, keys: ['EMPLID'], up: 1, alt: ['NAME_DISPLAY_SRCH', 'NAME', 'LAST_NAME_SRCH'], hint: 'Empl ID or name', second: { k: 'EMPL_RCD', after: 1, re: /^\d{1,3}$/ } },
      { words: ['person', 'personal data', 'modify person'], name: 'Modify a Person', comp: /\.PERSONAL_DATA\.GBL/i, label: /^Modify a Person$/i, keys: ['EMPLID'], up: 1, alt: ['NAME_DISPLAY_SRCH', 'NAME', 'LAST_NAME_SRCH'], hint: 'Empl ID or name' },
      { words: ['dept', 'department', 'departments'], name: 'Departments', comp: /\.DEPARTMENT_TBL\.GBL/i, label: /^Departments?$/i, keys: ['DEPTID'], up: 1, alt: ['DESCR'], hint: 'department ID or description', second: SETID },
      { words: ['jobcode', 'job code', 'job codes'], name: 'Job Codes', comp: /\.JOB_CODE_TBL\.GBL/i, label: /^Job Codes?( Table)?$/i, keys: ['JOBCODE'], up: 1, alt: ['DESCR'], hint: 'job code or description', second: SETID },
      { words: ['location', 'loc'], name: 'Locations', comp: /\.LOCATION_TABLE\.GBL/i, label: /^Locations?( Table)?$/i, keys: ['LOCATION'], up: 1, alt: ['DESCR'], hint: 'location code or description', second: SETID },
      { words: ['position', 'posn'], name: 'Position Data', comp: /\.POSITION_DATA\.GBL/i, label: /^Position (Data|Information)$/i, keys: ['POSITION_NBR'], up: 1, alt: ['DESCR'], hint: 'position number or description' },
      { words: ['role', 'roles'], name: 'Roles', comp: /\.ROLEMAINT\.GBL/i, label: /^Roles$/i, keys: ['ROLENAME'], hint: 'role name' },
      { words: ['user', 'users', 'user profile', 'oprid'], name: 'User Profiles', comp: /MAINTAIN_SECURITY\.USERMAINT\.GBL/i, label: null, keys: ['OPRID'], up: 1, hint: 'user ID' },
      { words: ['perm', 'permission list', 'permission lists', 'plist'], name: 'Permission Lists', comp: /\.ACCESS_CNTRL_LISTX?\.GBL/i, label: /^Permission Lists$/i, keys: ['CLASSID'], up: 1, hint: 'permission list' },
      { words: ['msg', 'message', 'message set'], name: 'Message Catalog', comp: /\.MESSAGE_CATALOG1\.GBL/i, label: /^Message Catalog$/i, keys: ['MESSAGE_SET_NBR'], num: 1, hint: 'message set number' }
    ];
    var WORDS = [];
    TARGETS.forEach(function (t) { t.words.forEach(function (w) { WORDS.push({ w: w, t: t }); }); });
    WORDS.sort(function (a, b) { return b.w.length - a.w.length; });

    function pageOf(t) {
      var idx = A.index(), i, it;
      for (i = 0; i < idx.length; i++) { it = idx[i]; if (t.comp.test(it.url)) return it; }
      if (t.label) for (i = 0; i < idx.length; i++) { it = idx[i]; if (t.label.test(it.label) && it.url.indexOf('/c/') >= 0) return it; }
      return null;
    }
    function compOf(url) { var m = /\/c\/([^?#]+)/.exec(url || ''); return m ? decodeURIComponent(m[1]).toUpperCase() : ''; }
    function load(k, store) { try { return JSON.parse(store.getItem(k) || 'null'); } catch (e) { return null; } }
    function save(k, v, store) { try { if (v == null) store.removeItem(k); else store.setItem(k, JSON.stringify(v)); } catch (e) { } }

    /* ---------- open ---------- */
    /* "SHARE 10000" or "KU0005 1": the main key and the second key, when the target has one and the text fits it */
    function split2(t, rest) {
      var s = t && t.second, p = rest.split(' ');
      if (!s || p.length !== 2 || !/\d/.test(rest)) return null;
      if (s.after && s.re.test(p[1])) return { main: p[0], extra: { k: s.k, v: p[1], after: 1 } };
      if (s.before && s.re.test(p[0])) return { main: p[1], extra: { k: s.k, v: p[0].toUpperCase() } };
      return null;
    }
    function open(page, name, value, keys, alt, up, num, extra) {
      var v = String(value).trim(), byName = alt && !/\d/.test(v), f = [], params = [], shown;
      if (num) { var m = /\d+/.exec(v); v = m ? m[0] : v; }
      if (byName) f.push({ k: alt, v: v });
      else if (keys) {
        if (up) v = v.toUpperCase();
        f.push({ k: [keys[0]], v: v }); params.push(keys[0] + '=' + encodeURIComponent(v));
        if (extra) { f.push({ k: [extra.k], v: extra.v }); params.push(extra.k + '=' + encodeURIComponent(extra.v)); shown = extra.after ? v + ' ' + extra.v : extra.v + ' ' + v; }
      }
      else f.push({ first: 1, v: v });
      if (shown) v = shown;
      var url = page.url + (params.length ? (page.url.indexOf('?') >= 0 ? '&' : '?') + params.join('&') : '');
      save(GO, { c: compOf(page.url), f: f, t: Date.now(), n: name || page.label, v: v, u: url }, sessionStorage);
      location.href = A.ORIGIN + url;
    }

    /* ---------- Ctrl+K rows ---------- */
    A.resolvers.push(function (q) {
      if (!q) return (load(REC, localStorage) || []).slice(0, 4).map(function (r) {
        return { head: 'Recent records', label: r.n + ' · ' + r.v, sub: 'Opened ' + ago(r.t), icon: ICO_REC, run: function () { save(GO, { c: compOf(r.u), f: r.f, t: Date.now(), n: r.n, v: r.v, u: r.u }, sessionStorage); location.href = A.ORIGIN + r.u; } };
      });
      var ql = q.toLowerCase().replace(/\s+/g, ' ');
      for (var i = 0; i < WORDS.length; i++) {
        var w = WORDS[i].w, t = WORDS[i].t;
        if (ql !== w && ql.indexOf(w + ' ') !== 0) continue;
        var page = pageOf(t); if (!page) return [];
        var rest = q.replace(/\s+/g, ' ').slice(w.length).trim();
        if (!rest) return [{ head: 'Go to record', label: t.name, sub: 'After “' + w + '” type the ' + t.hint + ', for example: ' + w + ' ' + (t.keys[0] === 'EMPLID' ? 'KU0005' : t.num ? '15' : '10000') + (t.second ? (t.second.after ? ', or ' + w + ' KU0005 1 for employee record 1' : ', or ' + w + ' SHARE 10000 for another SetID') : ''), icon: ICO, run: function () { location.href = A.ORIGIN + page.url; } }];
        var byName = t.alt && !/\d/.test(rest), two = byName ? null : split2(t, rest);
        if (two) return [{ head: 'Go to record', label: t.name + ' · ' + rest, sub: 'Opens the record (' + (two.extra.after ? t.keys[0] + ', ' + two.extra.k : two.extra.k + ', ' + t.keys[0]) + ')', icon: ICO, run: function () { open(page, t.name, two.main, t.keys, null, t.up, t.num, two.extra); } }];
        return [{ head: 'Go to record', label: t.name + ' · ' + rest, sub: byName ? 'Searches ' + t.name + ' by ' + (t.alt[0] === 'DESCR' ? 'description' : 'name') : 'Opens the record (' + t.keys[0] + ')', icon: ICO, run: function () { open(page, t.name, rest, t.keys, t.alt, t.up, t.num); } }];
      }
      /* any page name followed by an ID: "departments 10000", "job code KU001" */
      var toks = q.trim().split(/\s+/), last = toks[toks.length - 1];
      if (toks.length < 2 || !/\d/.test(last)) return [];
      var hits = A.search(toks.slice(0, -1).join(' '), A.index(), 20).filter(function (x) { return x.url.indexOf('/c/') >= 0; });
      if (!hits.length) return [];
      var h = hits[0];
      return [{ head: 'Go to record', label: h.label + ' · ' + last, sub: 'Searches ' + h.label + ' for ' + last, icon: ICO, run: function () { open(h, h.label, last); } }];
    });
    function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }

    /* for other PSX parts (right-hand panel): open a record by short word, list recent records */
    A.openRecord = function (word, value) {
      for (var i = 0; i < WORDS.length; i++) if (WORDS[i].w === word) { var t = WORDS[i].t, page = pageOf(t); if (!page) return false; open(page, t.name, value, t.keys, t.alt, t.up, t.num); return true; }
      return false;
    };
    A.canOpenRecord = function (word) { for (var i = 0; i < WORDS.length; i++) if (WORDS[i].w === word) return !!pageOf(WORDS[i].t); return false; };
    A.recentRecords = function () { return (load(REC, localStorage) || []).map(function (r) { return { label: r.n + ' · ' + r.v, url: r.u, t: r.t, f: r.f, n: r.n, v: r.v }; }); };
    A.reopenRecord = function (r) { save(GO, { c: compOf(r.url), f: r.f, t: Date.now(), n: r.n, v: r.v, u: r.url }, sessionStorage); location.href = A.ORIGIN + r.url; };

    /* ---------- on the page that opens: search once, open a single result ---------- */
    var p0 = load(GO, sessionStorage);
    if (p0 && Date.now() - p0.t > TTL) { save(GO, null, sessionStorage); p0 = null; }
    if (!p0) return;
    if (!A.shell) { if (!A.homepage) save(GO, null, sessionStorage); return; } /* page shown without the PSX shell: PeopleSoft's own search page */
    (function hook(n) { if (A.onDoc) A.onDoc(function (d, kind) { if (kind === 'page') handle(d); }); else if (n < 60) setTimeout(function () { hook(n + 1); }, 80); })(0);

    function field(d, names) {
      var ins = d.querySelectorAll('input[type=text],input:not([type])'), i, j;
      for (j = 0; j < names.length; j++) for (i = 0; i < ins.length; i++) { var id = ins[i].id || ''; if (id.indexOf('$') < 0 && id.charAt(0) !== '#' && (id === names[j] || id.slice(-names[j].length - 1) === '_' + names[j])) return ins[i]; }
      return null;
    }
    function firstEmpty(d) {
      return [].filter.call(d.querySelectorAll('input[type=text]'), function (e) { return e.offsetParent && !e.value && !e.disabled && !e.readOnly && e.id && e.id.indexOf('$') < 0 && e.id.charAt(0) !== '#' && e.id.indexOf('PTS_CUST') !== 0; })[0] || null;
    }
    function remember(p) {
      var list = (load(REC, localStorage) || []).filter(function (r) { return r.u !== p.u; });
      list.unshift({ n: p.n, v: p.v, u: p.u, f: p.f, t: Date.now() }); save(REC, list.slice(0, 8), localStorage);
    }
    function srchBtn(d) { return d.getElementById('PTS_CFG_CL_WRK_PTS_SRCH_BTN') || d.getElementById('#ICSearch'); }
    /* a component page (not its search page): PeopleSoft's toolbar is there and the Search button is not */
    function isRecord(d) { return !srchBtn(d) && !!(d.getElementById('#ICSave') || d.getElementById('#ICList') || d.getElementById('#ICCorrection') || d.getElementById('#ICUpdate') || d.getElementById('#ICCancel')); }
    function handle(d) { /* the shell hands pages over while they are still arriving: wait until PeopleSoft has drawn it */
      var k = 0;
      (function wait() { if (!d.defaultView) return; if (d.readyState === 'loading' && ++k < 100) return setTimeout(wait, 100); handle2(d); })();
    }
    function handle2(d) {
      var p = load(GO, sessionStorage);
      if (!p) return;
      if (Date.now() - p.t > TTL) return save(GO, null, sessionStorage);
      var here = ''; try { here = decodeURIComponent(d.location.pathname).toUpperCase(); } catch (e) { }
      if (p.c && here.indexOf(p.c) < 0) return;
      if (isRecord(d)) { save(GO, null, sessionStorage); remember(p); return; } /* the record is open */
      var btn = srchBtn(d);
      if (!btn || p.s) { save(GO, null, sessionStorage); return; } /* not a search page, or searched already: PeopleSoft shows the list or its message */
      var ok = true;
      p.f.forEach(function (x) { var el = x.first ? firstEmpty(d) : field(d, x.k); if (!el) ok = false; else if (el.value !== x.v) el.value = x.v; });
      if (!ok) { save(GO, null, sessionStorage); return; }
      p.s = 1; save(GO, p, sessionStorage);
      var w = d.defaultView, t0 = Date.now();
      setTimeout(function () { btn.click(); watch(); }, 50);
      function watch() {
        setTimeout(function () {
          var p = load(GO, sessionStorage);
          if (!d.defaultView || !p) return; /* a new page arrived: handle() takes over */
          var busy = false; try { busy = !!(w.isLoaderInProcess && w.isLoaderInProcess()); } catch (e) { }
          if (!busy && isRecord(d)) { save(GO, null, sessionStorage); remember(p); return; } /* the record replaced the search page in place */
          var rows = d.querySelectorAll('tr[id^="trPTS_CFG_CL_STD_RSL$0_row"]'), std = d.querySelectorAll('a[id^="SEARCH_RESULT"]');
          var n = rows.length || std.length, alert = document.getElementById('alertmsg');
          if (!busy && Date.now() - t0 > 600) {
            if (n === 1 && !p.o) { p.o = 1; save(GO, p, sessionStorage); (rows[0] || std[0]).click(); }
            else if (n > 1 || (alert && alert.offsetParent)) { save(GO, null, sessionStorage); return; }
            else if (!n && Date.now() - t0 > 2500) { save(GO, null, sessionStorage); return; } /* "No matching values were found" */
          }
          if (Date.now() - t0 < 20000) watch(); else save(GO, null, sessionStorage);
        }, 250);
      }
    }
  }
  boot();
})();
