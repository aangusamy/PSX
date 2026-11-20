/* psx-tours.js : page tours on classic pages, and a builder for them. Loads after psx-shell.js.
   A tour is a list of steps; each step points at an element of the page (by its id: PeopleSoft ids such as
   DEPT_TBL_EFFDT$0 do not change between users) and has a short text. Tours are kept in PSX_CONFIG_JS:
     tours: { 'SETUP_HRMS.DEPARTMENT_TBL.GBL': { title: '...', auto: 'once', steps: [ { el: 'DEPT_TBL_EFFDT$0', text: '...' } ] } }
   The key is the component from the page address, optionally ':' and the page name (pt_pageinfo) for one page only.
   Users: a "Tour" button in the banner where a tour exists; auto: 'once' starts it the first time a user opens the page
   (remembered in the browser). Each step lights up its element and shows the text with Back / Next.
   Builder: Ctrl+K "Tour builder". Click elements of the page to add steps, type the texts, order them, preview.
   The draft is kept in this browser and already plays here, so it can be tried before it is published. "Copy for
   PSX_CONFIG_JS" gives the text to paste into the tours part of PSX_CONFIG_JS. Nothing is written to PeopleSoft. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    if (!A.bannerActions || !A.frameDoc || !A.onDoc) return setTimeout(boot, 80);
    if (window.__PSX_TOURS__) return; window.__PSX_TOURS__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.tours === false) return;
    var TOURS = (CFG.tours && typeof CFG.tours === 'object') ? CFG.tours : {};
    var root = A.root, esc = A.esc;
    function $(id) { return root.getElementById(id); }
    var app = $('app'), frame = document.getElementById('ptifrmtgtframe');
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\//.exec(location.pathname) || [0, 'ps'];
    var SEEN = 'psx-tour-seen:' + PSM[1] + ':', DRAFT = 'psx-tour-draft:' + PSM[1] + ':';
    var ICO = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>';

    var st = document.createElement('style');
    st.textContent = [
      '.tspot{position:fixed;z-index:58;border-radius:8px;box-shadow:0 0 0 3px var(--accent),0 0 0 9999px rgba(8,18,48,.42);pointer-events:none;transition:all .18s ease;display:none}.tspot.on{display:block}',
      '.tcard{position:fixed;z-index:59;width:330px;background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:0 22px 50px -14px rgba(8,22,66,.5);padding:14px 16px 12px;display:none}.tcard.on{display:block}',
      '.tcard small{display:block;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--accent-ink);margin-bottom:4px}',
      '.tcard h4{margin:0 0 4px;font-size:14.5px;font-weight:720;color:var(--ink)}.tcard p{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:var(--ink2);white-space:pre-wrap}',
      '.tcard .tcb{display:flex;align-items:center;gap:6px}.tcard .tcb>span{flex:1}.tcard button{height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--line);font-size:12.5px;font-weight:650;color:var(--ink2)}.tcard button.pri{background:var(--accent);border-color:var(--accent);color:#fff}.tcard button.lnk{border-color:transparent;color:var(--muted);padding:0 4px}.tcard button.lnk:hover{text-decoration:underline}',
      '.tcard .miss{font-size:12px;color:#8A5A00;background:#FFF4DB;border-radius:7px;padding:5px 8px;margin:-4px 0 10px}',
      '.tbld{position:fixed;right:20px;bottom:20px;z-index:57;width:360px;max-height:calc(100vh - 200px);background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:0 22px 50px -14px rgba(8,22,66,.45);display:none;flex-direction:column;overflow:hidden}.tbld.on{display:flex}',
      '.tbh{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--line2);flex:none}.tbh b{font-size:14px;font-weight:720}.tbh svg{width:18px;height:18px;color:var(--accent);fill:none;stroke:currentColor;stroke-width:1.8}.tbh .x{margin-left:auto;width:28px;height:28px;border-radius:7px;color:var(--muted)}.tbh .x:hover{background:var(--hover)}',
      '.tbb{overflow:auto;flex:1;padding:10px 14px}.tbb label{display:block;font-size:11.5px;font-weight:650;color:var(--muted);margin:6px 0 3px}',
      '.tbb input[type=text],.tbb textarea{box-sizing:border-box;width:100%;border:1px solid var(--line);border-radius:8px;padding:6px 9px;font-family:inherit;font-size:13px;color:var(--ink);background:var(--surface);outline:none}.tbb textarea{min-height:52px;resize:vertical}.tbb input:focus,.tbb textarea:focus{border-color:var(--accent)}',
      '.tbs{border:1px solid var(--line2);border-radius:10px;padding:8px 9px;margin:8px 0}.tbs .r{display:flex;align-items:center;gap:6px;margin-bottom:5px}.tbs .r b{font-size:12px;color:var(--accent-ink)}.tbs .r code{flex:1;font-size:11px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.tbs .r button{width:24px;height:24px;border-radius:6px;color:var(--muted);font-size:13px}.tbs .r button:hover{background:var(--hover);color:var(--ink)}',
      '.tbf{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px;border-top:1px solid var(--line2);flex:none}.tbf button{height:30px;padding:0 11px;border-radius:8px;border:1px solid var(--line);font-size:12.5px;font-weight:650;color:var(--ink2)}.tbf button.pri{background:var(--accent);border-color:var(--accent);color:#fff}.tbf button.on{background:var(--accent-soft);border-color:var(--accent);color:var(--accent-ink)}',
      '.tbn{font-size:12px;color:var(--muted);margin:6px 0 2px}.tbck{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ink2);margin-top:8px}',
      '.thov{position:fixed;z-index:56;pointer-events:none;border:2px dashed var(--accent);border-radius:6px;background:rgba(37,99,235,.08);display:none}.thov.on{display:block}',
      '.thov span{position:absolute;left:-2px;top:-22px;background:var(--accent);color:#fff;font-size:11px;font-weight:650;padding:2px 7px;border-radius:5px;white-space:nowrap}'
    ].join('\n');
    root.appendChild(st);
    function mk(cls, tag) { var e = document.createElement(tag || 'div'); e.className = cls; app.appendChild(e); return e; }
    var spot = mk('tspot'), card = mk('tcard hit'), bld = mk('tbld hit'), hov = mk('thov');
    card.setAttribute('role', 'dialog');

    /* ---------- which tour belongs to this page ---------- */
    function where() {
      var d = A.frameDoc(); if (!d || !d.location) return null;
      var m = /\/c\/([^?#]+)/.exec(d.location.pathname); if (!m) return null;
      var pi = d.getElementById('pt_pageinfo_win0');
      return { comp: decodeURIComponent(m[1]).toUpperCase(), page: pi ? (pi.getAttribute('page') || pi.getAttribute('Page') || '').toUpperCase() : '' };
    }
    function loadDraft(comp) { try { return JSON.parse(localStorage.getItem(DRAFT + comp) || 'null'); } catch (e) { return null; } }
    function tourFor(w) {
      if (!w) return null;
      var dr = loadDraft(w.comp); if (dr && dr.steps && dr.steps.length) return { key: w.comp, t: dr, draft: true };
      var k = w.page && TOURS[w.comp + ':' + w.page] ? w.comp + ':' + w.page : TOURS[w.comp] ? w.comp : null;
      return k && TOURS[k] && TOURS[k].steps && TOURS[k].steps.length ? { key: k, t: TOURS[k] } : null;
    }
    function sig(t) { var s = JSON.stringify(t.steps) + (t.title || ''), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

    /* ---------- player ---------- */
    var P = null;
    function elOf(d, id) { if (!d || !id) return null; var e = d.getElementById(id); if (!e) return null; var r = e.getBoundingClientRect(); return r.width || r.height ? e : (e.closest('[id^="win0div"]') || e); }
    function place() {
      if (!P) return;
      var s = P.t.steps[P.i], d = A.frameDoc(), e = elOf(d, s.el), fr = frame.getBoundingClientRect();
      var miss = s.el && !e, cw = 330;
      if (e) {
        var r = e.getBoundingClientRect(), x = fr.left + r.left - 6, y = fr.top + r.top - 6, w = r.width + 12, h = r.height + 12;
        spot.style.left = x + 'px'; spot.style.top = y + 'px'; spot.style.width = w + 'px'; spot.style.height = h + 'px'; spot.classList.add('on');
        var below = y + h + 12, ch = card.offsetHeight || 170;
        card.style.top = (below + ch < window.innerHeight - 10 ? below : Math.max(10, y - ch - 12)) + 'px';
        card.style.left = Math.max(10, Math.min(x, window.innerWidth - cw - 10)) + 'px';
      } else {
        spot.classList.remove('on');
        card.style.top = Math.max(80, window.innerHeight / 2 - 100) + 'px'; card.style.left = (window.innerWidth / 2 - cw / 2) + 'px';
      }
      card.querySelector('.miss') && (card.querySelector('.miss').style.display = miss ? 'block' : 'none');
    }
    function drawCard() {
      var t = P.t, n = t.steps.length, s = t.steps[P.i], last = P.i === n - 1;
      card.innerHTML = '<small>' + esc(t.title || 'Tour') + (P.draft ? ' · draft, only in your browser' : '') + '</small>' + (s.title ? '<h4>' + esc(s.title) + '</h4>' : '') +
        '<p>' + esc(s.text || '') + '</p><div class="miss" style="display:none">This part is not on the screen now (another tab or section).</div>' +
        '<div class="tcb"><button class="lnk" data-tp="end">' + (last ? '' : 'Skip tour') + '</button><span></span>' + (P.i ? '<button data-tp="back">Back</button>' : '') +
        '<button class="pri" data-tp="next">' + (last ? 'Done' : 'Next') + ' <span style="opacity:.7;font-weight:500">' + (P.i + 1) + '/' + n + '</span></button></div>';
      card.classList.add('on');
    }
    function show(i) {
      P.i = i; var s = P.t.steps[i], d = A.frameDoc(), e = elOf(d, s.el);
      if (e) try { e.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (x) { try { e.scrollIntoView(); } catch (y) { } }
      drawCard(); place(); setTimeout(place, 60);
    }
    function play(found) {
      if (!found) return;
      stopPick(); P = { t: found.t, key: found.key, draft: !!found.draft, i: 0 }; show(0);
      try { localStorage.setItem(SEEN + found.key, sig(found.t)); } catch (e) { }
    }
    function end() { P = null; spot.classList.remove('on'); card.classList.remove('on'); }
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tp]'); if (!b || !P) return;
      var a = b.getAttribute('data-tp');
      if (a === 'end') return end();
      if (a === 'back') return show(Math.max(0, P.i - 1));
      if (a === 'next') return P.i >= P.t.steps.length - 1 ? end() : show(P.i + 1);
    });
    document.addEventListener('keydown', function (e) {
      if (!P) return;
      if (e.key === 'Escape') end(); else if (e.key === 'ArrowRight') { if (P.i < P.t.steps.length - 1) show(P.i + 1); } else if (e.key === 'ArrowLeft') { if (P.i) show(P.i - 1); }
    }, true);
    window.addEventListener('resize', function () { place(); if (B) markHover(null); });
    var watched = null;
    function watchScroll(d) { if (!d || d === watched) return; watched = d; try { d.addEventListener('scroll', function () { place(); }, true); d.defaultView.addEventListener('scroll', function () { place(); }); } catch (e) { } }

    /* auto-start once; new page in the frame ends a running tour */
    A.onDoc(function (d, kind) {
      if (kind !== 'page') return;
      watchScroll(d);
      if (P) end();
      if (B) { B.where = where(); drawBld(); }
      if (A.refreshBanner) setTimeout(A.refreshBanner, 50);
      setTimeout(function () {
        var f = tourFor(where()); if (!f || f.t.auto !== 'once' || P || B) return;
        var seen = ''; try { seen = localStorage.getItem(SEEN + f.key) || ''; } catch (e) { }
        if (seen !== sig(f.t)) play(f);
      }, 900);
    });

    /* ---------- builder ---------- */
    var B = null;
    function openBld() {
      end(); var w = where(); if (!w) return;
      var dr = loadDraft(w.comp), pub = TOURS[w.comp];
      var title = (root.querySelector('#pbn h1') || {}).textContent || w.comp;
      B = { where: w, t: dr || (pub ? JSON.parse(JSON.stringify(pub)) : { title: title, auto: 'once', steps: [] }), picking: false };
      bld.classList.add('on'); drawBld();
    }
    function saveDraft() { if (!B) return; try { if (B.t.steps.length) localStorage.setItem(DRAFT + B.where.comp, JSON.stringify(B.t)); else localStorage.removeItem(DRAFT + B.where.comp); } catch (e) { } if (A.refreshBanner) A.refreshBanner(); }
    function drawBld() {
      if (!B) return;
      var t = B.t;
      bld.innerHTML = '<div class="tbh">' + ICO + '<b>Tour builder</b><button class="x" data-tb="close" title="Close the builder (the draft stays in this browser)">✕</button></div><div class="tbb">' +
        '<div class="tbn">Page: <b>' + esc(B.where.comp) + '</b></div>' +
        '<label>Tour title</label><input type="text" data-tf="title" value="' + esc(t.title || '') + '">' +
        '<label class="tbck"><input type="checkbox" data-tf="auto"' + (t.auto === 'once' ? ' checked' : '') + '> Start by itself the first time a user opens this page</label>' +
        (t.steps.length ? t.steps.map(function (s, i) {
          return '<div class="tbs"><div class="r"><b>' + (i + 1) + '</b><code title="' + esc(s.el || 'no element: card in the middle') + '">' + esc(s.el || '(no element)') + '</code>' +
            '<button data-tb="up" data-i="' + i + '" title="Move up">↑</button><button data-tb="down" data-i="' + i + '" title="Move down">↓</button><button data-tb="show" data-i="' + i + '" title="Show this step">▶</button><button data-tb="del" data-i="' + i + '" title="Delete step">✕</button></div>' +
            '<input type="text" data-tf="stitle" data-i="' + i + '" placeholder="Heading (optional)" value="' + esc(s.title || '') + '" style="margin-bottom:4px">' +
            '<textarea data-tf="text" data-i="' + i + '" placeholder="What should the user know here?">' + esc(s.text || '') + '</textarea></div>';
        }).join('') : '<div class="tbn">No steps yet. Press <b>Pick element</b>, then click a field or button on the page.</div>') +
        '</div><div class="tbf"><button data-tb="pick"' + (B.picking ? ' class="on"' : '') + '>' + (B.picking ? 'Click an element… (Esc)' : '+ Pick element') + '</button><button data-tb="note" title="A step without an element: a card in the middle">+ Text step</button>' +
        (t.steps.length ? '<button data-tb="play">Preview</button><button class="pri" data-tb="copy">Copy for PSX_CONFIG_JS</button><button data-tb="discard" title="Delete the draft from this browser">Discard draft</button>' : '') + '</div>';
    }
    function stopPick() { if (B) B.picking = false; markHover(null); }
    function labelFor(d, e) {
      var id = e.id, l = id && (d.querySelector('label[for="' + id + '"]') || d.getElementById('win0div' + id + 'lbl'));
      var t = (l ? l.textContent : (e.value && e.type === 'button' ? e.value : e.textContent || e.title || '')).replace(/\s+/g, ' ').replace(/[:*]/g, '').trim();
      return t.slice(0, 60);
    }
    function pickable(e) { var x = e; while (x && x.nodeType === 1) { if (x.id && x.id !== 'win0' && !/^(PT_|pt_|win0divPSPAGECONTAINER|win0divPAGECONTAINER|ACE_width)/.test(x.id) && x.tagName !== 'FORM' && x.tagName !== 'BODY') return x; x = x.parentElement; } return null; }
    function markHover(e) {
      if (!e) return hov.classList.remove('on');
      var d = A.frameDoc(), r = e.getBoundingClientRect(), fr = frame.getBoundingClientRect();
      hov.style.left = (fr.left + r.left - 3) + 'px'; hov.style.top = (fr.top + r.top - 3) + 'px'; hov.style.width = (r.width + 6) + 'px'; hov.style.height = (r.height + 6) + 'px';
      hov.innerHTML = '<span>' + esc(labelFor(d, e) || e.id) + '</span>'; hov.classList.add('on');
    }
    var hooked = null;
    function hookFrame() {
      var d = A.frameDoc(); if (!d || d === hooked) return; hooked = d;
      d.addEventListener('mousemove', function (e) { if (B && B.picking) markHover(pickable(e.target)); }, true);
      d.addEventListener('click', function (e) {
        if (!B || !B.picking) return;
        var el = pickable(e.target); e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        if (!el) return;
        var lab = labelFor(d, el);
        B.t.steps.push({ el: el.id, title: lab, text: '' }); stopPick(); saveDraft(); drawBld();
        var ta = bld.querySelectorAll('textarea'); if (ta.length) ta[ta.length - 1].focus();
      }, true);
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && B && B.picking) { stopPick(); drawBld(); } }, true);
    }
    bld.addEventListener('input', function (e) {
      var f = e.target.getAttribute('data-tf'); if (!f || !B) return;
      var i = +e.target.getAttribute('data-i');
      if (f === 'title') B.t.title = e.target.value;
      else if (f === 'auto') B.t.auto = e.target.checked ? 'once' : '';
      else if (f === 'text') B.t.steps[i].text = e.target.value;
      else if (f === 'stitle') B.t.steps[i].title = e.target.value;
      saveDraft();
    });
    bld.addEventListener('change', function (e) { if (e.target.getAttribute('data-tf') === 'auto' && B) { B.t.auto = e.target.checked ? 'once' : ''; saveDraft(); } });
    bld.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tb]'); if (!b || !B) return;
      var a = b.getAttribute('data-tb'), i = +b.getAttribute('data-i'), s = B.t.steps;
      if (a === 'close') { stopPick(); bld.classList.remove('on'); B = null; return; }
      if (a === 'pick') { B.picking = !B.picking; if (B.picking) hookFrame(); else markHover(null); return drawBld(); }
      if (a === 'note') { s.push({ el: '', title: '', text: '' }); saveDraft(); return drawBld(); }
      if (a === 'up' && i > 0) { s.splice(i - 1, 0, s.splice(i, 1)[0]); saveDraft(); return drawBld(); }
      if (a === 'down' && i < s.length - 1) { s.splice(i + 1, 0, s.splice(i, 1)[0]); saveDraft(); return drawBld(); }
      if (a === 'del') { s.splice(i, 1); saveDraft(); return drawBld(); }
      if (a === 'show') { P = { t: B.t, key: B.where.comp, draft: true, i: 0 }; return show(i); }
      if (a === 'play') { P = { t: B.t, key: B.where.comp, draft: true, i: 0 }; return show(0); }
      if (a === 'discard') { try { localStorage.removeItem(DRAFT + B.where.comp); } catch (x) { } var pub = TOURS[B.where.comp]; B.t = pub ? JSON.parse(JSON.stringify(pub)) : { title: B.t.title, auto: 'once', steps: [] }; if (A.refreshBanner) A.refreshBanner(); return drawBld(); }
      if (a === 'copy') {
        var txt = "    '" + B.where.comp + "': " + JSON.stringify({ title: B.t.title || '', auto: B.t.auto || '', steps: B.t.steps.map(function (x) { var o = { el: x.el || '', text: x.text || '' }; if (x.title) o.title = x.title; return o; }) }, null, 2).replace(/\n/g, '\n    ').split('/').join('\\/') + ','; /* every slash written as \/ : PeopleSoft's minifier must not see a double slash, also not in /// */
        copy(txt, b);
      }
    });
    function copy(s, btn) {
      function done() { var t = btn.textContent; btn.textContent = 'Copied: paste into tours: { } in PSX_CONFIG_JS'; setTimeout(function () { btn.textContent = t; }, 2600); }
      try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(done, fb); } catch (e) { }
      fb();
      function fb() { var t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { } t.remove(); }
    }
    A.tourText = function () { return B ? JSON.stringify(B.t) : ''; };

    A.bannerActions.push({ label: 'Tour', title: 'A short guided tour of this page', icon: ICO, when: function () { return !!tourFor(where()); }, run: function () { play(tourFor(where())); } });
    A.commands.push({ label: 'Show the tour of this page', sub: 'Guided tips for this page, when one exists', keywords: 'tour help guide tips walkthrough onboarding', icon: ICO, run: function () { var f = tourFor(where()); if (f) play(f); } });
    if (CFG.tourBuilder !== false) A.commands.push({ label: 'Tour builder', sub: 'Make a guided tour for this page (for admins)', keywords: 'tour builder create guide tips walkthrough onboarding admin', icon: ICO, run: openBld });
    if (A.refreshBanner) A.refreshBanner();
    A.playTour = function () { play(tourFor(where())); }; A.openTourBuilder = openBld;
  }
  boot();
})();
