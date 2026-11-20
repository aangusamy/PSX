/* psx-workspaces.js : personal workspaces. Loads after psx.js (uses __PSX_API__.hooks and .ws).
   Next to the delivered workspaces (read from the Fluid landing page), a user can make their own: "+ New workspace" in
   the sidebar, then "Add pages" (search the menu, or pick from recently visited and favorites). In Edit mode tiles are
   dragged into order or removed; the workspace can be renamed or deleted. On any classic page, Ctrl+K "Pin this page"
   or "Pin this record" (also in the right-hand panel) adds the page, or the exact record, to a personal workspace.
   Kept in this browser (localStorage), per site; the workspace picked last opens next time. Nothing is written to
   PeopleSoft. Switch off with myWorkspaces: false in PSX_CONFIG_JS. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.hooks || !A.ws) return setTimeout(boot, 80);
    if (window.__PSX_MYWS__) return; window.__PSX_MYWS__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.myWorkspaces === false) return;
    var root = A.root, esc = A.esc, ICON = A.ICON;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\//.exec(location.pathname) || [0, 'ps'];
    var KEY = 'psx-myws:' + PSM[1];
    var ICO_PIN = '<svg viewBox="0 0 24 24"><path d="M9 3.5h6l-1 6 3.5 3.5h-11L10 9.5zM12 13v7.5"/></svg>';
    var HOME = !A.lite;

    function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(v)) return v; } catch (e) { } return []; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(MINE)); } catch (e) { } }
    var MINE = load();
    function byId(id) { for (var i = 0; i < MINE.length; i++) if (MINE[i].id === id) return MINE[i]; return null; }
    function idxOf(id) { for (var i = 0; i < A.ws.length; i++) if (A.ws[i].mine && A.ws[i].id === id) return i; return -1; }
    /* personal workspaces are extra entries in the homepage's workspace list, after the delivered ones */
    function sync() {
      for (var i = A.ws.length - 1; i >= 0; i--) if (A.ws[i].mine) A.ws.splice(i, 1);
      MINE.forEach(function (m) { A.ws.push({ label: m.label, mine: true, id: m.id, tiles: m.tiles.map(function (t) { return { label: t.label, url: t.url, sub: t.sub || '', img: '' }; }) }); });
      if (A.state.ws >= A.ws.length) A.state.ws = 0;
    }
    function redraw() { sync(); if (!HOME) return; A.renderTabs(); A.renderHome(); }

    var st = document.createElement('style');
    st.textContent = [
      '.mwb{display:flex;gap:8px;flex-wrap:wrap}.mwb button{height:32px;padding:0 12px;border-radius:9px;border:1px solid var(--line);background:var(--surface);font-weight:640;font-size:13px;color:var(--ink2)}.mwb button:hover{border-color:var(--accent);color:var(--accent-ink)}.mwb button.pri{background:var(--accent);border-color:var(--accent);color:#fff}.mwb button.dan:hover{border-color:#C0291C;color:#C0291C}',
      '.tiles.editing .tile{cursor:grab;position:relative;border-style:dashed}.tiles.editing .tile.drag{opacity:.4}.tiles.editing .tile.over{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}',
      '.mx{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;color:var(--muted);font-size:16px;line-height:1}.mx:hover{background:#FDE8E8;color:#C0291C}',
      '.swi.add span{color:rgba(255,255,255,.7)}.swi.add:hover span{color:#fff}',
      '.mwp{top:72px;left:50%;transform:translateX(-50%);width:min(640px,calc(100vw - 32px));max-height:calc(100vh - 100px);display:none;flex-direction:column;overflow:hidden;z-index:47}.mwp.on{display:flex}',
      '.mwh{display:flex;align-items:center;gap:10px;padding:16px 20px 12px;border-bottom:1px solid var(--line2)}.mwh h2{margin:0;font-size:17px;font-weight:740}.mwh .x{margin-left:auto;width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:var(--muted)}.mwh .x:hover{background:var(--hover)}',
      '.mwh,.mwf,.mwi{flex:none}.mwi{box-sizing:border-box;margin:12px 20px 4px;height:38px;border:1px solid var(--line);border-radius:10px;padding:0 12px;font-size:14px;color:var(--ink);background:var(--surface);outline:none}.mwi:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}',
      '.mwl{overflow:auto;flex:1;padding:6px 12px 14px}.mwl h4{margin:10px 8px 4px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
      '.mwr{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:9px}.mwr:hover{background:var(--hover)}.mwr div{flex:1;min-width:0}.mwr b{display:block;font-size:13.5px;font-weight:640;color:var(--ink)}.mwr i{display:block;font-style:normal;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mwr button{height:28px;padding:0 11px;border-radius:8px;border:1px solid var(--line);font-size:12.5px;font-weight:640;color:var(--accent-ink);flex:none}.mwr button.on{background:var(--accent-soft);border-color:var(--accent-soft)}',
      '.mwf{display:flex;gap:8px;justify-content:flex-end;padding:12px 20px;border-top:1px solid var(--line2)}.mwf button{height:34px;padding:0 16px;border-radius:9px;border:1px solid var(--line);font-weight:650;font-size:13px;color:var(--ink2)}.mwf button.pri{background:var(--accent);border-color:var(--accent);color:#fff}.mwf button.dan{background:#C0291C;border-color:#C0291C;color:#fff}',
      '.mwt{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#131920;color:#fff;padding:11px 18px;border-radius:11px;font-size:13px;font-weight:600;box-shadow:0 14px 34px -10px rgba(0,0,0,.45);z-index:60;pointer-events:none}',
      '.mwe{padding:6px 20px 0;font-size:13px;color:var(--ink2)}'
    ].join('\n');
    root.appendChild(st);
    var dlg = document.createElement('div'); dlg.className = 'pop mwp'; dlg.setAttribute('role', 'dialog');
    app.appendChild(dlg);
    function toast(m) { var t = document.createElement('div'); t.className = 'mwt'; t.textContent = m; app.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }

    /* ---------- homepage section ---------- */
    var S = { edit: '', drag: -1, dlg: null };
    A.hooks.mineSection = function (w, idx) {
      var edit = S.edit === w.id, n = w.tiles.length;
      return '<section class="sec"><div class="shx"><div><h2>' + esc(w.label) + '</h2><p>' + (n ? n + (n === 1 ? ' page' : ' pages') + ' · ' : '') + 'Your own workspace, kept in this browser</p></div><div class="mwb">' +
        (edit ? '<button data-mw="rename">Rename</button><button data-mw="delete" class="dan">Delete</button><button data-mw="edit" class="pri">Done</button>'
          : '<button data-mw="add">+ Add pages</button>' + (n ? '<button data-mw="edit">Edit</button>' : '')) + '</div></div>' +
        (n ? '<div class="tiles' + (edit ? ' editing' : '') + '">' + w.tiles.map(function (t, k) {
          var inner = '<span class="ic">' + ICON.page + '</span><span class="tx"><b>' + esc(t.label) + '</b>' + (t.sub ? '<i>' + esc(t.sub) + '</i>' : '') + '</span>';
          return edit ? '<div class="tile" draggable="true" data-mt="' + k + '">' + inner + '<button class="mx" data-mrm="' + k + '" title="Remove from this workspace">×</button></div>'
            : '<button class="tile" data-tile="' + idx + ':' + k + '">' + inner + '<svg class="go" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>';
        }).join('') + '</div>' : '<div class="empty">Pin pages here with <b>+ Add pages</b>. On any page, Ctrl+K “Pin this page” or “Pin this record” adds it too.</div>') + '</section>';
    };
    A.hooks.sideExtra = function () { return '<button class="swi add" data-mw="new" title="Make your own workspace"><span>+ New workspace</span></button>'; };
    function curMine() { var w = A.ws[A.state.ws]; return w && w.mine ? byId(w.id) : null; }

    /* ---------- dialogs: name, delete, add pages ---------- */
    function openDlg(kind, ws) { S.dlg = { kind: kind, ws: ws, q: '' }; drawDlg(); dlg.classList.add('on'); $('scrim').classList.add('on'); var i = dlg.querySelector('input'); if (i) setTimeout(function () { i.focus(); i.select(); }, 30); }
    function closeDlg() { S.dlg = null; dlg.classList.remove('on'); A.overlay ? A.overlay() : $('scrim').classList.remove('on'); }
    function has(ws, url) { return ws.tiles.some(function (t) { return t.url === url; }); }
    function pageSub(p) { return p.path && p.path.length ? p.path[p.path.length - 1] : ''; }
    function drawDlg() {
      var D = S.dlg; if (!D) return;
      var h = '';
      if (D.kind === 'new' || D.kind === 'rename') {
        h = '<div class="mwh"><h2>' + (D.kind === 'new' ? 'New workspace' : 'Rename workspace') + '</h2><button class="x" data-mw="close">✕</button></div>' +
          '<input class="mwi" id="mwname" maxlength="40" placeholder="For example: Month end, My team, Security admin" value="' + esc(D.kind === 'rename' ? D.ws.label : '') + '">' +
          '<div class="mwf"><button data-mw="close">Cancel</button><button class="pri" data-mw="savename">' + (D.kind === 'new' ? 'Create' : 'Save') + '</button></div>';
      } else if (D.kind === 'delete') {
        h = '<div class="mwh"><h2>Delete “' + esc(D.ws.label) + '”?</h2><button class="x" data-mw="close">✕</button></div><div class="mwe">The workspace and its ' + D.ws.tiles.length + ' tiles are removed from this browser. The pages themselves stay in PeopleSoft.</div>' +
          '<div class="mwf"><button data-mw="close">Cancel</button><button class="dan" data-mw="dodelete">Delete</button></div>';
      } else {
        var q = D.q.trim(), list = [];
        if (q) list = [{ head: 'Pages', rows: A.search(q, A.index(), 30).filter(function (p) { return p.url.indexOf('/c/') >= 0 || p.url.indexOf('/s/') >= 0; }) }];
        else {
          if (A.recentRecords) list.push({ head: 'Recent records', rows: A.recentRecords().slice(0, 5).map(function (r) { return { label: r.label, url: r.url, path: ['Record'] }; }) });
          list.push({ head: 'Recently visited', rows: (A.state.recents || []).slice(0, 8) });
          list.push({ head: 'Favorites', rows: (A.state.favs || []).slice(0, 8) });
        }
        D.rows = [];
        h = '<div class="mwh"><h2>Add pages to “' + esc(D.ws.label) + '”</h2><button class="x" data-mw="close">✕</button></div>' +
          '<input class="mwi" id="mwq" placeholder="Search ' + A.fmt(A.index().length) + ' pages" value="' + esc(D.q) + '"><div class="mwl">' +
          list.filter(function (s) { return s.rows.length; }).map(function (s) {
            return '<h4>' + esc(s.head) + '</h4>' + s.rows.map(function (p) {
              var k = D.rows.push(p) - 1, on = has(D.ws, p.url);
              return '<div class="mwr"><div><b>' + esc(p.label) + '</b><i>' + esc(p.path ? A.pathText(p.path) : '') + '</i></div><button data-mpick="' + k + '"' + (on ? ' class="on"' : '') + '>' + (on ? 'Added ✓' : 'Add') + '</button></div>';
            }).join('');
          }).join('') + (q && !D.rows.length ? '<div class="mwe">Nothing matches “' + esc(q) + '”.</div>' : '') + '</div>' +
          '<div class="mwf"><button class="pri" data-mw="close">Done</button></div>';
      }
      dlg.innerHTML = h;
    }
    dlg.addEventListener('input', function (e) {
      if (e.target.id !== 'mwq' || !S.dlg) return;
      S.dlg.q = e.target.value; var pos = e.target.selectionStart; drawDlg();
      var i = $('mwq') || dlg.querySelector('#mwq'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { } }
    });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'mwname') { e.preventDefault(); act('savename'); } });
    dlg.addEventListener('click', function (e) {
      var p = e.target.closest('[data-mpick]');
      if (p && S.dlg) {
        var r = S.dlg.rows[+p.getAttribute('data-mpick')], ws = S.dlg.ws; if (!r) return;
        if (has(ws, r.url)) ws.tiles = ws.tiles.filter(function (t) { return t.url !== r.url; });
        else ws.tiles.push({ label: r.label, url: r.url, sub: pageSub(r) });
        save(); redraw(); drawDlg(); return;
      }
      var b = e.target.closest('[data-mw]'); if (b) act(b.getAttribute('data-mw'));
    });
    function act(a) {
      var D = S.dlg;
      if (a === 'close') return closeDlg();
      if (a === 'savename' && D) {
        var i = dlg.querySelector('#mwname'), name = (i && i.value || '').trim(); if (!name) { if (i) i.focus(); return; }
        if (D.kind === 'new') { var w = { id: 'w' + Date.now().toString(36), label: name, tiles: [] }; MINE.push(w); save(); sync(); var k = idxOf(w.id); if (k >= 0) A.pickWs(k); redraw(); closeDlg(); if (HOME) openDlg('add', w); return; }
        D.ws.label = name; save(); var k2 = idxOf(D.ws.id); redraw(); if (k2 >= 0) A.pickWs(k2); return closeDlg();
      }
      if (a === 'dodelete' && D) { MINE = MINE.filter(function (m) { return m !== D.ws; }); save(); S.edit = ''; A.state.ws = 0; A.pickWs(Math.max(0, A.ws.findIndex(function (w) { return w.tiles.length && !w.mine; }))); redraw(); return closeDlg(); }
    }
    app.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-mrm]');
      if (rm) { var m = curMine(); if (m) { m.tiles.splice(+rm.getAttribute('data-mrm'), 1); save(); redraw(); } return; }
      var b = e.target.closest('[data-mw]'); if (!b || dlg.contains(b)) return;
      var a = b.getAttribute('data-mw'), cur = curMine();
      if (a === 'new') return openDlg('new');
      if (!cur) return;
      if (a === 'add') return openDlg('add', cur);
      if (a === 'edit') { S.edit = S.edit === cur.id ? '' : cur.id; return redraw(); }
      if (a === 'rename') return openDlg('rename', cur);
      if (a === 'delete') return openDlg('delete', cur);
    });
    /* drag tiles into order (Edit mode) */
    app.addEventListener('dragstart', function (e) { var t = e.target.closest && e.target.closest('[data-mt]'); if (!t) return; S.drag = +t.getAttribute('data-mt'); t.classList.add('drag'); try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(S.drag)); } catch (x) { } });
    app.addEventListener('dragover', function (e) { var t = e.target.closest && e.target.closest('[data-mt]'); if (!t || S.drag < 0) return; e.preventDefault(); [].forEach.call(root.querySelectorAll('[data-mt].over'), function (x) { if (x !== t) x.classList.remove('over'); }); t.classList.add('over'); });
    app.addEventListener('drop', function (e) {
      var t = e.target.closest && e.target.closest('[data-mt]'); if (!t || S.drag < 0) return; e.preventDefault();
      var m = curMine(), to = +t.getAttribute('data-mt'); if (m && to !== S.drag) { var x = m.tiles.splice(S.drag, 1)[0]; m.tiles.splice(to, 0, x); save(); }
      S.drag = -1; redraw();
    });
    app.addEventListener('dragend', function () { S.drag = -1; [].forEach.call(root.querySelectorAll('[data-mt].drag,[data-mt].over'), function (x) { x.classList.remove('drag', 'over'); }); });
    $('scrim').addEventListener('click', function () { if (dlg.classList.contains('on')) closeDlg(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dlg.classList.contains('on')) closeDlg(); }, true);

    /* ---------- pin from anywhere ---------- */
    function target() { /* the personal workspace used last, else the first, else a new "My workspace" */
      var n = ''; try { n = localStorage.getItem('psx-wsel') || ''; } catch (e) { }
      var t = MINE.filter(function (m) { return m.label === n; })[0] || MINE[0];
      if (!t) { t = { id: 'w' + Date.now().toString(36), label: 'My workspace', tiles: [] }; MINE.push(t); }
      return t;
    }
    function pin(label, url, sub) {
      if (!url) return toast('This page cannot be pinned.');
      MINE = load(); var t = target();
      if (has(t, url)) return toast('Already in “' + t.label + '”');
      t.tiles.push({ label: label, url: url, sub: sub || '' }); save(); redraw();
      toast('Pinned to “' + t.label + '” on your homepage');
    }
    function herePage() {
      var d = A.frameDoc ? A.frameDoc() : null, path = d && d.location ? decodeURIComponent(d.location.pathname).toUpperCase() : '';
      var m = /\/C\/([^?#]+)/.exec(path); if (!m) return null;
      var idx = A.index(); for (var i = 0; i < idx.length; i++) if (decodeURIComponent(idx[i].url).toUpperCase().indexOf('/C/' + m[1]) >= 0) return idx[i];
      return null;
    }
    A.pinPage = function () { var p = herePage(); if (!p) return toast('This page is not in your menu, so it cannot be pinned.'); pin(p.label, p.url, pageSub(p)); };
    A.pinRecord = function () {
      var info = A.recordInfo && A.recordInfo(); if (!info || !info.keys.length) return toast('Open a record first.');
      var p = herePage(), title = p ? p.label : ((root.querySelector('#pbn h1') || {}).textContent || 'Record');
      pin(title + ' · ' + info.keys.map(function (k) { return k.v; }).join(' '), info.link.replace(location.origin, ''), 'Record');
    };
    if (A.shell) {
      A.commands.push({ label: 'Pin this page to my workspace', sub: 'Adds this page to your own workspace on the homepage', keywords: 'pin workspace tile add homepage favorite bookmark', icon: ICO_PIN, run: A.pinPage });
      A.commands.push({ label: 'Pin this record to my workspace', sub: 'Adds this exact record (with its keys) to your own workspace', keywords: 'pin record workspace tile add homepage bookmark', icon: ICO_PIN, run: A.pinRecord });
    }
    A.commands.push({ label: 'New workspace', sub: 'Make your own workspace on the homepage', keywords: 'workspace new create my own personal tiles', icon: ICO_PIN, run: function () { if (HOME) openDlg('new'); else location.href = A.homepage; } });

    sync();
    var n = ''; try { n = localStorage.getItem('psx-wsel') || ''; } catch (e) { }
    var k = A.ws.findIndex(function (w) { return w.label === n; }); if (k >= 0) A.state.ws = k;
    if (HOME) { A.renderTabs(); A.renderHome(); }
  }
  boot();
})();
