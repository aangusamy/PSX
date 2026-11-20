/* psx-procmon.js : Process dashboard. Loads after psx.js (uses window.__PSX_API__).
   Reads the delivered Process Monitor page (PROCESSMONITOR.PROCESSMONITOR.GBL) in the background, so it shows exactly what
   the user may see there, with the filter the user last saved in Process Monitor. No PeopleCode, nothing is written:
   restarting or cancelling a process stays in the delivered Process Monitor (one click away from every row).
   Opened from the homepage card "Processes" or from Ctrl+K ("process", "batch", "job", "run status"). */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.commands) return setTimeout(boot, 80);
    if (window.__PSX_PROCMON__) return; window.__PSX_PROCMON__ = true;
    var root = A.root, esc = A.esc, ICON = A.ICON, fmt = A.fmt;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\//.exec(location.pathname) || [0, 'ps', 'EMPLOYEE', 'HRMS'];
    var COMP = 'c/PROCESSMONITOR.PROCESSMONITOR.GBL';
    var DATA_URL = A.ORIGIN + '/psc/' + PSM[1] + '_newwin/' + PSM[2] + '/' + PSM[3] + '/' + COMP; /* own window state: does not disturb an open Process Monitor */
    var OPEN_URL = A.ORIGIN + '/psp/' + PSM[1] + '/' + PSM[2] + '/' + PSM[3] + '/' + COMP;
    var ICO = '<svg viewBox="0 0 24 24"><path d="M4 6.5h10M4 12h16M4 17.5h7"/><circle cx="18" cy="6.5" r="2"/><circle cx="15" cy="17.5" r="2"/></svg>';

    var st = document.createElement('style');
    st.textContent = [
      '.pm{top:64px;left:50%;transform:translateX(-50%);width:min(1100px,calc(100vw - 32px));max-height:calc(100vh - 84px);display:none;flex-direction:column;overflow:hidden;z-index:46}.pm.on{display:flex}',
      '.pmh{display:flex;align-items:center;gap:12px;padding:16px 20px 12px;border-bottom:1px solid var(--line2)}',
      '.pmh h2{margin:0;font-size:18px;font-weight:740;letter-spacing:-.01em;display:flex;align-items:center;gap:9px}.pmh h2 svg{width:20px;height:20px;color:var(--accent)}',
      '.pmh small{color:var(--muted);font-size:12.5px}.pmh .sp{margin-left:auto;display:flex;gap:8px;align-items:center}',
      '.pmb{height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--line);font-weight:620;font-size:12.5px;color:var(--ink2);display:inline-flex;align-items:center;gap:6px;background:var(--surface)}.pmb:hover{border-color:var(--accent);color:var(--accent-ink)}.pmb.on{background:var(--accent-soft);border-color:var(--accent);color:var(--accent-ink)}.pmb svg{width:15px;height:15px}',
      '.pmx{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:var(--muted)}.pmx:hover{background:var(--hover);color:var(--ink)}',
      '.pmk{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;padding:14px 20px}',
      '.pmc{border:1px solid var(--line);border-radius:12px;padding:10px 12px;text-align:left;background:var(--surface)}.pmc:hover{border-color:var(--accent)}.pmc.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}',
      '.pmc b{display:block;font-size:22px;font-weight:780;letter-spacing:-.02em;line-height:1.15}.pmc span{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:620;color:var(--ink2)}',
      '.pmc i{width:8px;height:8px;border-radius:50%;flex:none;background:var(--muted)}',
      '.s-ok{--s:#1F8A5B}.s-run{--s:#1D6FE0}.s-wait{--s:#8A6D1F}.s-bad{--s:#C0291C}.s-oth{--s:#677180}.pmc i,.pmt .chip i{background:var(--s)}',
      '.pmw{flex:1;overflow:auto;padding:0 20px 14px}',
      '.pmt{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}',
      '.pmt th{position:sticky;top:0;background:var(--surface2,#FAFBFC);text-align:left;font-size:11.5px;font-weight:680;letter-spacing:.02em;color:var(--muted);padding:8px 10px;border-bottom:1px solid var(--line)}',
      '.pmt td{padding:8px 10px;border-bottom:1px solid var(--line2);color:var(--ink2);white-space:nowrap}.pmt tr:hover td{background:var(--hover)}',
      '.pmt td b{color:var(--ink);font-weight:650}.pmt td em{font-style:normal;color:var(--muted);font-size:12px}',
      '.chip{display:inline-flex;align-items:center;gap:6px;padding:2px 9px 2px 7px;border-radius:999px;font-size:12px;font-weight:650;color:var(--s);background:color-mix(in srgb,var(--s) 11%,var(--surface))}.chip i{width:7px;height:7px;border-radius:50%}',
      '.pmt a{color:var(--accent-ink);font-weight:620}.pmt a:hover{text-decoration:underline}',
      '.pmf{display:flex;align-items:center;gap:10px;padding:9px 20px;border-top:1px solid var(--line2);font-size:12px;color:var(--muted)}.pmf a{color:var(--accent-ink);font-weight:620;margin-left:auto}',
      '.pme{padding:40px 20px;text-align:center;color:var(--muted)}',
      '.pmcard .pmrow{display:flex;gap:8px;flex-wrap:wrap}.pmcard .chip{font-size:12px}',
      '@media (max-width:900px){.pmk{grid-template-columns:repeat(3,minmax(0,1fr))}}'
    ].join('\n');
    root.appendChild(st);

    var box = document.createElement('div'); box.className = 'pop pm'; box.id = 'pm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Processes');
    app.appendChild(box);

    /* ---------- data ---------- */
    function kind(s) {
      s = String(s || '').toLowerCase();
      if (/^success|^posted|^done/.test(s)) return 'ok';
      if (/process|initiat|running|generat|posting/.test(s)) return 'run';
      if (/queue|pending|hold|block|scheduled/.test(s)) return 'wait';
      if (/error|no success|cancel|not success|fail|restart|warning/.test(s)) return 'bad';
      return 'oth';
    }
    var LABEL = { all: 'All', run: 'Running', wait: 'Queued', ok: 'Success', bad: 'Needs attention', oth: 'Other' };
    function parseDate(s) {
      var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})\s*([AP]M)?/i.exec(s || '');
      if (!m) return null;
      var h = +m[4]; if (m[7]) { h = h % 12; if (/p/i.test(m[7])) h += 12; }
      return new Date(+m[3], +m[1] - 1, +m[2], h, +m[5], +m[6]);
    }
    function ago(d) {
      if (!d) return '';
      var s = Math.round((Date.now() - d.getTime()) / 1000);
      if (s < 0) return 'scheduled';
      if (s < 90) return 'just now';
      if (s < 5400) return Math.round(s / 60) + ' min ago';
      if (s < 129600) return Math.round(s / 3600) + ' h ago';
      return Math.round(s / 86400) + ' days ago';
    }
    function txt(doc, id) { var e = doc.getElementById(id); return e ? (e.value != null && e.tagName !== 'SPAN' && e.tagName !== 'DIV' ? e.value : e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
    function selText(doc, id) { var e = doc.getElementById(id); return e && e.options && e.selectedIndex >= 0 ? (e.options[e.selectedIndex].text || '').trim() : ''; }
    function load() {
      return fetch(DATA_URL, { credentials: 'include' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) {
        var doc = new DOMParser().parseFromString(t, 'text/html'), rows = [], i;
        if (!doc.getElementById('PMN_FILTER_WRK_WS_OPRID') && !doc.getElementById('PMN_PRCSLIST_PRCSINSTANCE$0')) throw new Error('Process Monitor did not open (no access, or the session ended)');
        for (i = 0; i < 500 && doc.getElementById('PMN_PRCSLIST_PRCSINSTANCE$' + i); i++) {
          var status = txt(doc, 'PMN_PRCSLIST_RUNSTATUSDESCR$' + i), run = txt(doc, 'PMN_PRCSLIST_RUNDTTM$' + i);
          rows.push({
            inst: txt(doc, 'PMN_PRCSLIST_PRCSINSTANCE$' + i), seq: txt(doc, 'PMN_PRCSLIST_PRCSJOBSEQ$' + i), rc: txt(doc, 'PMN_PRCSLIST_RUNCNTLID$' + i),
            type: txt(doc, 'PRCSTYPE$' + i), name: txt(doc, 'JOBDETAIL_BTN$span$' + i) || txt(doc, 'PMN_PRCSLIST_PRCSNAME$' + i), user: txt(doc, 'PMN_PRCSLIST_OPRID$' + i),
            runText: run, run: parseDate(run), status: status, kind: kind(status), dist: txt(doc, 'PMN_PRCSLIST_DISTSTATUS$' + i)
          });
        }
        /* date filter: type Last / Range / All, then a number and a unit (Days, Hours, ...) */
        var ftype = selText(doc, 'PMN_FILTER_WRK_PT_FILTERTYPE'), val = txt(doc, 'PMN_FILTER_WRK_PT_FILTERVALUE'), unit = selText(doc, 'PMN_FILTER_WRK_PT_FILTERUNIT');
        var when = /^all/i.test(ftype) ? 'All dates' : /^last/i.test(ftype) && val ? 'Last ' + val + ' ' + (unit || '').toLowerCase() : ftype ? ftype : '';
        var f = [];
        if (txt(doc, 'PMN_FILTER_WRK_WS_OPRID')) f.push('User ' + txt(doc, 'PMN_FILTER_WRK_WS_OPRID'));
        if (txt(doc, 'PMN_FILTER_WRK_PRCSNAME')) f.push('Name ' + txt(doc, 'PMN_FILTER_WRK_PRCSNAME'));
        if (selText(doc, 'PMN_FILTER_WRK_PRCSTYPE')) f.push(selText(doc, 'PMN_FILTER_WRK_PRCSTYPE'));
        if (selText(doc, 'PMN_FILTER_WRK_RUNSTATUS')) f.push('Status ' + selText(doc, 'PMN_FILTER_WRK_RUNSTATUS'));
        if (when) f.push(when);
        var counter = ((doc.querySelector('.PSGRIDCOUNTER') || {}).textContent || '').trim();
        return { rows: rows, filter: f.join(' · '), counter: counter, at: new Date() };
      });
    }

    /* ---------- dashboard ---------- */
    var S = { open: false, data: null, err: '', loading: false, pick: 'all', auto: true, timer: null };
    function counts(rows) { var c = { all: rows.length, run: 0, wait: 0, ok: 0, bad: 0, oth: 0 }; rows.forEach(function (r) { c[r.kind]++; }); return c; }
    function chip(r) { return '<span class="chip s-' + r.kind + '"><i></i>' + esc(r.status || '?') + '</span>'; }
    function render() {
      var d = S.data, h = '<div class="pmh"><h2>' + ICO + 'Processes</h2><small>' + (d ? esc(d.filter || 'Your Process Monitor filter') : '') + '</small><div class="sp">' +
        '<button class="pmb' + (S.auto ? ' on' : '') + '" data-pm="auto" title="Refresh every 20 seconds while open">' + ICON.clock + 'Auto refresh</button>' +
        '<button class="pmb" data-pm="refresh">' + ICON.swap + (S.loading ? 'Refreshing…' : 'Refresh') + '</button>' +
        '<button class="pmx" data-pm="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>';
      if (S.err && !d) h += '<div class="pme">' + esc(S.err) + '<br><br><a href="' + esc(OPEN_URL) + '" style="color:var(--accent-ink);font-weight:620">Open Process Monitor</a></div>';
      else if (!d) h += '<div class="pme">Reading Process Monitor…</div>';
      else {
        var c = counts(d.rows);
        h += '<div class="pmk">' + ['all', 'run', 'wait', 'ok', 'bad', 'oth'].map(function (k) {
          return '<button class="pmc s-' + (k === 'all' ? 'oth' : k) + (S.pick === k ? ' on' : '') + '" data-pmpick="' + k + '"><span>' + (k === 'all' ? '' : '<i></i>') + LABEL[k] + '</span><b>' + fmt(c[k]) + '</b></button>';
        }).join('') + '</div>';
        var rows = d.rows.filter(function (r) { return S.pick === 'all' || r.kind === S.pick; });
        h += '<div class="pmw">' + (rows.length ? '<table class="pmt"><thead><tr><th>Instance</th><th>Process</th><th>Type</th><th>Run control</th><th>User</th><th>Run date/time</th><th>Status</th><th>Distribution</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
          return '<tr><td><b>' + esc(r.inst) + '</b>' + (r.seq ? ' <em>' + esc(r.seq) + '</em>' : '') + '</td><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.type) + '</td><td>' + esc(r.rc) + '</td><td>' + esc(r.user) +
            '</td><td title="' + esc(r.runText) + '">' + esc(r.runText.replace(/\s+[A-Z]{2,4}$/, '')) + ' <em>' + esc(ago(r.run)) + '</em></td><td>' + chip(r) + '</td><td>' + esc(r.dist) + '</td><td><a href="' + esc(OPEN_URL) + '" title="Details, log, restart or cancel in the delivered Process Monitor">Details</a></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="pme">No processes in this view.</div>') + '</div>';
        h += '<div class="pmf"><span>' + esc(d.counter ? 'Process Monitor shows ' + d.counter : fmt(d.rows.length) + ' processes') + ' · updated ' + d.at.toLocaleTimeString() + (S.err ? ' · last refresh failed: ' + esc(S.err) : '') + '</span><a href="' + esc(OPEN_URL) + '">Change the filter in Process Monitor</a></div>';
      }
      box.innerHTML = h;
    }
    /* the counts are kept for the browser tab, so the homepage shows them at once next time */
    var CKEY = 'psx-pm:' + PSM[1], FRESH = 5 * 60000;
    function kept() { try { return JSON.parse(sessionStorage.getItem(CKEY) || 'null'); } catch (e) { return null; } }
    function keep(d) { try { sessionStorage.setItem(CKEY, JSON.stringify({ t: Date.now(), c: counts(d.rows) })); } catch (e) { } }
    function refresh() {
      if (S.loading) return; S.loading = true; if (S.open) render();
      load().then(function (d) { S.data = d; S.err = ''; keep(d); }).catch(function (e) { S.err = String(e && e.message || e); }).then(function () {
        S.loading = false; if (S.open) render(); A.renderHome && !A.lite && A.renderHome();
      });
    }
    function schedule() { clearInterval(S.timer); S.timer = S.auto && S.open ? setInterval(function () { if (!document.hidden) refresh(); }, 20000) : null; }
    function open() {
      A.closeMega(); A.closePal(); A.closeQab(); A.closeWs();
      S.open = true; box.classList.add('on'); $('scrim').classList.add('on'); render(); refresh(); schedule();
    }
    function close() { S.open = false; box.classList.remove('on'); clearInterval(S.timer); A.overlay ? A.overlay() : $('scrim').classList.remove('on'); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pm]'), p = e.target.closest('[data-pmpick]');
      if (p) { S.pick = p.getAttribute('data-pmpick'); render(); return; }
      if (!b) return;
      var a = b.getAttribute('data-pm');
      if (a === 'close') close(); else if (a === 'refresh') refresh(); else if (a === 'auto') { S.auto = !S.auto; render(); schedule(); }
    });
    $('scrim').addEventListener('click', function () { if (S.open) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.open) close(); }, true);
    app.addEventListener('click', function (e) { if (e.target.closest('[data-procs]')) open(); });

    /* ---------- Ctrl+K action and homepage card ---------- */
    A.commands.push({ label: 'Process dashboard', sub: 'Running, queued and failed processes', keywords: 'process processes monitor batch job jobs run status scheduler failed error queued', icon: ICO, run: open });
    /* only people who have Process Monitor in their menu get the card */
    function hasMonitor() { var idx = A.index(); for (var i = 0; i < idx.length; i++) if (/PROCESSMONITOR\.PROCESSMONITOR\.GBL/i.test(idx[i].url)) return true; return false; }
    function ago2(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m + ' min ago'; }
    var card = function () {
      if (!hasMonitor()) return '';
      var d = S.data, k = kept(), c = d ? counts(d.rows) : k && k.c, at = d ? (k && k.t) || Date.now() : k && k.t;
      if (!c && S.loading) return '<div class="card pmcard"><h3>' + ICO + 'Processes<button data-procs="1">Open</button></h3><p class="nt">Reading Process Monitor…</p></div>';
      return '<div class="card pmcard"><h3>' + ICO + 'Processes<button data-procs="1">Open</button></h3>' + (c ?
        '<div class="pmrow">' + ['run', 'wait', 'bad', 'ok'].filter(function (k) { return c[k]; }).map(function (k) { return '<span class="chip s-' + k + '"><i></i>' + fmt(c[k]) + ' ' + LABEL[k].toLowerCase() + '</span>'; }).join('') + (c.all ? '' : '<span class="nt">No processes in your Process Monitor view.</span>') + '</div>' + (at ? '<p class="nt">Updated ' + ago2(at) + '</p>' : '')
        : '<p class="nt">Status of your batch processes, from Process Monitor. <button data-procs="1" style="color:var(--accent-ink);font-weight:650">Show</button></p>') + '</div>';
    };
    card.top = true; /* first in the homepage's right column, where it is seen without scrolling */
    A.cards.push(card);
    /* homepage: read the counts by itself once the page has settled (after the tiles and the recent items, so it never
       queues in front of them), at most every 5 minutes per browser tab. processCounts: false = only when opened. */
    if (!A.lite && (window.__PSX_CFG__ || {}).processCounts !== false && hasMonitor()) {
      var started = false;
      var go = function () { if (started) return; started = true; setTimeout(function () { var k = kept(); if (!k || Date.now() - k.t > FRESH) refresh(); }, 2500); };
      if (A.onData) A.onData(go);
      setTimeout(go, 8000); /* in case the recent items never arrive */
    }
    if (!A.lite && A.renderHome) A.renderHome();
    A.openProcs = open;
    window.__PSX_PROCMON_READY__ = true;
  }
  boot();
})();
