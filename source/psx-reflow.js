/* psx-reflow.js : a responsive, Fluid-like layout for CLASSIC pages (experimental, off unless listed in fluidLayout).
   Loads after psx-shell.js (uses __PSX_API__.onDoc).
   When the content frame is narrow, fields go in one column with their label above, and grid rows become cards.
     - The page stays PeopleSoft's own: no element is moved, removed or renamed. Only psx-* classes, a data attribute with
       the column name, a CSS variable with the place in the column (--psx-o) and a stylesheet are added, so PeopleSoft's
       scripts, PeopleCode, security and Save are the same.
     - The order of the column comes from where things are on the normal page, not from their order in the document:
       PeopleSoft often puts a field a few pixels higher than its label, and so before it in the document. A label and its
       field stay together, and a box beside a column of fields comes after that column.
     - Every page is checked first, in the order it will be shown: each label must come directly before its field (a check
       box or radio button may come first), and each field outside a grid must have a label. If one does not, or the page
       has content that cannot be stacked, the whole page keeps its normal layout.
     - The check runs again after each partial refresh.
     - Phones show classic pages 980 pixels wide and zoomed out. Once a page has passed, its frame gets the phone's real
       width. A page that did not pass stays zoomed out.
   In the browser console, __PSX_REFLOW__ has the result for the current page: { status: 'ready' | 'kept', reasons, ... }.
   Not changed: search pages without a page container, pop-up windows, and the data the server sends. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    var CFG = window.__PSX_CFG__ || {}, LIST = (CFG.config || {}).fluidLayout;
    if (LIST !== true && !(LIST && LIST.length)) return;
    if (!A.onDoc || !A.shellNative) return setTimeout(boot, 80);
    if (window.__PSX_REFLOW_ON__) return; window.__PSX_REFLOW_ON__ = true;

    var R = 'html.psx-reflow ', SHOWN = ':not([hidden]):not([style*="display:none"]):not([style*="display: none"])';
    var LAY = R + 'table.psx-lay' + SHOWN, CARDS = R + 'table.psx-cards' + SHOWN, BAR = R + 'table.psx-bar' + SHOWN;
    var TEXT = ['input[type="text"]', 'input[type="password"]', 'input:not([type])', 'select', 'textarea'];
    function each(prefix, list) { return list.map(function (x) { return prefix + x; }).join(','); }
    var SIZE = 'width:auto!important;min-width:0!important;height:auto!important;box-sizing:border-box!important}', BLOCK = '{display:block!important;' + SIZE;
    /* psx-measure is only on while positions are read: the normal layout, wide enough that nothing wraps */
    var CSS = 'html.psx-measure #win0divPAGECONTAINER{width:1100px!important;max-width:none!important}\n@media (max-width:700px){' + [
      R + 'body{min-width:0!important}',
      R + '#win0divPAGECONTAINER{padding:14px!important;width:auto!important;min-width:0!important}',
      /* one column: the table is a flex column, its rows make no boxes, each cell takes its place from --psx-o */
      LAY + '{display:flex!important;flex-direction:column;align-items:stretch;' + SIZE,
      LAY + '>tbody,' + LAY + '>tbody>tr' + SHOWN + '{display:contents!important}',
      LAY + '>tbody>tr>td' + SHOWN + BLOCK,
      LAY + '>tbody>tr>td' + SHOWN + '{order:var(--psx-o,0);max-width:100%!important;white-space:normal!important;text-align:left!important;padding:3px 0!important}',
      LAY + '>tbody>tr>td.psx-gap' + SHOWN + '{display:none!important}', /* with SHOWN, or the rule above would win */
      R + '#win0divPAGECONTAINER [class*="LABEL"]{white-space:normal!important}',
      /* room inside group boxes and scroll areas, and around their headings */
      R + 'table.psx-lay.PSGROUPBOX' + SHOWN + ',' + R + 'table.psx-lay[class*="SCROLLAREABODY"]:not([class*="BODYWBO"]):not([class*="BODYNBO"])' + SHOWN + '{padding:6px 12px 12px!important}',
      LAY + '>tbody>tr>td.PAGROUPDIVIDER' + SHOWN + ',' + LAY + '>tbody>tr>td.PSGROUPBOXLABEL' + SHOWN + '{padding:10px 12px!important}',
      /* the link around a delivered button is lower than the button, so buttons in one column would overlap */
      LAY + ' a.PSPUSHBUTTON,' + LAY + ' a.PSPUSHBUTTONDISABLED,' + LAY + ' a.PSPUSHBUTTON>span,' + LAY + ' a.PSPUSHBUTTONDISABLED>span{display:inline-block!important;float:none!important;height:auto!important}',
      LAY + ' a.PSPUSHBUTTON input,' + LAY + ' a.PSPUSHBUTTONDISABLED input{height:auto!important;min-height:44px!important}',
      /* fields: full width, large enough to touch; 16px text stops the phone zooming in when a field is touched */
      each(R + '#win0divPAGECONTAINER ', TEXT) + '{width:100%!important;max-width:100%!important;min-width:0!important;min-height:44px!important;box-sizing:border-box!important;font-size:16px!important;padding:8px 10px!important}',
      R + '#win0divPAGECONTAINER input[type="checkbox"],' + R + '#win0divPAGECONTAINER input[type="radio"]{width:22px!important;height:22px!important;margin:8px 8px 8px 0!important}',
      R + '.psx-fld' + SHOWN + '{display:flex!important;align-items:center;gap:6px;width:auto!important}',
      R + '.psx-fld>input,' + R + '.psx-fld>select{flex:1 1 auto}',
      R + '.psx-fld>a{flex:none;display:inline-grid;place-items:center;min-width:44px;min-height:44px}',
      /* grids: each row is a card and each value has its column name; a grid that cannot be cards scrolls sideways */
      CARDS + ',' + CARDS + '>tbody,' + CARDS + '>tbody>tr' + SHOWN + ',' + CARDS + '>tbody>tr>td' + SHOWN + BLOCK,
      CARDS + '>tbody>tr.psx-head' + SHOWN + ',' + CARDS + '>thead>tr.psx-head' + SHOWN + '{display:none!important}',
      CARDS + '>tbody>tr.psx-card' + SHOWN + '{margin:10px 0!important;padding:10px 12px!important;border:1px solid var(--ln,#D9E2F0)!important;border-radius:12px!important;background:#fff!important}',
      CARDS + '>tbody>tr.psx-card>td' + SHOWN + '{border:0!important;padding:5px 0!important;text-align:left!important;white-space:normal!important}',
      CARDS + '>tbody>tr.psx-card>td[data-psx-label]:before{content:attr(data-psx-label);display:block;margin-bottom:2px;color:var(--mu,#5D6C86);font-size:12px;font-weight:650}',
      R + 'table.psx-wide' + SHOWN + '{display:block!important;width:auto!important;max-width:100%!important;overflow-x:auto!important}',
      /* page tabs scroll sideways, toolbar buttons wrap */
      R + '#win0divPSPANELTABS{max-width:100%!important;margin-left:0!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap}',
      BAR + ',' + BAR + '>tbody{display:block!important;width:auto!important}',
      BAR + '>tbody>tr' + SHOWN + '{display:flex!important;flex-wrap:wrap;gap:8px}',
      BAR + '>tbody>tr>td' + SHOWN + '{display:block!important;width:auto!important;height:auto!important}',
      BAR + ' a,' + BAR + ' a>span{display:inline-block!important;float:none!important;height:auto!important}',
      BAR + ' input[type="button"],' + BAR + ' input[type="submit"]{height:auto!important;min-height:44px!important}'
    ].join('\n') + '}';

    function all(e, sel) { return [].slice.call(e.querySelectorAll(sel)); }
    function txt(e) { return (e.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
    function seen(e) { return e.getClientRects().length > 0 && e.ownerDocument.defaultView.getComputedStyle(e).visibility !== 'hidden'; }
    function tick(e) { return e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type); }
    function flat(a) { return [].concat.apply([], a); }
    function rowsOf(t) { return [].filter.call(t.rows, function (r) { return r.closest('table') === t; }); }
    function inBar(e) { return !!e.closest('#win0divPSTOOLBAR'); }

    /* ---------- grids: the table that holds the data rows (heading classes differ: PAGRIDHEADER, ...GRIDCOLUMNHDR) ---------- */
    function grids(page) {
      var out = [];
      all(page, 'td[class*="GRIDROW"],td[class*="GRIDODDROW"],td[class*="GRIDEVENROW"],th[class*="GRIDHEADER"],th[class*="GRIDCOLUMNHDR"],td[class*="GRIDCOLUMNHDR"]').forEach(function (c) {
        var t = c.closest('table');
        if (page.contains(t) && !out.some(function (g) { return g.t === t; })) out.push({ t: t });
      });
      out = out.filter(function (g) { return !out.some(function (o) { return o !== g && o.t.contains(g.t); }); });
      out.forEach(function (g) {
        var rows = rowsOf(g.t);
        g.head = rows.filter(function (r) { return r.cells.length && [].every.call(r.cells, function (c) { return c.tagName === 'TH' || /GRIDCOLUMNHDR/.test(c.className); }); });
        g.data = rows.filter(function (r) { return g.head.indexOf(r) < 0 && [].some.call(r.cells, function (c) { return /GRID(ROW|ODDROW|EVENROW)/.test(c.className); }); });
        var n = g.head.length === 1 ? g.head[0].cells.length : -1;
        g.cards = n > 0 && g.head.concat(g.data).every(function (r) {
          return r.cells.length === n && [].every.call(r.cells, function (c) { return c.colSpan === 1 && c.rowSpan === 1; });
        });
      });
      return out;
    }

    /* ---------- the order of one column ---------- */
    /* where the content of a cell is (the cell itself can span several rows and columns) */
    function boxOf(c) {
      var b = null, d = c.ownerDocument, w = d.defaultView;
      function add(r) { if (r.width && r.height) b = join(b, { l: r.left, t: r.top, r: r.right, b: r.bottom }); }
      (function walk(e) {
        [].forEach.call(e.childNodes, function (n) {
          if (n.nodeType === 3) {
            if (!n.nodeValue.replace(/ /g, ' ').trim()) return;
            var g = d.createRange(); g.selectNodeContents(n); add(g.getBoundingClientRect());
          } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName) && w.getComputedStyle(n).visibility !== 'hidden') {
            if (/^(DIV|SPAN|NOBR|P|FONT|B|STRONG)$/.test(n.tagName)) walk(n); else add(n.getBoundingClientRect());
          }
        });
      })(c);
      return b;
    }
    function join(a, b) { return !a ? b : !b ? a : { l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }; }
    /* groups with a clear line between them; a few pixels of overlap are allowed, because rows are packed closely */
    function split(u, from, to, slack) {
      var out = [], end = 0;
      u.slice().sort(function (a, b) { return a[from] - b[from]; }).forEach(function (x) {
        if (out.length && x[from] < end - slack) { out[out.length - 1].push(x); end = Math.max(end, x[to]); }
        else { out.push([x]); end = out.length > 1 ? Math.max(end, x[to]) : x[to]; }
      });
      return out;
    }
    /* reading order: by rows; where there is no clear row (a tall box beside several fields), by columns */
    function reading(u) {
      if (u.length < 2) return u;
      var g = split(u, 't', 'b', 6);
      if (g.length < 2) g = split(u, 'l', 'r', 2);
      if (g.length < 2) return u.slice().sort(function (a, b) { return a.t - b.t || a.l - b.l; });
      return flat(g.map(reading));
    }
    function cellIn(t, e) { /* the cell of table t that holds e */
      var c = e.closest('td,th');
      while (c && c.closest('table') !== t) c = c.parentElement.closest('td,th');
      return c;
    }
    function place(t, pairs, ev) {
      var lead = [], taken = [], units = [], rest = [];
      pairs.forEach(function (p) { /* a label alone in its cell goes with the cell of its field */
        if (!t.contains(p.l) || !t.contains(p.f)) return;
        var a = cellIn(t, p.l), b = cellIn(t, p.f);
        if (!a || !b || a === b || taken.indexOf(a) >= 0 || ev.some(function (e) { return e !== p.l && a.contains(e); })) return;
        if (tick(p.f) && p.l.getBoundingClientRect().left > p.f.getBoundingClientRect().left) return; /* its label is on the right */
        taken.push(a); lead.push({ a: a, b: b });
      });
      flat(rowsOf(t).map(function (r) { return [].slice.call(r.cells); })).forEach(function (c) {
        if (taken.indexOf(c) >= 0) return;
        var cells = lead.filter(function (x) { return x.b === c; }).map(function (x) { return x.a; }).concat(c);
        var u = cells.map(boxOf).reduce(join, null);
        if (u) { u.cells = cells; units.push(u); } else rest = rest.concat(cells);
      });
      return { t: t, cells: flat(reading(units).map(function (u) { return u.cells; })).concat(rest) };
    }

    /* ---------- can this page be stacked? ---------- */
    function fieldOf(d, l) {
      var f = l.getAttribute('for'), e = f && d.getElementById(f);
      if (e) return e;
      /* display-only fields: the label is in win0div<FIELD>lbl$n and the value in win0div<FIELD>$n */
      var b = l.closest('[id^="win0div"]'), m = b && /^(win0div.+)lbl(\$\d+)?$/.exec(b.id);
      return m ? d.getElementById(m[1] + (m[2] || '')) : null;
    }
    function analyse(d) { /* reads positions: call it with psx-measure on */
      var page = d.getElementById('win0divPAGECONTAINER');
      if (!page) return { page: null, grids: [], labels: 0, order: [], reasons: ['This page has no page container (for example a search page).'] };
      var G = grids(page), reasons = [], pairs = [], named = [];
      function inGrid(e) { return G.some(function (g) { return g.t.contains(e); }); }
      if (all(page, 'iframe,object,embed,canvas,svg,img[usemap],[contenteditable="true"],[class*="PSTREE"],[class*="PTTREE"]').some(seen)) {
        reasons.push('The page has a chart, tree, rich text editor or embedded content.');
      }
      all(page, 'label,span[class*="LABEL"]').forEach(function (l) {
        if (!txt(l) || txt(l) === '*' || inGrid(l) || !seen(l)) return; /* * marks a required field, beside its label */
        if (l.tagName === 'SPAN' && (l.closest('label,a') || !/^PS(EDITBOX|DROPDOWN|LONGEDIT)LABEL/.test(l.className))) return;
        var f = fieldOf(d, l);
        if (f && f.tagName === 'INPUT' && f.type === 'hidden') f = null;
        if (f && !f.contains(l) && !seen(f)) return; /* an empty display-only value, or a field PeopleSoft has hidden */
        if (!f || !page.contains(f)) { reasons.push('No field was found for the label "' + txt(l) + '".'); return; }
        named.push(f);
        if (!f.contains(l) && !l.contains(f)) pairs.push({ l: l, f: f });
      });
      var ev = all(page, 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="image"]),select,textarea').filter(function (e) { return !inGrid(e) && !inBar(e) && seen(e); });
      var bare = ev.filter(function (e) { return !e.closest('label') && !named.some(function (f) { return f.contains(e); }); });
      if (bare.length) reasons.push('Without a label: ' + bare.slice(0, 5).map(function (e) { return e.id || e.tagName.toLowerCase(); }).join(', ') + (bare.length > 5 ? ' and ' + (bare.length - 5) + ' more' : '') + '.');
      pairs.forEach(function (p) { if (ev.indexOf(p.l) < 0) ev.push(p.l); if (ev.indexOf(p.f) < 0) ev.push(p.f); });

      var order = all(page, 'table').filter(function (t) { return !inGrid(t) && !inBar(t); }).map(function (t) { return place(t, pairs, ev); });
      /* labels and fields in the order in which they will be shown */
      var shown = [];
      (function walk(e) {
        if (ev.indexOf(e) >= 0) shown.push(e);
        var o = e.tagName === 'TABLE' && order.filter(function (x) { return x.t === e; })[0];
        (o ? o.cells : [].slice.call(e.children)).forEach(walk);
      })(page);
      pairs.forEach(function (p) {
        var i = shown.indexOf(p.l);
        if (i < 0 || (shown[i + 1] !== p.f && !(tick(p.f) && shown[i - 1] === p.f))) reasons.push('The label "' + txt(p.l) + '" would not be directly before its field.');
      });
      if (!pairs.length && !G.length) reasons.push('No labelled fields or grids were found.');
      return { page: page, grids: G, labels: pairs.length, order: order, reasons: reasons };
    }

    /* ---------- add or remove the marks (nothing is measured here, so nothing is drawn in between) ---------- */
    var MARKS = ['psx-lay', 'psx-gap', 'psx-fld', 'psx-cards', 'psx-wide', 'psx-head', 'psx-card', 'psx-bar'];
    function clear(d) {
      d.documentElement.classList.remove('psx-reflow');
      all(d, MARKS.map(function (m) { return '.' + m; }).join(',')).forEach(function (e) {
        MARKS.forEach(function (m) { e.classList.remove(m); });
        if (!e.className) e.removeAttribute('class');
      });
      all(d, '[data-psx-label]').forEach(function (e) { e.removeAttribute('data-psx-label'); });
      all(d, '[style*="--psx-o"]').forEach(function (e) { e.style.removeProperty('--psx-o'); if (!e.getAttribute('style')) e.removeAttribute('style'); });
    }
    function mark(d, a) {
      a.order.forEach(function (o) {
        o.t.classList.add('psx-lay');
        o.cells.forEach(function (c, i) {
          c.style.setProperty('--psx-o', String(i + 1));
          if (!txt(c) && !c.querySelector('[id],input,select,textarea,button,a')) c.classList.add('psx-gap');
        });
      });
      all(a.page, 'input[type="text"],input:not([type]),select').forEach(function (e) {
        var p = e.parentElement;
        if (p.tagName === 'DIV' && [].some.call(p.children, function (x) { return x.tagName === 'A'; })) p.classList.add('psx-fld');
      });
      a.grids.forEach(function (g) {
        g.t.classList.add(g.cards ? 'psx-cards' : 'psx-wide');
        if (!g.cards) return;
        var names = [].map.call(g.head[0].cells, txt);
        g.head[0].classList.add('psx-head');
        g.data.forEach(function (r) {
          r.classList.add('psx-card');
          [].forEach.call(r.cells, function (c, i) { if (names[i]) c.setAttribute('data-psx-label', names[i]); });
        });
      });
      all(d, '#win0divPSTOOLBAR table').forEach(function (t) { t.classList.add('psx-bar'); });
      d.documentElement.classList.add('psx-reflow');
    }

    /* ---------- phone: give the frame the phone's real width, at the same scale as the PSX bar ---------- */
    var Z = CFG.phoneZoom > 1 ? CFG.phoneZoom : 1, fitStyle = null, native = false, ready = false;
    function fit() {
      if (Z === 1) return;
      if (!fitStyle) { fitStyle = document.createElement('style'); fitStyle.id = 'psx-reflow-frame'; document.head.appendChild(fitStyle); }
      var css = ready && !native ? 'html body #ptifrmtgtframe{width:calc(100vw / ' + Z + ')!important;height:calc((100vh - ' + 56 * Z + 'px) / ' + Z + ')!important;transform:scale(' + Z + ')!important;transform-origin:0 0!important}' : '';
      if (fitStyle.textContent !== css) fitStyle.textContent = css;
    }
    var shellNative = A.shellNative;
    A.shellNative = function (on) { shellNative(on); native = !!on; fit(); };

    function listed(d) {
      if (LIST === true) return true;
      var u = /\/ps[pc]\//.test(d.URL) ? d.URL : location.href;
      return [].concat(LIST).some(function (x) { return x && u.indexOf(x) >= 0; });
    }
    function result(d, r) { d._psxReflow = window.__PSX_REFLOW__ = r; }
    function apply(d) {
      if (!d.defaultView || !d.body || d.readyState === 'loading') return;
      var w = d.defaultView, h = d.documentElement, x = w.scrollX, y = w.scrollY, a;
      if (!d.getElementById('psx-reflow-css')) { var s = d.createElement('style'); s.id = 'psx-reflow-css'; s.textContent = CSS; d.head.appendChild(s); }
      /* the normal layout is on only while the positions are read; it is never drawn */
      h.classList.remove('psx-reflow'); h.classList.add('psx-measure');
      try { a = analyse(d); } finally { h.classList.remove('psx-measure'); }
      ready = !a.reasons.length;
      clear(d);
      if (ready) mark(d, a);
      fit();
      if (w.scrollX !== x || w.scrollY !== y) w.scrollTo(x, y);
      result(d, {
        status: ready ? 'ready' : 'kept', reasons: a.reasons, labels: a.labels,
        cardGrids: a.grids.filter(function (g) { return g.cards; }).length, scrollGrids: a.grids.filter(function (g) { return !g.cards; }).length
      });
    }
    A.onDoc(function (d, kind) {
      if (kind !== 'page' || d._psxReflowOn) return; d._psxReflowOn = true;
      if (!listed(d)) { ready = false; fit(); return; }
      var t = null;
      function later() {
        if (t) return;
        t = setTimeout(function () {
          t = null;
          try { apply(d); } catch (e) { clear(d); ready = false; fit(); result(d, { status: 'kept', reasons: ['Error: ' + (e && e.message)] }); }
        }, 30);
      }
      if (window.MutationObserver) new MutationObserver(later).observe(d.documentElement, { childList: true, subtree: true });
      d.addEventListener('DOMContentLoaded', later);
      later();
    });
  }
  boot();
})();
