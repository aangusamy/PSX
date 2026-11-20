/* psx-explain.js : Error explainer on classic pages. Loads after psx-shell.js.
   When PeopleSoft shows a message box, PSX adds a short plain-language line and buttons that do the usual fix:
   "Add a new row" or "Correct History" for (15,1), "Show allowed values" for an invalid value, "Go to the field" for a
   required field, and so on. Every numbered message also gets "Copy details" (message, page, user, time: ready for a
   support ticket) and, for users who have the Message Catalog page, a link to that message set.
   PeopleSoft's own message text is not changed (the PSX part is added below it), and nothing is saved: a fix button
   presses OK and then the same PeopleSoft button a user would press.
   Explanations are keyed by message set and number and checked against the message text, so a different message
   with the same number on another application is left alone. Numbers verified in the Message Catalog of the dev
   instance (sets 15, 18, 124, 1000). */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    if (!A.frameDoc) return setTimeout(boot, 80);
    if (window.__PSX_EXPLAIN__) return; window.__PSX_EXPLAIN__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.errorExplainer === false) return;
    var esc = A.esc;

    var REQ = { t: /required/i, say: 'A field that must be filled in is empty. PeopleSoft marks it in red. Fill it in, then save again.', fix: ['field'] };
    var EXISTS = { t: /exists/i, say: 'A record with these key values is already there. Open the existing record instead, or use different key values.' };
    var KB = {
      '15,1': { t: /history/i, say: 'This row is the current or an earlier version of the record. PeopleSoft keeps those as history, so they can’t be changed here. To make a change from a date on, add a new row with that date. To fix a mistake in this row, switch to Correct History.', fix: ['addrow', 'correct'] },
      '15,34': { t: /correction/i, say: 'A key field can’t be changed while there are dated rows under it, except in Correct History.', fix: ['correct'] },
      '15,6': { t: /greater/i, say: 'A new row needs a later effective date (or a higher sequence) than the current row. Change the date on the new row.', fix: ['field'] },
      '15,47': { t: /range/i, say: 'An inserted row needs an effective date between the row before it and the row after it.', fix: ['field'] },
      '15,7': { t: /duplicate/i, say: 'Another row already has the same key values, often the same effective date and sequence. Change the date or the sequence.', fix: ['field'] },
      '15,8': REQ, '15,30': REQ, '15,54': REQ, '124,64': REQ,
      '15,11': { t: /invalid value/i, say: 'The value typed isn’t one of the values allowed for this field. Pick one from the list.', fix: ['prompt'] },
      '18,1': { t: /inconsistent/i, say: 'Someone else, or a process, saved this record after you opened it, so PeopleSoft won’t save over it. Note your changes, open the record again and repeat them.' },
      '18,2': { t: /conflict/i, say: 'A record with these key values already exists. Open the existing record, or use different key values.' },
      '18,5': { t: /conflict/i, say: 'Another change to this data was saved in the meantime. Open the record again and repeat your changes.' },
      '124,18': EXISTS, '124,88': EXISTS, '48,15': EXISTS, '1000,81': EXISTS,
      '124,28': { t: /not authorized/i, say: 'Your security roles don’t include this page. Ask your security administrator for access; Copy details gives them the page name.' },
      '1000,168': { t: /search criteria/i, say: 'Type at least part of an ID or name, then press Search. Tip: in Ctrl+K, “job KU0005” or “dept 10000” opens a record straight away.', fix: ['first'] }
    };
    var LABEL = { addrow: 'Add a new row', correct: 'Correct History', field: 'Go to the field', prompt: 'Show allowed values', first: 'Go to the search field' };

    var css = document.createElement('style'); css.id = 'psx-explain-css';
    css.textContent = [
      '#psx-explain{margin:4px 14px 10px;padding:10px 12px;border:1px solid #D5DEF5;border-radius:10px;background:#F4F7FE;color:#1B2A4E;font:13px/1.45 "Segoe UI",system-ui,sans-serif;text-align:left}',
      '#psx-explain .h{display:flex;align-items:center;gap:6px;font-weight:700;font-size:12px;letter-spacing:.02em;text-transform:uppercase;color:#1D4ED8;margin-bottom:3px}#psx-explain .h svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '#psx-explain p{margin:0 0 8px}',
      '#psx-explain .a{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
      '#psx-explain button,#psx-explain a.l{font:600 12.5px "Segoe UI",system-ui,sans-serif;height:28px;padding:0 11px;border-radius:7px;border:1px solid #C9D4F2;background:#fff;color:#1D4ED8;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}',
      '#psx-explain button:hover,#psx-explain a.l:hover{border-color:#1D4ED8}',
      '#psx-explain button.p{background:#1D4ED8;border-color:#1D4ED8;color:#fff}#psx-explain button.p:hover{background:#1741B6}',
      '#psx-explain .s{flex:1}#psx-explain .q{border-color:transparent;background:transparent;color:#4A5B85;padding:0 6px}#psx-explain .q:hover{color:#1D4ED8;border-color:transparent;text-decoration:underline}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(css);
    var ICO = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';

    function catalogUrl(set) {
      var idx = A.index ? A.index() : [];
      for (var i = 0; i < idx.length; i++) if (/\.MESSAGE_CATALOG1\.GBL/i.test(idx[i].url)) return A.ORIGIN + idx[i].url + (idx[i].url.indexOf('?') >= 0 ? '&' : '?') + 'MESSAGE_SET_NBR=' + set;
      return '';
    }
    function fd() { return A.frameDoc(); }
    function busy() { try { var w = fd().defaultView; return !!(w.isLoaderInProcess && w.isLoaderInProcess()); } catch (e) { return false; } }
    function pressOk() { var b = document.getElementById('#ICOK') || document.querySelector('#okbutton input, #okbutton button'); if (b) b.click(); }
    function afterOk(f) { pressOk(); var t0 = Date.now(); (function w() { if ((busy() || Date.now() - t0 < 250) && Date.now() - t0 < 6000) return setTimeout(w, 120); try { f(fd()); } catch (e) { } })(); }
    function errField(d) { return d && [].filter.call(d.querySelectorAll('input.PSERROR,select.PSERROR,textarea.PSERROR,[aria-invalid=true]'), function (e) { return e.offsetParent; })[0]; }
    function focusEl(e) { if (!e) return false; try { e.scrollIntoView({ block: 'center' }); } catch (x) { } e.focus(); return true; }
    /* the value the user typed last: PeopleSoft puts the old value back after (15,1), so PSX keeps it and puts it in the
       new row, or back in the field once Correct History is on */
    var last = null, carry = null, CARRY = 'psx-carry';
    if (A.onDoc) A.onDoc(function (d, kind) {
      if (kind !== 'page' || d._psxChg) return; d._psxChg = true;
      d.addEventListener('change', function (e) { var t = e.target; if (t && t.id && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'hidden' && !e._psx) last = { id: t.id, v: t.value, t: Date.now(), c: comp(d) }; }, true);
      resume();
    });
    function comp(d) { try { return (/\/c\/([^?#]+)/.exec(d.location.pathname) || [])[1] || ''; } catch (e) { return ''; } }
    function labelOf(d, id) { var l = d.querySelector('label[for="' + id + '"]'); return l ? l.textContent.replace(/[:*]/g, '').trim() : ''; }
    function put(d, c) {
      var e = d && d.getElementById(c.id); if (!e || e.disabled || e.readOnly || e.value === c.v) return false;
      focusEl(e); e.value = c.v;
      var ev = new Event('change', { bubbles: true }); ev._psx = true; e.dispatchEvent(ev); e.blur();
      var o = e.style.boxShadow; e.style.boxShadow = '0 0 0 3px #93B4FF'; setTimeout(function () { e.style.boxShadow = o; }, 3000);
      return true;
    }
    function inCorrection(d) { var b = d.getElementById('#ICCorrection'); return !!(b && b.disabled); }
    /* after Correct History: PeopleSoft may first ask whether to save; the value goes back once the mode is on */
    function resume() {
      var c = null; try { c = JSON.parse(sessionStorage.getItem(CARRY) || 'null'); } catch (e) { }
      if (!c || resume.on) return;
      resume.on = true;
      (function w() {
        var d = fd();
        if (Date.now() - c.t > 90000 || (d && d.body && comp(d) && comp(d) !== c.c)) { resume.on = false; try { sessionStorage.removeItem(CARRY); } catch (e) { } return; }
        var box = document.getElementById('alertmsg');
        if (d && d.body && !busy() && !(box && box.offsetParent) && inCorrection(d)) { put(d, c); resume.on = false; try { sessionStorage.removeItem(CARRY); } catch (e) { } return; }
        setTimeout(w, 300);
      })();
    }
    var RUN = {
      addrow: function (d) {
        var b = d.querySelector('a[id*="$new$0$$0"]'); if (!b) return;
        var c = carry; b.click();
        if (c) { var t0 = Date.now(); (function w() { if ((busy() || Date.now() - t0 < 300) && Date.now() - t0 < 8000) return setTimeout(w, 120); put(fd(), c); })(); }
      },
      correct: function (d) {
        var b = d.getElementById('#ICCorrection'); if (!b) return;
        if (carry) { try { sessionStorage.setItem(CARRY, JSON.stringify(carry)); } catch (e) { } }
        b.click(); if (carry) setTimeout(resume, 400);
      },
      field: function (d) { focusEl(errField(d)); },
      prompt: function (d) { var e = errField(d); if (!e) return; focusEl(e); var p = d.getElementById(e.id + '$prompt'); if (p) p.click(); },
      first: function (d) { focusEl([].filter.call(d.querySelectorAll('input[type=text]'), function (e) { return e.offsetParent && !e.disabled && !e.readOnly && e.id && e.id.indexOf('$') < 0 && e.id.indexOf('PTS_CUST') !== 0 && e.id.charAt(0) !== '#'; })[0]); }
    };
    function can(k) { var d = fd(); if (!d) return false; if (k === 'addrow') return !!d.querySelector('a[id*="$new$0$$0"]'); if (k === 'correct') return !!d.getElementById('#ICCorrection'); return true; }

    function details(text, num) {
      var d = fd(), page = '', comp = '';
      try { var h = A.root.querySelector('#pbn h1'); page = h ? h.textContent : d.title; comp = (/\/c\/([^?#]+)/.exec(d.location.pathname) || [])[1] || ''; } catch (e) { }
      var u = (window.__PSX_CFG__ && window.__PSX_CFG__.user) || {};
      return ['PeopleSoft message' + (num ? ' (' + num + ')' : '') + ': ' + text,
        'Page: ' + page + (comp ? ' (' + decodeURIComponent(comp) + ')' : ''),
        'User: ' + (u.id || u.name || ''), 'Time: ' + new Date().toString().replace(/ \(.*\)$/, ''), 'PSX: ' + ((window.__PSX_LIVE__ || {}).build || '')].join('\n');
    }
    function copy(s, btn) {
      function done() { var t = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = t; }, 1600); }
      try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(done, fallback); } catch (e) { }
      fallback();
      function fallback() { var t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { } t.remove(); }
    }

    function build(box) {
      var raw = (box.textContent || '').replace(/\s+/g, ' ').trim();
      var host = box.parentNode, old = host.querySelector('#psx-explain');
      if (old && old.getAttribute('data-for') === raw) return;
      if (old) old.remove();
      var m = /\((\d+),\s*(\d+)\)/.exec(raw), num = m ? m[1] + ',' + m[2] : '';
      var first = m ? raw.slice(0, m.index).trim() : raw;
      var kb = num && KB[num] && KB[num].t.test(raw) ? KB[num] : null;
      if (!kb && !num) return; /* plain confirmations without a number: leave PeopleSoft's box as it is */
      var fixes = kb && kb.fix ? kb.fix.filter(can) : [], cat = num ? catalogUrl(m[1]) : '';
      var d0 = fd(), keep = fixes.indexOf('addrow') >= 0 || fixes.indexOf('correct') >= 0;
      carry = keep && last && Date.now() - last.t < 600000 && d0 && last.c === comp(d0) && d0.getElementById(last.id) ? last : null;
      var mine = carry ? (labelOf(d0, carry.id) || 'field') + ': “' + carry.v + '”' : '';
      var TIP = { addrow: 'Adds a new row (PeopleSoft dates it today; change the date if needed)' + (mine ? ' and puts your change in it: ' + mine : ''), correct: 'Switches to Correct History. PeopleSoft may first ask whether to save: choose No, the refused change was not kept' + (mine ? '. Your change is then put back: ' + mine : '') };
      var el = document.createElement('div'); el.id = 'psx-explain'; el.setAttribute('data-for', raw);
      el.innerHTML = (kb ? '<div class="h">' + ICO + 'What this means</div><p>' + esc(kb.say) + (mine ? ' PSX keeps your change (' + esc(mine) + ') and puts it in again.' : '') + '</p>' : '') +
        '<div class="a">' + fixes.map(function (k, i) { return '<button type="button" data-x="' + k + '"' + (i === 0 ? ' class="p"' : '') + (TIP[k] ? ' title="' + esc(TIP[k]) + '"' : '') + '>' + esc(LABEL[k]) + '</button>'; }).join('') +
        '<span class="s"></span><button type="button" class="q" data-x="copy" title="Copy the message, page, user and time, for example for a support ticket">Copy details</button>' +
        (cat ? '<a class="l q" href="' + esc(cat) + '" target="_blank" rel="noopener" title="Message set ' + esc(m[1]) + ' in a new window">Message Catalog</a>' : '') + '</div>';
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        var k = b.getAttribute('data-x');
        if (k === 'copy') return copy(details(first, num), b);
        if (RUN[k]) afterOk(RUN[k]);
      });
      var ok = host.querySelector('#okbutton');
      host.insertBefore(el, ok && ok.parentNode === host ? ok : box.nextSibling);
    }

    var pend = null;
    function check() { pend = null; var b = document.getElementById('alertmsg'); if (b && b.offsetParent) build(b); }
    new MutationObserver(function () { if (!pend) pend = setTimeout(check, 30); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    check();
  }
  boot();
})();
