/* PSX navigation styles — adds four alternatives to the hover Navigator, with a switcher:
   menu bar · side tree · columns · breadcrumb. Requires psx.js (uses window.__PSX_API__). */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 60);
    if (window.__PSX_MODES__) return; window.__PSX_MODES__ = true;

    var root = A.root, esc = A.esc, ICON = A.ICON, ORIGIN = A.ORIGIN, NAV = A.NAV, L1 = A.L1;
    function $(id) { return root.getElementById(id); }
    var app = $('app'), top = root.querySelector('.top');
    var MODES = [['hover', 'Hover Navigator'], ['menubar', 'Menu bar'], ['tree', 'Side tree'], ['columns', 'Columns'], ['crumbs', 'Breadcrumb']];
    var mode = 'hover';
    try { mode = localStorage.getItem('psx-mode') || 'hover'; } catch (e) { }
    var LITE = !!A.lite; /* overlay on a non-homepage page: there is no top bar, so only the two pop-up styles apply */
    if (LITE) mode = mode === 'columns' ? 'columns' : 'hover';

    var st = document.createElement('style');
    st.textContent = [
      '.modes{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:4px;padding:5px;background:#131920;border-radius:999px;box-shadow:0 12px 32px -8px rgba(16,28,40,.500);color:#fff;font-size:12.500px}',
      '.modes span{padding:0 8px 0 12px;color:rgba(255,255,255,.600);white-space:nowrap}',
      '.modes button{height:30px;padding:0 13px;border-radius:999px;color:rgba(255,255,255,.820);font-weight:560;white-space:nowrap}.modes button:hover{background:rgba(255,255,255,.120)}.modes button.on{background:#fff;color:#131920}',
      /* cascade menus (menu bar + breadcrumb) */
      '.cm{width:270px;max-height:calc(100vh - 120px);overflow:auto;padding:6px;border-radius:11px;z-index:55}',
      '.cm h5{margin:4px 8px 6px;font-size:11px;font-weight:650;letter-spacing:.060em;text-transform:uppercase;color:var(--muted)}',
      '.cr{display:flex;align-items:center;gap:6px;width:100%;text-align:left;padding:6px 9px;border-radius:7px;color:var(--ink2);font-size:13.500px}',
      '.cr span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cr svg{width:12px;height:12px;color:var(--muted)}',
      '.cr:hover,.cr.hot{background:var(--accent-soft);color:var(--accent-ink)}.cr.cur{font-weight:650;color:var(--accent-ink)}.cr.cur:before{content:"";width:5px;height:5px;border-radius:50%;background:var(--accent);flex:none}',
      /* menu bar */
      '.mb{display:none;height:38px;align-items:stretch;padding:0 12px;border-top:1px solid var(--line2);background:#FAFBFC;overflow:hidden;white-space:nowrap}.app.m-menubar .mb{display:flex}',
      '.mbi{display:inline-flex;align-items:center;gap:4px;padding:0 11px;font-weight:550;color:var(--ink2);border-radius:7px;margin:4px 0;font-size:13.500px;flex:none}.mbi svg{width:12px;height:12px;opacity:.550;transform:rotate(90deg)}',
      '.mbi:hover,.mbi.hot{background:var(--accent);color:#fff}.mbi.hot svg,.mbi:hover svg{opacity:1}',
      /* breadcrumb */
      '.bc{display:none;height:38px;align-items:center;gap:2px;padding:0 20px;border-top:1px solid var(--line2);background:#FAFBFC;font-size:13.500px;white-space:nowrap;overflow:hidden}.app.m-crumbs .bc{display:flex}',
      '.bc .tag{font-size:11px;font-weight:650;letter-spacing:.050em;text-transform:uppercase;color:var(--accent-ink);background:var(--accent-soft);padding:2px 8px;border-radius:999px;margin-right:10px}',
      '.bc>svg{width:12px;height:12px;color:var(--muted)}',
      '.bci{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:7px;color:var(--ink2);font-weight:550}.bci svg{width:11px;height:11px;opacity:.500;transform:rotate(90deg)}.bci:hover,.bci.hot{background:var(--accent-soft);color:var(--accent-ink)}.bci.last{color:var(--ink);font-weight:660}',
      '.bc .note{margin-left:auto;color:var(--muted);font-size:12px}',
      /* side tree */
      '.tree{display:none;position:fixed;left:0;bottom:0;width:292px;background:#fff;border-right:1px solid var(--line);z-index:25;flex-direction:column}.app.m-tree .tree{display:flex}.app.m-tree .home{margin-left:292px}',
      '.tf{padding:12px 12px 8px;position:relative}.tf input{width:100%;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 10px 0 32px;font:inherit;outline:none;background:#F7F8FA}.tf input:focus{border-color:var(--accent);background:#fff}.tf svg{position:absolute;left:22px;top:21px;width:16px;height:16px;color:var(--muted)}',
      '.tb{flex:1;overflow:auto;padding:0 8px 70px}',
      '.tr{display:flex;align-items:center;gap:5px;width:100%;text-align:left;padding:5px 8px;border-radius:7px;color:var(--ink2);font-size:13.500px}',
      '.tr span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tr svg{width:12px;height:12px;color:var(--muted);transition:transform .120s}.tr.op svg{transform:rotate(90deg)}.tr.f{font-weight:560}.tr.op{color:var(--ink)}',
      '.tr:hover{background:var(--accent-soft);color:var(--accent-ink)}.tr.pg{padding-left:0}.tr i{font-style:normal;font-size:11.500px;color:var(--muted);display:block}',
      /* columns */
      '.mc{top:52px;left:16px;width:min(1320px,calc(100vw - 32px));height:min(600px,calc(100vh - 76px));overflow:hidden}.mc.on{display:flex;flex-direction:column}',
      '.mcr{flex:1;display:flex;overflow-x:auto;overflow-y:hidden;min-height:0}',
      '.mcc{flex:none;width:252px;overflow-y:auto;padding:8px;border-right:1px solid var(--line2)}.mcc:first-child{background:#FAFBFC}',
      '.mcp{padding:9px 16px;border-top:1px solid var(--line2);font-size:12.500px;color:var(--muted);background:#FAFBFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mcp b{color:var(--ink2);font-weight:600}'
    ].join('\n');
    root.appendChild(st);

    /* node ids */
    var NODES = [], URLNODE = {};
    (function walk(n) { n._id = NODES.length; NODES.push(n); (n.children || []).forEach(function (c) { c._parent = n; if (c.kind === 'folder') walk(c); else { c._id = NODES.length; NODES.push(c); if (!URLNODE[c.url]) URLNODE[c.url] = c; } }); })(NAV);
    /* When the menu comes from the delivered-menu fallback, folders arrive empty and are filled the first time they are opened. */
    var LOADING = '<div style="padding:10px;color:var(--muted)">Loading…</div>', EMPTY = '<div style="padding:10px;color:var(--muted)">Nothing here.</div>';
    function needs(n) { return !!(n && n.kind === 'folder' && n.name && n !== NAV && (n.truncated || !(n.children || []).length)); }
    function load(n) {
      return A.ensureLoaded(n).then(function () {
        (n.children || []).forEach(function (c) { c._parent = n; if (c._id == null) { c._id = NODES.length; NODES.push(c); if (c.kind !== 'folder' && !URLNODE[c.url]) URLNODE[c.url] = c; } });
        return n;
      });
    }
    function idOf(c) { if (c._id == null) { c._id = NODES.length; NODES.push(c); if (c.kind !== 'folder' && !URLNODE[c.url]) URLNODE[c.url] = c; } return c._id; }
    function rowHtml(c, cls, cur) {
      return c.kind === 'folder'
        ? '<button class="' + cls + (c === cur ? ' cur' : '') + '" data-n="' + idOf(c) + '"><span>' + esc(c.label) + '</span>' + ICON.chev + '</button>'
        : '<a class="' + cls + (c === cur ? ' cur' : '') + '" data-n="' + idOf(c) + '" href="' + esc(ORIGIN + c.url) + '" title="' + esc(c.label) + '"><span>' + esc(c.label) + '</span></a>';
    }

    /* ---------- cascading menus ---------- */
    var casc = [], cascTimer, cascHover, cascOwner = null;
    function cascClose(from) { while (casc.length > (from || 0)) casc.pop().remove(); if (!casc.length) { [].forEach.call(root.querySelectorAll('.mbi.hot,.bci.hot'), function (e) { e.classList.remove('hot'); }); cascOwner = null; } }
    function cascOpen(level, node, rect, side, cur, title) {
      cascClose(level);
      var p = document.createElement('div'); p.className = 'pop cm on';
      var head = title ? '<h5>' + esc(title) + '</h5>' : '';
      function rows() { return (node.children || []).map(function (c) { return rowHtml(c, 'cr', cur); }).join(''); }
      if (needs(node)) { p.innerHTML = head + LOADING; load(node).then(function () { if (p.parentNode) p.innerHTML = head + (rows() || EMPTY); }); }
      else p.innerHTML = head + rows();
      app.appendChild(p);
      var left = side === 'below' ? rect.left : rect.right + 3, topPx = side === 'below' ? rect.bottom + 5 : rect.top - 7;
      if (side === 'below') { if (left + 274 > window.innerWidth) left = window.innerWidth - 282; p._dir = 'r'; } else { var dir = (casc[level - 1] && casc[level - 1]._dir) || 'r'; if (dir === 'r' && left + 274 > window.innerWidth) dir = 'l'; if (dir === 'l' && rect.left - 273 < 8) dir = 'r'; if (dir === 'l') left = rect.left - 273; p._dir = dir; }
      var h = Math.min(p.scrollHeight + 2, window.innerHeight - 120);
      if (topPx + h > window.innerHeight - 10) topPx = Math.max(100, window.innerHeight - 10 - h);
      p.style.left = Math.max(8, left) + 'px'; p.style.top = topPx + 'px';
      casc.push(p);
      var c = p.querySelector('.cur'); if (c) c.scrollIntoView({ block: 'center' });
      p.addEventListener('mouseenter', function () { clearTimeout(cascTimer); });
      p.addEventListener('mouseleave', function () { cascTimer = setTimeout(function () { cascClose(0); }, 380); });
      p.addEventListener('mouseover', function (e) {
        var r = e.target.closest('.cr'); if (!r) return;
        clearTimeout(cascHover);
        cascHover = setTimeout(function () {
          var n = NODES[+r.getAttribute('data-n')];
          [].forEach.call(p.querySelectorAll('.cr.hot'), function (x) { x.classList.remove('hot'); });
          if (n.kind === 'folder') { r.classList.add('hot'); cascOpen(level + 1, n, r.getBoundingClientRect(), 'right'); }
          else cascClose(level + 1);
        }, 110);
      });
    }

    /* ---------- menu bar ---------- */
    var mb = document.createElement('nav'); mb.className = 'mb'; mb.setAttribute('aria-label', 'Menu bar'); top.appendChild(mb);
    var MORE = { label: 'More', kind: 'folder', children: [], _id: -1 };
    function renderMenubar() {
      mb.innerHTML = L1.map(function (f) { return '<button class="mbi" data-n="' + f._id + '">' + esc(f.label) + ICON.chev + '</button>'; }).join('') + '<button class="mbi" data-more="1">More' + ICON.chev + '</button>';
      var items = [].slice.call(mb.querySelectorAll('.mbi[data-n]')), more = mb.querySelector('[data-more]'), limit = mb.clientWidth - more.offsetWidth - 30;
      MORE.children = [];
      items.forEach(function (b) { if (b.offsetLeft + b.offsetWidth > limit) { MORE.children.push(NODES[+b.getAttribute('data-n')]); b.style.display = 'none'; } });
      MORE.children = MORE.children.concat(A.L1LINKS);
    }
    mb.addEventListener('mouseover', function (e) {
      var b = e.target.closest('.mbi'); if (!b) return;
      clearTimeout(cascTimer); clearTimeout(cascHover);
      cascHover = setTimeout(function () {
        if (cascOwner === b) return;
        A.closeMega(); A.closeWs(); cascClose(0); cascOwner = b; b.classList.add('hot');
        cascOpen(0, b.hasAttribute('data-more') ? MORE : NODES[+b.getAttribute('data-n')], b.getBoundingClientRect(), 'below');
      }, casc.length ? 40 : 110);
    });
    mb.addEventListener('mouseleave', function () { clearTimeout(cascHover); cascTimer = setTimeout(function () { cascClose(0); }, 380); });

    /* ---------- breadcrumb ---------- */
    var bc = document.createElement('nav'); bc.className = 'bc'; bc.setAttribute('aria-label', 'Breadcrumb'); top.appendChild(bc);
    var crumbChain = [];
    function renderCrumbs() {
      var rec = (A.state.recents || []).filter(function (r) { return URLNODE[r.url] && URLNODE[r.url]._parent !== NAV; })[0];
      if (!rec) { bc.innerHTML = '<span class="note" style="margin:0">Open any page once and its breadcrumb will appear here.</span>'; return; }
      crumbChain = []; for (var n = URLNODE[rec.url]; n && n !== NAV; n = n._parent) crumbChain.unshift(n);
      bc.innerHTML = '<span class="tag">Last visited</span>' + crumbChain.map(function (n, i) {
        return (i ? ICON.chev : '') + '<button class="bci' + (i === crumbChain.length - 1 ? ' last' : '') + '" data-c="' + i + '">' + esc(n.label) + ICON.chev + '</button>';
      }).join('') + '<span class="note">hover any level to switch</span>';
    }
    bc.addEventListener('mouseover', function (e) {
      var b = e.target.closest('.bci'); if (!b) return;
      clearTimeout(cascTimer); clearTimeout(cascHover);
      cascHover = setTimeout(function () {
        if (cascOwner === b) return;
        A.closeMega(); A.closeWs(); cascClose(0); cascOwner = b; b.classList.add('hot');
        var n = crumbChain[+b.getAttribute('data-c')];
        cascOpen(0, n._parent, b.getBoundingClientRect(), 'below', n, n._parent === NAV ? 'All areas' : 'In ' + n._parent.label);
      }, casc.length ? 40 : 110);
    });
    bc.addEventListener('mouseleave', function () { clearTimeout(cascHover); cascTimer = setTimeout(function () { cascClose(0); }, 380); });
    bc.addEventListener('click', function (e) { var b = e.target.closest('.bci.last'); if (b) location.href = ORIGIN + crumbChain[crumbChain.length - 1].url; });

    /* ---------- side tree ---------- */
    var tree = document.createElement('aside'); tree.className = 'tree';
    tree.innerHTML = '<div class="tf">' + ICON.search + '<input id="tq" type="text" placeholder="Filter menu" autocomplete="off" spellcheck="false" aria-label="Filter menu"></div><div class="tb" id="tb"></div>';
    app.appendChild(tree);
    var openSet = {};
    function treeHtml(n, d) {
      return (n.children || []).map(function (c) {
        var pad = 'style="padding-left:' + (8 + d * 15) + 'px"';
        if (c.kind !== 'folder') return '<a class="tr" ' + pad + ' href="' + esc(ORIGIN + c.url) + '" title="' + esc(c.label) + '"><span style="padding-left:17px">' + esc(c.label) + '</span></a>';
        return '<button class="tr f' + (openSet[c._id] ? ' op' : '') + '" ' + pad + ' data-n="' + idOf(c) + '">' + ICON.chev + '<span>' + esc(c.label) + '</span></button>' + (openSet[c._id] ? treeHtml(c, d + 1) : '');
      }).join('');
    }
    function renderTree() {
      var q = $('tq').value.trim(), tb = $('tb'), keep = tb.scrollTop;
      if (q) {
        var res = A.search(q, A.index(), 40);
        tb.innerHTML = res.length ? res.map(function (it) { return '<a class="tr" href="' + esc(ORIGIN + it.url) + '"><span>' + A.mark(it.label, q) + '<i>' + esc(A.pathText(it.path)) + '</i></span></a>'; }).join('') : '<div style="padding:16px;color:var(--muted)">No match.</div>';
      } else { tb.innerHTML = treeHtml(NAV, 0); tb.scrollTop = keep; }
    }
    tree.addEventListener('click', function (e) { var b = e.target.closest('.tr.f'); if (!b) return; var id = +b.getAttribute('data-n'); openSet[id] = !openSet[id]; renderTree(); if (openSet[id] && needs(NODES[id])) load(NODES[id]).then(renderTree); });
    $('tq').addEventListener('input', renderTree);

    /* ---------- columns ---------- */
    var mc = document.createElement('div'); mc.className = 'pop mc'; mc.innerHTML = '<div class="mcr" id="mcr"></div><div class="mcp" id="mcp"></div>'; app.appendChild(mc);
    var mcPath = [], mcTimer, mcHover;
    function colHtml(n) { return '<div class="mcc">' + (n.children || []).map(function (c) { return rowHtml(c, 'cr'); }).join('') + '</div>'; }
    function mcSet(k, node) {
      var r = $('mcr'); while (r.children.length > k + 1) r.lastChild.remove();
      mcPath = mcPath.slice(0, k);
      [].forEach.call(r.children[k].querySelectorAll('.cr.hot'), function (x) { x.classList.remove('hot'); });
      if (node && node.kind === 'folder') { mcPath.push(node); var row = r.children[k].querySelector('[data-n="' + node._id + '"]'); if (row) row.classList.add('hot'); r.insertAdjacentHTML('beforeend', colHtml(node)); r.scrollLeft = r.scrollWidth;
        if (needs(node)) { var col = r.lastChild; col.innerHTML = LOADING; load(node).then(function () { if (col.parentNode) col.innerHTML = (node.children || []).map(function (c) { return rowHtml(c, 'cr'); }).join('') || EMPTY; }); }
      }
      $('mcp').innerHTML = '<b>Menu</b>' + mcPath.map(function (n) { return '  ›  ' + esc(n.label); }).join('') + (node && node.kind !== 'folder' ? '  ›  <b>' + esc(node.label) + '</b>' : '');
    }
    function mcOpen() { clearTimeout(mcTimer); if (mc.classList.contains('on')) return; A.closeWs(); A.closePal(); $('mcr').innerHTML = colHtml(NAV); mcPath = []; mc.classList.add('on'); $('navbtn').classList.add('on'); $('scrim').classList.add('on'); mcSet(0, L1[0]); }
    function mcClose() { mc.classList.remove('on'); $('navbtn').classList.remove('on'); $('scrim').classList.remove('on'); }
    mc.addEventListener('mouseover', function (e) {
      var row = e.target.closest('.cr'); if (!row) return;
      clearTimeout(mcHover);
      mcHover = setTimeout(function () { var col = row.parentNode, k = [].indexOf.call($('mcr').children, col); mcSet(k, NODES[+row.getAttribute('data-n')]); }, 90);
    });
    mc.addEventListener('mouseenter', function () { clearTimeout(mcTimer); });
    mc.addEventListener('mouseleave', function () { mcTimer = setTimeout(mcClose, 380); });
    $('navbtn').addEventListener('mouseleave', function () { if (mode === 'columns') mcTimer = setTimeout(mcClose, 380); });
    $('navbtn').addEventListener('click', function (e) { if (mode === 'columns' && mc.classList.contains('on') && e.detail) { /* keep open on click */ } }, true);
    $('scrim').addEventListener('click', mcClose);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { mcClose(); cascClose(0); } }, true);
    A.navOverride = function () { if (mode !== 'columns') return false; mcOpen(); return true; };

    /* ---------- switcher ---------- */
    var sw = document.createElement('div'); sw.className = 'modes';
    function setMode(m) {
      mode = m; if (!LITE) try { localStorage.setItem('psx-mode', m); } catch (e) { }
      MODES.forEach(function (x) { app.classList.toggle('m-' + x[0], x[0] === m); });
      sw.innerHTML = '<span>Navigation style</span>' + MODES.map(function (x) { return '<button data-m="' + x[0] + '"' + (x[0] === m ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('');
      A.closeMega(); mcClose(); cascClose(0);
      tree.style.top = top.offsetHeight + 'px';
      var side = $('side'); if (side) side.style.top = top.offsetHeight + 'px'; /* the sidebar starts under the top bar, whatever rows it has */
      $('scrim').style.inset = (LITE ? 0 : top.offsetHeight) + 'px 0 0 0';
      if (m === 'menubar') renderMenubar();
      if (m === 'crumbs') renderCrumbs();
      if (m === 'tree') renderTree();
    }
    sw.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) setMode(b.getAttribute('data-m')); });
    if (!LITE) app.appendChild(sw);
    window.addEventListener('resize', function () { if (mode === 'menubar') renderMenubar(); });
    if (!MODES.some(function (x) { return x[0] === mode; })) mode = 'hover';
    setMode(mode);
    A.setMode = setMode;
    if (A.onData) A.onData(function () { if (mode === 'crumbs') renderCrumbs(); }); /* the breadcrumb needs the recently visited list, which arrives later */
    window.__PSX_MODES_READY__ = true;
  }
  boot();
})();
