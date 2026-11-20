/* psx-panel.js : right-hand panel on classic pages. Loads after psx-shell.js, psx-smart.js and psx-timeline.js.
   A "Panel" button in the banner opens a column on the right (the page moves over to make room; on narrow screens it
   lies over the page). It shows, for the record that is open:
   - This record: its keys, Copy link (opens exactly this record again, for an email or a ticket), Timeline;
   - Related records: every person, department, location, job code, position, user, role or permission list on the
     page, with the name PeopleSoft shows next to it; a click opens that record (through smart search);
   - My notes: a note for this record, kept in this browser only;
   - Recent records and other pages in the same menu folder.
   Everything is read from the page and the menu already loaded: no PeopleCode, nothing is sent or saved.
   Open or closed is remembered per browser. Switch off with rightPanel: false in PSX_CONFIG_JS. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    if (!A.bannerActions || !A.frameDoc || !A.onDoc) return setTimeout(boot, 80);
    if (window.__PSX_PANEL__) return; window.__PSX_PANEL__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.rightPanel === false) return;
    var root = A.root, esc = A.esc;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\//.exec(location.pathname) || [0, 'ps'];
    var KEY = 'psx-rp', NOTE = 'psx-note:' + PSM[1] + ':';
    var ICO = '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M14.5 4.5v15M17 8.5h1M17 11.5h1"/></svg>';
    var ICO_LINK = '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
    /* field name at the end of an id -> smart search word and a heading */
    var REL = [
      { re: /(^|_)(EMPLID|MANAGER_ID|SUPERVISOR_ID|SUPV_EMPLID|EMPLID_SUPV|MGR_EMPLID|REPORTS_TO_EMPLID)$/, w: 'job', kind: 'Person' },
      { re: /(^|_)DEPTID$/, w: 'dept', kind: 'Department' },
      { re: /(^|_)LOCATION$/, w: 'location', kind: 'Location' },
      { re: /(^|_)JOBCODE$/, w: 'jobcode', kind: 'Job code' },
      { re: /(^|_)(POSITION_NBR|MANAGER_POSN|REPORTS_TO)$/, w: 'position', kind: 'Position' },
      { re: /(^|_)OPRID$/, w: 'user', kind: 'User' },
      { re: /(^|_)ROLENAME$/, w: 'role', kind: 'Role' },
      { re: /(^|_)(CLASSID|OPRCLASS|ROWSECCLASS|PRCSPRFLCLS)$/, w: 'perm', kind: 'Permission list' }
    ];

    var st = document.createElement('style');
    st.textContent = [
      '.rp{position:fixed;right:16px;top:172px;bottom:16px;width:320px;z-index:6;background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);display:none;flex-direction:column;overflow:hidden}.rp.on{display:flex}',
      '.rph{display:flex;align-items:center;gap:8px;padding:12px 14px 10px;border-bottom:1px solid var(--line2)}.rph b{font-size:14px;font-weight:720}.rph svg{width:17px;height:17px;color:var(--accent);fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}',
      '.rph .x{margin-left:auto;width:28px;height:28px;border-radius:7px;display:grid;place-items:center;color:var(--muted)}.rph .x:hover{background:var(--hover)}',
      '.rpb{overflow:auto;flex:1;padding:4px 0 10px}',
      '.rps{padding:10px 14px 4px}.rps h4{margin:0 0 7px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
      '.rpk{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:13px}.rpk i{font-style:normal;color:var(--muted)}.rpk b{font-weight:650;color:var(--ink);word-break:break-word}',
      '.rpa{display:flex;gap:6px;margin-top:9px;flex-wrap:wrap}.rpa button{height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--line);font-size:12.5px;font-weight:620;color:var(--ink2);display:inline-flex;align-items:center;gap:5px}.rpa button:hover{border-color:var(--accent);color:var(--accent-ink)}.rpa svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}',
      '.rpr{display:flex;flex-direction:column;gap:2px}.rpr button,.rpr a{display:block;text-align:left;width:100%;padding:6px 8px;border-radius:8px;font-size:13px;color:var(--ink2);text-decoration:none}.rpr button:hover,.rpr a:hover{background:var(--hover)}.rpr button[disabled]{cursor:default;background:none}',
      '.rpr b{font-weight:650;color:var(--ink)}.rpr span{display:block;font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.rpn{width:100%;min-height:74px;border:1px solid var(--line);border-radius:9px;padding:7px 9px;font-size:13px;line-height:1.45;font-family:inherit;color:var(--ink);background:var(--surface);resize:vertical;outline:none}.rpn:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}',
      '.rpe{font-size:12.5px;color:var(--muted);padding:2px 0 4px}',
      '@media (max-width:1199px){.rp{box-shadow:0 20px 50px -12px rgba(8,22,66,.4)}}'
    ].join('\n');
    root.appendChild(st);
    /* the page frame makes room on wide screens */
    var room = document.createElement('style');
    room.textContent = '@media (min-width:1200px){html.psx-rp #ptifrmtgtframe{width:calc(100vw - 284px - 336px)!important}}';
    (document.head || document.documentElement).appendChild(room);
    var box = document.createElement('aside'); box.className = 'rp hit'; box.setAttribute('aria-label', 'Record panel');
    app.appendChild(box);

    function clean(s) { return String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
    function val(e) { return e.tagName === 'SELECT' ? clean((e.options[e.selectedIndex] || {}).text) : clean(e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' ? e.value : e.textContent); }

    /* ---------- read the page ---------- */
    function related(d, own) {
      var out = [], seen = {}, last = null;
      [].forEach.call(d.querySelectorAll('input[id],span[id],select[id]'), function (e) {
        var id = e.id; if (id.charAt(0) === '#' || /_LBL|\$prompt|\$img|spellcheck/.test(id) || e.type === 'hidden' || e.type === 'button' || e.type === 'checkbox') return;
        if (e.tagName === 'SPAN' && e.querySelector('input,select,span[id]')) return;
        var base = id.replace(/(\$\d+)+$/, '').replace(/\$\d+\$/, ''), rel = null;
        for (var i = 0; i < REL.length; i++) if (REL[i].re.test(base)) { rel = REL[i]; break; }
        var v = val(e);
        if (rel) {
          if (!v || own[v]) { last = null; return; }
          var l = d.querySelector('label[for="' + id + '"]');
          last = { w: rel.w, kind: rel.kind, v: v, label: clean(l ? l.textContent : '').replace(/[:*]+$/, '').replace(/^\*/, '') || rel.kind, name: '' };
          if (!seen[rel.w + '|' + v]) { seen[rel.w + '|' + v] = last; out.push(last); } else last = seen[rel.w + '|' + v];
          return;
        }
        if (last && !last.name && e.tagName === 'SPAN' && v && v.length > 1 && !d.querySelector('label[for="' + id + '"]')) last.name = v; /* the name shown next to an ID */
        else if (e.tagName !== 'SPAN') last = null;
      });
      return out.slice(0, 14);
    }
    function folderPages(info) {
      if (!info) return [];
      var idx = A.index(), me = null, comp = info.comp.toUpperCase();
      for (var i = 0; i < idx.length; i++) if (decodeURIComponent(idx[i].url).toUpperCase().indexOf('/C/' + comp) >= 0) { me = idx[i]; break; }
      if (!me || !me.path || !me.path.length) return [];
      var p = me.path.join('>');
      return idx.filter(function (x) { return x !== me && x.path && x.path.join('>') === p && x.url.indexOf('/c/') >= 0; }).slice(0, 8);
    }

    /* ---------- draw ---------- */
    var S = { info: null, rel: [], noteKey: '' };
    function render() {
      var d = A.frameDoc(), info = A.recordInfo ? A.recordInfo() : null;
      if (!d || !d.body) return;
      var own = {}; (info && info.keys || []).forEach(function (k) { own[k.v] = 1; });
      S.info = info; S.rel = info && !info.search ? related(d, own) : [];
      S.noteKey = info && info.keys.length ? NOTE + info.comp + ':' + info.keys.map(function (k) { return k.v; }).join('|') : '';
      var title = (root.querySelector('#pbn h1') || {}).textContent || 'This page';
      var h = '<div class="rph">' + ICO + '<b>' + esc(title) + '</b><button class="x" data-rp="close" aria-label="Close panel">✕</button></div><div class="rpb">';
      if (info && info.keys.length) {
        h += '<div class="rps"><h4>This record</h4><div class="rpk">' + info.keys.map(function (k) { return '<i>' + esc(k.label) + '</i><b>' + esc(k.v) + '</b>'; }).join('') + '</div><div class="rpa">' +
          '<button data-rp="link" title="Copy a link that opens exactly this record">' + ICO_LINK + 'Copy link</button>' +
          (info.dated && A.openTimeline ? '<button data-rp="timeline">Timeline</button>' : '') + (A.pinRecord ? '<button data-rp="pin" title="Add this record to your own workspace on the homepage">Pin</button>' : '') + '</div></div>';
      } else if (info && info.search) h += '<div class="rps"><h4>Search page</h4><div class="rpe">Open a record to see its details here. Tip: Ctrl+K and “dept 10000” opens one directly.</div></div>';
      if (S.rel.length) h += '<div class="rps"><h4>Related records</h4><div class="rpr">' + S.rel.map(function (r, i) {
        var can = A.canOpenRecord ? A.canOpenRecord(r.w) : false;
        return '<button data-rel="' + i + '"' + (can ? ' title="Open this ' + esc(r.kind.toLowerCase()) + '"' : ' disabled') + '><b>' + esc(r.v) + (r.name ? ' · ' + esc(r.name) : '') + '</b><span>' + esc(r.label) + (can ? '' : ' (no page in your menu)') + '</span></button>';
      }).join('') + '</div></div>';
      if (S.noteKey) { var n = ''; try { n = localStorage.getItem(S.noteKey) || ''; } catch (e) { } h += '<div class="rps"><h4>My notes</h4><textarea class="rpn" id="rpn" placeholder="A note for this record (only in this browser)">' + esc(n) + '</textarea></div>'; }
      var rec = A.recentRecords ? A.recentRecords().slice(0, 5) : [];
      if (rec.length) h += '<div class="rps"><h4>Recent records</h4><div class="rpr">' + rec.map(function (r, i) { return '<button data-rec="' + i + '"><b>' + esc(r.label) + '</b></button>'; }).join('') + '</div></div>';
      var fp = folderPages(info);
      if (fp.length) h += '<div class="rps"><h4>Same folder</h4><div class="rpr">' + fp.map(function (p) { return '<a href="' + esc(A.ORIGIN + p.url) + '"><b>' + esc(p.label) + '</b></a>'; }).join('') + '</div></div>';
      h += '</div>';
      var keepScroll = box.querySelector('.rpb'), top = keepScroll ? keepScroll.scrollTop : 0, focus = root.activeElement && root.activeElement.id === 'rpn';
      if (focus) return; /* never redraw under the user's typing */
      box.innerHTML = h;
      var b = box.querySelector('.rpb'); if (b) b.scrollTop = top;
    }
    var rt = null;
    function later() { if (!box.classList.contains('on')) return; clearTimeout(rt); rt = setTimeout(render, 250); }
    function show(on) {
      box.classList.toggle('on', on); document.documentElement.classList.toggle('psx-rp', on);
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { }
      if (on) render();
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-rp],[data-rel],[data-rec]'); if (!t) return;
      var a = t.getAttribute('data-rp');
      if (a === 'close') return show(false);
      if (a === 'timeline') return A.openTimeline();
      if (a === 'pin') return A.pinRecord();
      if (a === 'link' && S.info) { copy(S.info.link, t); return; }
      if (t.hasAttribute('data-rel')) { var r = S.rel[+t.getAttribute('data-rel')]; if (r && A.openRecord) A.openRecord(r.w, r.v); return; }
      if (t.hasAttribute('data-rec')) { var x = A.recentRecords()[+t.getAttribute('data-rec')]; if (x) A.reopenRecord(x); }
    });
    box.addEventListener('input', function (e) {
      if (e.target.id !== 'rpn' || !S.noteKey) return;
      try { if (e.target.value.trim()) localStorage.setItem(S.noteKey, e.target.value); else localStorage.removeItem(S.noteKey); } catch (x) { }
    });
    function copy(s, btn) {
      function done() { var o = btn.innerHTML; btn.textContent = 'Copied'; setTimeout(function () { btn.innerHTML = o; }, 1500); }
      try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(done, fb); } catch (e) { }
      fb();
      function fb() { var t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { } t.remove(); }
    }

    /* the page arrives in pieces (and slowly on a busy server); PeopleSoft also changes it in place (tabs, grids):
       draw again once it has fully loaded and after each change, while the panel is open */
    A.onDoc(function (d, kind) {
      if (kind !== 'page') return;
      later();
      var n = 0; (function done() { if (!d.defaultView) return; if (d.readyState !== 'complete' && ++n < 150) return setTimeout(done, 200); later(); })();
      if (d._psxRp || !window.MutationObserver) return; d._psxRp = true;
      var mt = null;
      new MutationObserver(function () { clearTimeout(mt); mt = setTimeout(later, 600); }).observe(d.documentElement, { childList: true, subtree: true });
    });
    A.bannerActions.push({ label: 'Panel', title: 'Record panel: keys, related records, notes', icon: ICO, run: function () { show(!box.classList.contains('on')); } });
    A.commands.push({ label: 'Record panel', sub: 'Keys, related records and notes for the open record', keywords: 'panel side right related notes record link copy', icon: ICO, run: function () { show(true); } });
    if (A.refreshBanner) A.refreshBanner();
    var was = ''; try { was = localStorage.getItem(KEY) || ''; } catch (e) { }
    if (was === 'on' || (!was && CFG.rightPanelOpen)) show(true);
    A.openPanel = function () { show(true); };
  }
  boot();
})();
