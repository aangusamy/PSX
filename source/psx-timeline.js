/* psx-timeline.js : Record timeline on classic pages. Loads after psx-shell.js.
   On a page with effective-dated rows (Departments, Job Codes, Locations, Job Data...), a "Timeline" button in the banner
   shows every row of the record, newest first, with only the fields that changed from the row before.
   How: in normal Update/Display mode PeopleSoft does not even load the history rows, so PSX opens the same page for the
   same keys in the background, in Include History mode (Action=L) and in its own window state (ps_newwin), presses
   View All there and reads the rows. The user's page is not touched, unsaved changes stay as they are, nothing is
   saved. The keys are the display-only fields at the top of the page (for example Set ID and Department), which
   belong to the same record as the Effective Date field. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    if (!A.bannerActions || !A.frameDoc) return setTimeout(boot, 80);
    if (window.__PSX_TIMELINE__) return; window.__PSX_TIMELINE__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.timeline === false) return;
    var root = A.root, esc = A.esc;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var ICO = '<svg viewBox="0 0 24 24"><path d="M12 3v18"/><circle cx="12" cy="6.5" r="2.2"/><circle cx="12" cy="13" r="2.2"/><circle cx="12" cy="19.5" r="1.6"/><path d="M14.5 6.5H20M14.5 13H18M4 6.5h5.5M6 13h3.5"/></svg>';
    var KNOWN_KEYS = ['EMPLID', 'EMPL_RCD', 'SETID', 'DEPTID', 'JOBCODE', 'LOCATION', 'POSITION_NBR', 'COMPANY', 'BUSINESS_UNIT', 'PAYGROUP', 'SAL_ADMIN_PLAN', 'GRADE', 'ACCT_CD', 'ERNCD', 'PLAN_TYPE', 'BENEFIT_PLAN', 'UNION_CD', 'ESTABID', 'ROLENAME', 'OPRID', 'CLASSID', 'MESSAGE_SET_NBR', 'PRCSINSTANCE'];

    var st = document.createElement('style');
    st.textContent = [
      '.tl{top:64px;left:50%;transform:translateX(-50%);width:min(780px,calc(100vw - 32px));max-height:calc(100vh - 84px);display:none;flex-direction:column;overflow:hidden;z-index:46}.tl.on{display:flex}',
      '.tlh{display:flex;align-items:center;gap:10px;padding:16px 20px 12px;border-bottom:1px solid var(--line2)}.tlh h2{margin:0;font-size:18px;font-weight:740;display:flex;gap:9px;align-items:center}.tlh h2 svg{width:20px;height:20px;color:var(--accent);fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}',
      '.tlh small{color:var(--muted);font-size:12.5px}.tlh .x{margin-left:auto;width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:var(--muted)}.tlh .x:hover{background:var(--hover)}',
      '.tlb{padding:16px 20px 8px;overflow:auto;flex:1}',
      '.tli{position:relative;padding:0 0 18px 26px}.tli:before{content:"";position:absolute;left:6px;top:8px;bottom:-4px;width:2px;background:var(--line)}.tli:last-child:before{display:none}',
      '.tli:after{content:"";position:absolute;left:0;top:3px;width:14px;height:14px;border-radius:50%;background:var(--surface);border:2px solid var(--line)}',
      '.tli.cur:after{border-color:var(--accent);background:var(--accent)}.tli.fut:after{border-color:var(--accent);border-style:dashed}',
      '.tld{display:flex;align-items:center;gap:8px;margin-bottom:5px}.tld b{font-size:14.5px;font-weight:720;color:var(--ink)}',
      '.tag{font-size:11px;font-weight:700;letter-spacing:.02em;padding:2px 8px;border-radius:20px;background:var(--hover);color:var(--ink2)}.tli.cur .tag{background:var(--accent-soft);color:var(--accent-ink)}.tli.fut .tag{background:#FFF4DB;color:#8A5A00}.tag.off{background:#FDE8E8;color:#A3261B}',
      '.tlc{margin:0;padding:0;list-style:none;font-size:13px;color:var(--ink2)}.tlc li{padding:3px 0;line-height:1.45}.tlc i{font-style:normal;color:var(--muted);display:inline-block;min-width:150px}',
      '.tlc s{color:var(--muted);text-decoration:line-through;text-decoration-color:rgba(0,0,0,.25)}.tlc em{font-style:normal;color:var(--muted);margin:0 6px}.tlc b{color:var(--ink);font-weight:650}',
      '.tln{font-size:12.5px;color:var(--muted)}',
      '.tlf{padding:10px 20px;border-top:1px solid var(--line2);font-size:12px;color:var(--muted)}',
      '.tlw{padding:30px 0;text-align:center;color:var(--muted);font-size:13.5px}'
    ].join('\n');
    root.appendChild(st);
    var box = document.createElement('div'); box.className = 'pop tl'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Record timeline');
    app.appendChild(box);

    /* ---------- the open record ---------- */
    function clean(s) { return String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
    function effOf(d) {
      var all = d ? d.querySelectorAll('input[id*="EFFDT$0"],span[id*="EFFDT$0"]') : [];
      for (var i = 0; i < all.length; i++) { var m = /^(.+_)EFFDT\$0$/.exec(all[i].id); if (m) return { el: all[i], prefix: m[1] }; }
      return null;
    }
    function keysOf(d, prefix) {
      var out = [], seen = {};
      [].forEach.call(d.querySelectorAll('span[id]'), function (e) {
        var id = e.id; if (!/^[A-Z0-9_]+$/.test(id) || e.closest('[id*="$scrolli$"]')) return;
        var v = clean(e.textContent); if (!v) return;
        var f = id.indexOf(prefix) === 0 ? id.slice(prefix.length) : '';
        if (!f) for (var k = 0; k < KNOWN_KEYS.length; k++) if (id.slice(-KNOWN_KEYS[k].length - 1) === '_' + KNOWN_KEYS[k]) { f = KNOWN_KEYS[k]; break; }
        if (f && !seen[f]) { seen[f] = 1; out.push({ f: f, v: v, id: id }); }
      });
      return out;
    }
    /* for other PSX parts: the open record's keys with their labels, and a link that opens it again */
    var NICE = { SETID: 'Set ID', DEPTID: 'Department', EMPLID: 'Empl ID', EMPL_RCD: 'Empl Record', OPRID: 'User ID', ROLENAME: 'Role', CLASSID: 'Permission List', JOBCODE: 'Job Code', LOCATION: 'Location', POSITION_NBR: 'Position', COMPANY: 'Company', BUSINESS_UNIT: 'Business Unit', MESSAGE_SET_NBR: 'Message Set', PRCSINSTANCE: 'Process Instance' };
    A.recordInfo = function () {
      var d = A.frameDoc(); if (!d || !d.body) return null;
      var eff = effOf(d), keys = keysOf(d, eff ? eff.prefix : '#none#');
      var pm = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\/c\/([^?#]+)/.exec(d.location.pathname); if (!pm) return null;
      var pi = d.getElementById('pt_pageinfo_win0'), page = pi ? pi.getAttribute('page') || pi.getAttribute('Page') : '';
      var srch = !!(d.getElementById('PTS_CFG_CL_WRK_PTS_SRCH_BTN') || d.getElementById('#ICSearch'));
      keys.forEach(function (k) { var l = d.querySelector('label[for="' + k.id + '"]') || d.getElementById(k.id + '_LBL') || d.getElementById('win0div' + k.id + 'lbl'); k.label = clean(l ? l.textContent : '').replace(/[:*]+$/, '') || NICE[k.f] || k.f; });
      return { keys: srch ? [] : keys, search: srch, comp: decodeURIComponent(pm[4]), page: page, dated: !!eff,
        link: location.origin + '/psp/' + pm[1] + '/' + pm[2] + '/' + pm[3] + '/c/' + pm[4] + (keys.length && !srch ? '?' + (page ? 'Page=' + encodeURIComponent(page) + '&' : '') + keys.map(function (k) { return k.f + '=' + encodeURIComponent(k.v); }).join('&') : '') };
    };
    function current() {
      var d = A.frameDoc(); if (!d || !d.body) return null;
      var eff = effOf(d); if (!eff) return null;
      var keys = keysOf(d, eff.prefix); if (!keys.length) return null;
      var pm = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\/c\/([^?#]+)/.exec(d.location.pathname); if (!pm) return null;
      var pi = d.getElementById('pt_pageinfo_win0'), page = pi ? pi.getAttribute('page') || pi.getAttribute('Page') : '';
      return { d: d, eff: eff, keys: keys, url: location.origin + '/psc/' + pm[1] + '_newwin/' + pm[2] + '/' + pm[3] + '/c/' + pm[4], page: page };
    }

    /* ---------- read the history in the background ---------- */
    function parse(t) { return new DOMParser().parseFromString(t, 'text/html'); }
    function get(u) { return fetch(u, { credentials: 'include' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(parse); }
    function post(d, base, action) {
      var f = d.querySelector('form[name=win0]') || d.forms[0]; if (!f) return Promise.resolve(d);
      var body = new URLSearchParams();
      [].forEach.call(f.elements, function (e) { if (!e.name || e.disabled) return; if ((e.type === 'checkbox' || e.type === 'radio') && !e.checked) return; body.append(e.name, e.value); });
      body.set('ICAction', action); body.set('ICAJAX', '0');
      return fetch(new URL(f.getAttribute('action') || base, base).href, { method: 'POST', credentials: 'include', body: body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }).then(function (r) { return r.text(); }).then(parse);
    }
    function load(cur) {
      var q = (cur.page ? 'Page=' + encodeURIComponent(cur.page) + '&' : '') + cur.keys.map(function (k) { return k.f + '=' + encodeURIComponent(k.v); }).join('&');
      function tryMode(mode) {
        return get(cur.url + '?' + q + '&Action=' + mode).then(function (d) {
          var eff = effOf(d);
          if (!eff) { if (mode === 'L') return tryMode('U'); throw new Error('PeopleSoft did not open this record in the background (it may need keys this page does not show).'); }
          var sc = eff.el.closest('[id$="$scrolli$0"]'), scr = sc ? sc.id.replace(/\$scrolli\$0$/, '') : '';
          var va = scr && d.getElementById(scr + '$hviewall$0');
          return (va ? post(d, cur.url, va.id) : Promise.resolve(d)).then(function (d2) { return { d: d2, prefix: eff.prefix, scr: scr, mode: mode }; });
        });
      }
      return tryMode('L');
    }
    function val(e) {
      if (e.tagName === 'SELECT') { var o = e.querySelector('option[selected]') || e.options[e.selectedIndex]; return clean(o ? o.textContent : ''); }
      if (e.tagName === 'INPUT') { if (e.type === 'checkbox' || e.type === 'radio') return e.checked || e.hasAttribute('checked') ? 'Yes' : 'No'; return clean(e.value || e.getAttribute('value')); }
      if (e.tagName === 'TEXTAREA') return clean(e.value || e.textContent);
      return clean(e.textContent);
    }
    function rowsOf(r) {
      var d = r.d, re = new RegExp('^' + r.prefix.replace(/[$]/g, '\\$') + 'EFFDT\\$(\\d+)$'), out = [];
      var effs = [].filter.call(d.querySelectorAll('input[id],span[id]'), function (e) { return re.test(e.id); });
      effs.forEach(function (e) {
        var i = re.exec(e.id)[1], box = d.getElementById('ACE_' + r.scr + '$' + i) || d, fields = [], last = null;
        [].forEach.call(box.querySelectorAll('input[id],select[id],textarea[id],span[id]'), function (x) {
          var id = x.id; if (id.slice(-(i.length + 1)) !== '$' + i || /_LBL\$|\$prompt|\$delete|\$new|spellcheck|\$img|^#/.test(id) || x.type === 'hidden' || x.type === 'button') return;
          if (x.tagName === 'SPAN' && x.querySelector('input,select,textarea')) return;
          var sc = x.closest('[id$="$scrolli$0"]'); if (sc && r.scr && sc.id !== r.scr + '$scrolli$0') return; /* rows of a scroll below this one */
          var l = d.querySelector('label[for="' + id + '"]'), lab = clean(l ? l.textContent : '').replace(/[:*]+$/, '').replace(/^\*/, '');
          var v = val(x);
          if (lab) { last = { id: id.replace(/\$\d+$/, ''), label: lab, v: v }; fields.push(last); }
          else if (last && v && v !== last.v) last.v += ' (' + v + ')'; /* description shown next to a code */
        });
        out.push({ date: val(e), fields: fields });
      });
      return out;
    }
    function toDate(s) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s || ''); return m ? new Date(+m[3], +m[1] - 1, +m[2]) : null; }

    /* ---------- show ---------- */
    var S = { cur: null, busy: false, err: '', rows: null, mode: '' };
    function head(cur) { return cur && cur.keys.map(function (k) { return k.v; }).join(' · '); }
    function render() {
      var title = (A.root.querySelector('#pbn h1') || {}).textContent || 'Record';
      var h = '<div class="tlh"><h2>' + ICO + 'Timeline</h2><small>' + esc(title + (S.cur ? ' · ' + head(S.cur) : '')) + '</small><button class="x" data-tl="close" aria-label="Close">✕</button></div><div class="tlb">';
      if (S.busy) h += '<div class="tlw">Reading the history of this record…</div>';
      else if (S.err) h += '<div class="tlw">' + esc(S.err) + '</div>';
      else if (S.rows) {
        var today = new Date(), curIdx = -1;
        S.rows.forEach(function (r, i) { var dt = toDate(r.date); if (curIdx < 0 && dt && dt <= today) curIdx = i; });
        S.rows.forEach(function (r, i) {
          var older = S.rows[i + 1], dt = toDate(r.date), kind = i === curIdx ? 'cur' : dt && dt > today ? 'fut' : '', ch = [];
          var status = r.fields.filter(function (f) { return /status/i.test(f.label); })[0];
          if (older) {
            var map = {}; older.fields.forEach(function (f) { map[f.id] = f; });
            r.fields.forEach(function (f) { if (/EFFDT$|EFFSEQ$/.test(f.id)) return; var o = map[f.id]; if (o && o.v !== f.v) ch.push('<li><i>' + esc(f.label) + '</i><s>' + esc(o.v || '(blank)') + '</s><em>→</em><b>' + esc(f.v || '(blank)') + '</b></li>'); });
          } else r.fields.filter(function (f) { return f.v && !/EFFDT$|EFFSEQ$/.test(f.id); }).slice(0, 6).forEach(function (f) { ch.push('<li><i>' + esc(f.label) + '</i><b>' + esc(f.v) + '</b></li>'); });
          h += '<div class="tli ' + kind + '"><div class="tld"><b>' + esc(r.date) + '</b>' + (kind === 'cur' ? '<span class="tag">Current</span>' : kind === 'fut' ? '<span class="tag">Future</span>' : '') + (!older ? '<span class="tag">First row</span>' : '') +
            (status && /inactive/i.test(status.v) ? '<span class="tag off">Inactive</span>' : '') + '</div>' +
            (ch.length ? '<ul class="tlc">' + ch.join('') + '</ul>' : '<div class="tln">No change in the fields on this page (fields on other pages may have changed).</div>') + '</div>';
        });
        if (S.mode === 'U') h += '<div class="tln">Only current and future rows: you may not have Include History access to this page.</div>';
      }
      h += '</div><div class="tlf">' + (S.rows ? S.rows.length + (S.rows.length === 1 ? ' row' : ' rows') + ' · ' : '') + 'Fields on this page only · read in the background, your page is not changed</div>';
      box.innerHTML = h;
    }
    function open() {
      A.closeMega(); A.closePal(); A.closeQab();
      var cur = current();
      S = { cur: cur, busy: !!cur, err: cur ? '' : 'This page has no effective-dated rows, or PSX could not read its keys.', rows: null, mode: '' };
      box.classList.add('on'); $('scrim').classList.add('on'); render();
      if (!cur) return;
      load(cur).then(function (r) { if (S.cur !== cur) return; S.busy = false; S.mode = r.mode; S.rows = rowsOf(r); if (!S.rows.length) S.err = 'No rows found.'; render(); })
        .catch(function (e) { if (S.cur !== cur) return; S.busy = false; S.err = e.message || 'Could not read the history.'; render(); });
    }
    function close() { box.classList.remove('on'); S.cur = null; A.overlay ? A.overlay() : $('scrim').classList.remove('on'); }
    box.addEventListener('click', function (e) { if (e.target.closest('[data-tl=close]')) close(); });
    $('scrim').addEventListener('click', function () { if (box.classList.contains('on')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); }, true);

    A.bannerActions.push({ label: 'Timeline', title: 'All dated rows of this record, with what changed', icon: ICO, when: function () { var d = A.frameDoc(), e = d && effOf(d); return !!(e && keysOf(d, e.prefix).length); }, run: open });
    A.commands.push({ label: 'Record timeline', sub: 'Dated history of the open record, with what changed', keywords: 'timeline history effective dated effdt changes audit rows', icon: ICO, run: open });
    if (A.refreshBanner) A.refreshBanner();
    A.openTimeline = open;
  }
  boot();
})();
