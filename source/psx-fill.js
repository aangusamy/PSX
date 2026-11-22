/* psx-fill.js : "Fill from text" on classic pages. Loads after psx-shell.js.
   The user pastes an email, a note or a list ("Effective Date: Dec 1, 2026", "Status - Inactive"). Each line is matched to
   an editable field of the page by its label; dates and drop-down values are converted to what the field expects. A
   preview lists field, current value and new value; only ticked rows are filled, one field at a time, the way typing
   would (PeopleSoft's own change handling runs). Save is never pressed: the user reviews and saves.
   Optional: with fillEndpoint set in PSX_CONFIG_JS, the pasted text and the field labels are sent to that service (for
   example an AI model behind your own API) and its answer is shown in the same preview. Off unless configured. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    if (!A.bannerActions || !A.frameDoc) return setTimeout(boot, 80);
    if (window.__PSX_FILL__) return; window.__PSX_FILL__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.fillFromText === false) return;
    var root = A.root, esc = A.esc, ICON = A.ICON;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var ICO = '<svg viewBox="0 0 24 24"><path d="M5 4.5h9l5 5v10H5zM14 4.5v5h5M8.5 13.5h7M8.5 16.5h4.5"/><path d="M17.5 2.5v3M16 4h3"/></svg>';

    var st = document.createElement('style');
    st.textContent = [
      '.ff{top:64px;left:50%;transform:translateX(-50%);width:min(860px,calc(100vw - 32px));max-height:calc(100vh - 84px);display:none;flex-direction:column;overflow:hidden;z-index:46}.ff.on{display:flex}',
      '.ffh{display:flex;align-items:center;gap:10px;padding:16px 20px 12px;border-bottom:1px solid var(--line2)}.ffh h2{margin:0;font-size:18px;font-weight:740;display:flex;gap:9px;align-items:center}.ffh h2 svg{width:20px;height:20px;color:var(--accent)}',
      '.ffh small{color:var(--muted);font-size:12.5px}.ffh .x{margin-left:auto;width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:var(--muted)}.ffh .x:hover{background:var(--hover)}',
      '.ffb{padding:14px 20px;overflow:auto;flex:1}',
      '.ffb textarea{width:100%;min-height:150px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:13.5px;line-height:1.5;font-family:inherit;color:var(--ink);background:var(--surface);resize:vertical;outline:none}.ffb textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}',
      '.ffn{font-size:12.5px;color:var(--muted);margin:8px 0 0}',
      '.fft{width:100%;border-collapse:separate;border-spacing:0;font-size:13px;margin-top:4px}',
      '.fft th{text-align:left;font-size:11.5px;font-weight:680;color:var(--muted);padding:7px 8px;border-bottom:1px solid var(--line);background:var(--surface2,#FAFBFC)}',
      '.fft td{padding:7px 8px;border-bottom:1px solid var(--line2);color:var(--ink2);vertical-align:top}.fft td b{color:var(--ink);font-weight:650}.fft td.new{color:var(--accent-ink);font-weight:650}',
      '.fft td em{display:block;font-style:normal;font-size:11.5px;color:var(--muted)}.fft input[type=checkbox]{accent-color:var(--accent);width:15px;height:15px}',
      '.ffu{margin-top:12px;font-size:12.5px;color:var(--muted)}.ffu b{color:var(--ink2)}',
      '.fff{display:flex;align-items:center;gap:8px;padding:12px 20px;border-top:1px solid var(--line2)}.fff span{font-size:12.5px;color:var(--muted)}',
      '.ffbtn{height:34px;padding:0 16px;border-radius:9px;border:1px solid var(--line);font-weight:650;font-size:13px;color:var(--ink2);background:var(--surface)}.ffbtn:hover{border-color:var(--accent);color:var(--accent-ink)}',
      '.fftoast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#131920;color:#fff;padding:11px 18px;border-radius:11px;font-size:13px;font-weight:600;box-shadow:0 14px 34px -10px rgba(0,0,0,.45);z-index:60;pointer-events:none}',
      '.ffbtn.pri{background:var(--accent);border-color:var(--accent);color:#fff;margin-left:auto}.ffbtn.pri:hover{filter:brightness(.93);color:#fff}.ffbtn[disabled]{opacity:.5;cursor:default}'
    ].join('\n');
    root.appendChild(st);
    var box = document.createElement('div'); box.className = 'pop ff'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Fill from text');
    app.appendChild(box);

    /* ---------- the page's editable fields ---------- */
    function clean(s) { return String(s || '').replace(/\u00a0/g, ' ').replace(/^[\s*]+|[\s:*]+$/g, '').replace(/\s+/g, ' '); }
    function norm(s) { return clean(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
    function visible(e) { return !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length); }
    function labelOf(d, e) {
      var l = e.id && d.querySelector('label[for="' + e.id.replace(/(["\\])/g, '\\$1') + '"]');
      var t = clean(l ? l.textContent : '') || clean(e.getAttribute('aria-label')) || clean(e.title);
      return t;
    }
    function fields() {
      var d = A.frameDoc(); if (!d || !d.body) return [];
      return [].filter.call(d.querySelectorAll('input[type=text],input:not([type]),select,textarea'), function (e) {
        return e.id && visible(e) && !e.disabled && !e.readOnly && !/^#|ICSearch|SRCH_BTN/.test(e.id);
      }).map(function (e) {
        var label = labelOf(d, e), kind = e.tagName === 'SELECT' ? 'select' : e.tagName === 'TEXTAREA' ? 'text' : (/date/i.test(label) || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(e.value) ? 'date' : 'text');
        return { el: e, id: e.id, label: label, key: norm(label), kind: kind, value: kind === 'select' ? (e.options[e.selectedIndex] || {}).text || '' : e.value, max: e.maxLength > 0 ? e.maxLength : 0 };
      }).filter(function (f) { return f.label; });
    }

    /* ---------- reading the pasted text ---------- */
    var SYN = { dept: 'department', mgr: 'manager', eff: 'effective', dt: 'date', desc: 'description', descr: 'description', loc: 'location', addr: 'address', num: 'number', no: 'number', id: 'id', supv: 'supervisor', comp: 'company', bu: 'business unit', short: 'short' };
    function words(s) { return norm(s).split(' ').filter(Boolean).map(function (w) { return SYN[w] || w; }).join(' ').split(' '); }
    function pairs(text) {
      var out = [];
      String(text || '').split(/\r?\n/).forEach(function (line) {
        var m = /^\s*[-•*]?\s*([^:=\t]{2,60}?)\s*(?::|=|\t|\s[-–]\s)\s*(.+?)\s*$/.exec(line);
        if (m && /[a-z]/i.test(m[1])) out.push({ key: m[1], value: m[2] });
      });
      return out;
    }
    function score(keyWords, f) {
      var fw = words(f.label); if (!fw.length) return 0;
      if (keyWords.join(' ') === fw.join(' ')) return 1;
      var hit = keyWords.filter(function (w) { return fw.indexOf(w) >= 0; }).length;
      if (!hit) return 0;
      var s = hit / Math.max(fw.length, keyWords.length);
      return hit === fw.length && hit === keyWords.length ? 1 : s;
    }
    var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function toDate(v) {
      var s = String(v).trim(), m, y, mo, d;
      if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(s))) { mo = +m[1]; d = +m[2]; y = +m[3]; }
      else if ((m = /^([a-z]{3})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/i.exec(s))) { mo = MON[m[1].toLowerCase()]; d = +m[2]; y = +m[3]; }
      else if ((m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3})[a-z]*\.?,?\s+(\d{4})$/i.exec(s))) { d = +m[1]; mo = MON[m[2].toLowerCase()]; y = +m[3]; }
      else return null;
      if (y < 100) y += 2000;
      if (!mo || mo > 12 || !d || d > 31) return null;
      return pad(mo) + '/' + pad(d) + '/' + y; /* PeopleSoft US date format (MM/DD/YYYY) */
    }
    function toOption(f, v) {
      var o = [].slice.call(f.el.options), n = norm(v), hit = o.filter(function (x) { return norm(x.text) === n || norm(x.value) === n; })[0] ||
        o.filter(function (x) { return n && norm(x.text).indexOf(n) === 0; })[0] || o.filter(function (x) { return n && n.length > 2 && norm(x.text).indexOf(n) >= 0; })[0];
      return hit || null;
    }
    function plan(text) {
      var fs = fields(), used = {}, rows = [], unmatched = [];
      pairs(text).forEach(function (p) {
        var kw = words(p.key), best = null, bs = 0;
        fs.forEach(function (f) { if (used[f.id]) return; var s = score(kw, f); if (s > bs) { bs = s; best = f; } });
        if (!best || bs < 0.5) { unmatched.push(p.key); return; }
        var nv = p.value, show = p.value, opt = null, note = '';
        if (best.kind === 'date') { nv = toDate(p.value); if (!nv) { unmatched.push(p.key + ' (date not understood)'); return; } show = nv; }
        else if (best.kind === 'select') { opt = toOption(best, p.value); if (!opt) { unmatched.push(p.key + ' ("' + p.value + '" is not a choice)'); return; } nv = opt.value; show = opt.text; }
        else if (best.max && nv.length > best.max) { nv = nv.slice(0, best.max); show = nv; note = 'shortened to ' + best.max + ' characters'; }
        used[best.id] = 1;
        rows.push({ f: best, value: nv, show: show, note: note, same: (best.kind === 'select' ? best.el.value === nv : best.el.value === nv), from: p.key });
      });
      return { rows: rows, unmatched: unmatched, fieldCount: fs.length };
    }

    /* ---------- optional service (fillEndpoint) ---------- */
    function viaService(text) {
      var fs = fields();
      return fetch(CFG.fillEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: text, page: document.title, fields: fs.map(function (f) { return { id: f.id, label: f.label, type: f.kind, value: f.value, options: f.kind === 'select' ? [].map.call(f.el.options, function (o) { return o.text; }) : undefined }; }) }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          var byId = {}; fs.forEach(function (f) { byId[f.id] = f; });
          var rows = [];
          Object.keys(j.values || {}).forEach(function (id) {
            var f = byId[id]; if (!f) return;
            var v = String(j.values[id]), nv = v, show = v;
            if (f.kind === 'date') { nv = toDate(v) || v; show = nv; }
            if (f.kind === 'select') { var o = toOption(f, v); if (!o) return; nv = o.value; show = o.text; }
            rows.push({ f: f, value: nv, show: show, note: 'suggested', same: f.el.value === nv, from: f.label });
          });
          return { rows: rows, unmatched: [], fieldCount: fs.length };
        });
    }

    /* ---------- filling ---------- */
    function idle(d) { /* PeopleSoft shows its "processing" indicator while it talks to the server */
      return new Promise(function (res) {
        var n = 0; (function w() {
          var w = d.defaultView, p = d.getElementById('WAIT_win0');
          var busy = (w && typeof w.isLoaderInProcess === 'function' && w.isLoaderInProcess()) || (p && getComputedStyle(p).visibility !== 'hidden' && visible(p));
          if (!busy || ++n > 60) return res(); setTimeout(w, 100);
        })();
      });
    }
    function fire(e, type) { e.dispatchEvent(new (e.ownerDocument.defaultView.Event)(type, { bubbles: true })); }
    function current(d, r) { var e = d.getElementById(r.f.id); return e ? e.value : null; }
    function applyChecked(rows) { /* fill, then check that PeopleSoft kept every value; one more try for any it changed back */
      var d = A.frameDoc();
      return apply(rows).then(function (o) {
        if (o.stop) return o;
        return new Promise(function (r) { setTimeout(r, 700); }).then(function () { return idle(A.frameDoc()); }).then(function () {
          d = A.frameDoc();
          var lost = rows.filter(function (x) { return current(d, x) !== x.value; });
          if (!lost.length) return o;
          return apply(lost).then(function (o2) {
            if (o2.stop) return { done: o.done, stop: o2.stop, msg: o2.msg };
            return new Promise(function (r) { setTimeout(r, 700); }).then(function () {
              d = A.frameDoc();
              var still = lost.filter(function (x) { return current(d, x) !== x.value; });
              return { done: o.done - still.length, notKept: still.map(function (x) { return x.f.label; }) };
            });
          });
        });
      });
    }
    function apply(rows) {
      var d = A.frameDoc(), done = 0, i = 0;
      return new Promise(function (res) {
        (function next() {
          if (i >= rows.length) return res({ done: done });
          var r = rows[i++], e = d.getElementById(r.f.id) || r.f.el;
          if (!e) return next();
          try { e.focus(); } catch (x) { }
          e.value = r.value; fire(e, 'input'); fire(e, 'change');
          try { e.blur(); } catch (x) { }
          e.style.outline = '2px solid ' + (getComputedStyle(app).getPropertyValue('--accent') || '#1557D6'); e.style.outlineOffset = '1px';
          (function (el) { setTimeout(function () { el.style.outline = ''; el.style.outlineOffset = ''; }, 6000); })(e);
          done++;
          setTimeout(function () {
            idle(d).then(function () { /* PeopleSoft answered with a message box (a rule on that field): stop here so the user can read it */
              var m = document.querySelector('#pt_modals #alertmsg');
              if (m && visible(m)) return res({ done: done, stop: r.f.label, msg: (m.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140) });
              next();
            });
          }, 350);
        })();
      });
    }

    function toast(msg) { var t = document.createElement('div'); t.className = 'fftoast'; t.textContent = msg; app.appendChild(t); setTimeout(function () { t.remove(); }, 5000); }

    /* ---------- dialog ---------- */
    var S = { text: '', result: null, busy: false, msg: '' };
    function render() {
      var r = S.result, h = '<div class="ffh"><h2>' + ICO + 'Fill from text</h2><small>' + esc(document.title || '') + '</small><button class="x" data-ff="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="ffb">';
      if (!r) {
        h += '<textarea id="fft" placeholder="Paste an email, a note or a list, one item per line, for example:\nEffective Date: Dec 1, 2026\nDescription: Human Resources\nStatus: Active">' + esc(S.text) + '</textarea>' +
          '<p class="ffn">Each line "label: value" is matched to a field on this page with that label (or a close one). ' + (CFG.fillEndpoint ? 'Free text is also sent to your configured service for suggestions. ' : '') + 'Nothing is saved: you review and press Save yourself.</p>';
      } else {
        h += r.rows.length ? '<table class="fft"><thead><tr><th></th><th>Field</th><th>Now</th><th>New value</th></tr></thead><tbody>' + r.rows.map(function (x, i) {
          return '<tr><td><input type="checkbox" data-ffrow="' + i + '"' + (x.same ? '' : ' checked') + '></td><td><b>' + esc(x.f.label) + '</b>' + (norm(x.from) !== x.f.key ? '<em>from "' + esc(x.from) + '"</em>' : '') + '</td><td>' + esc(x.f.value || '–') + '</td><td class="new">' + esc(x.show) + (x.same ? '<em>already this value</em>' : x.note ? '<em>' + esc(x.note) + '</em>' : '') + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="ffn">No line matched a field on this page (' + r.fieldCount + ' editable fields). Use "label: value", one per line, with the labels shown on the page.</p>';
        if (r.unmatched.length) h += '<div class="ffu"><b>Not used:</b> ' + r.unmatched.map(esc).join(', ') + '</div>';
      }
      h += '</div><div class="fff"><span>' + esc(S.msg) + '</span>' + (r ? '<button class="ffbtn" data-ff="back">Back</button><button class="ffbtn pri" data-ff="fill"' + (S.busy || !r.rows.length ? ' disabled' : '') + '>' + (S.busy ? 'Filling…' : 'Fill ticked fields') + '</button>'
        : '<button class="ffbtn pri" data-ff="match"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'Reading…' : 'Match fields') + '</button>') + '</div>';
      box.innerHTML = h;
      var t = $('fft'); if (t) setTimeout(function () { t.focus(); }, 30);
    }
    function open() { A.closeMega(); A.closePal(); A.closeQab(); S.result = null; S.msg = ''; box.classList.add('on'); $('scrim').classList.add('on'); render(); }
    function close() { box.classList.remove('on'); A.overlay ? A.overlay() : $('scrim').classList.remove('on'); }
    box.addEventListener('input', function (e) { if (e.target.id === 'fft') S.text = e.target.value; });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ff]'); if (!b) return;
      var a = b.getAttribute('data-ff');
      if (a === 'close') return close();
      if (a === 'back') { S.result = null; S.msg = ''; return render(); }
      if (a === 'match') {
        var local = plan(S.text);
        if (local.rows.length || !CFG.fillEndpoint) { S.result = local; S.msg = local.rows.length + ' of ' + (local.rows.length + local.unmatched.length) + ' lines matched'; return render(); }
        S.busy = true; render();
        viaService(S.text).then(function (r) { S.result = r; S.msg = r.rows.length + ' suggestions from your service'; }).catch(function (x) { S.result = local; S.msg = 'Service not reachable: ' + x.message; }).then(function () { S.busy = false; render(); });
      }
      if (a === 'fill') {
        var pick = [].filter.call(box.querySelectorAll('[data-ffrow]'), function (c) { return c.checked; }).map(function (c) { return S.result.rows[+c.getAttribute('data-ffrow')]; });
        if (!pick.length) { S.msg = 'Tick at least one field'; return render(); }
        S.busy = true; render();
        applyChecked(pick).then(function (o) {
          S.busy = false; close();
          /* PeopleSoft checks changes on its next server round trip, so a message can concern any field filled so far */
          toast(o.stop ? 'PeopleSoft showed a message after ' + o.done + (o.done === 1 ? ' field' : ' fields') + ' (last: ' + o.stop + '). Filling stopped: read the message, then review the page.' : o.done + (o.done === 1 ? ' field' : ' fields') + ' filled' + (o.notKept && o.notKept.length ? '; PeopleSoft did not keep: ' + o.notKept.join(', ') : '') + '. Review the page and press Save.');
        });
      }
    });
    $('scrim').addEventListener('click', function () { if (box.classList.contains('on')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); }, true);

    function hasFields() { var d = A.frameDoc(); return !!(d && d.body && d.querySelectorAll('input[type=text]:not([disabled]):not([readonly]),textarea:not([disabled])').length > 1); }
    A.bannerActions.push({ label: 'Fill from text', title: 'Paste an email or note and fill this page', icon: ICO, when: hasFields, run: open });
    A.commands.push({ label: 'Fill this page from text', sub: 'Paste an email or note; review before Save', keywords: 'fill paste text email note form auto complete populate', icon: ICO, run: open });
    if (A.refreshBanner) A.refreshBanner();
    A.openFill = open;
    window.__PSX_FILL_READY__ = true;
  }
  boot();
})();
