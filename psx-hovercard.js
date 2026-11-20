/* psx-hovercard.js : person cards on classic pages. Loads after psx-shell.js (uses __PSX_API__.onDoc).
   Pointing at an employee ID (fields such as EMPLID, MANAGER_ID, SUPERVISOR_ID, in the page or in a lookup window) shows a
   small card: name, job title, department, location, manager, email, phone. The data comes from IScript_PersonCard
   (WEBLIB_PSX.peoplecode.txt), which applies the user's row-level security. When that iScript is not installed, the first
   failed call switches the cards off for the browser session, silently. Nothing is written. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    if (!A.onDoc) return setTimeout(boot, 80);
    if (window.__PSX_HOVERCARD__) return; window.__PSX_HOVERCARD__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.hoverCards === false || !CFG.weblib) return;
    var OFF = 'psx-hc-off';
    try { if (sessionStorage.getItem(OFF) === '1') return; } catch (e) { }
    var esc = A.esc;
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\/([^\/]+)\/([^\/]+)\//.exec(location.pathname) || [0, 'ps', 'EMPLOYEE', 'HRMS'];
    var PURL = A.ORIGIN + '/psc/' + PSM[1] + '/' + PSM[2] + '/' + PSM[3] + '/s/' + CFG.weblib + '.IScript_PersonCard?id=';
    /* field ids that hold a person: ..._EMPLID, ..._MANAGER_ID, ..._SUPERVISOR_ID (row number after $) */
    var ID_FIELD = /(^|_)(EMPLID|MANAGER_ID|SUPERVISOR_ID|SUPV_EMPLID|EMPLID_SUPV|MGR_EMPLID|REPORTS_TO_EMPLID)(\$\d+)?$/i;
    var VALUE = /^[A-Z0-9][A-Z0-9_-]{0,10}$/i;

    /* the card lives in its own layer above PeopleSoft's pop-up windows, so it also works inside lookups */
    var host = document.createElement('div'); host.id = 'psx-hc-host';
    host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483100';
    document.body.appendChild(host);
    var root = host.attachShadow({ mode: 'open' });
    var cs = getComputedStyle(A.root.getElementById('app'));
    function v(n, d) { return (cs.getPropertyValue(n) || '').trim() || d; }
    root.innerHTML = '<style>' + [
      ':host{all:initial}',
      '.hc{position:fixed;width:320px;background:#fff;border:1px solid ' + v('--line', '#D9E2F0') + ';border-radius:14px;box-shadow:0 18px 44px -14px rgba(8,22,66,.35),0 2px 6px rgba(8,22,66,.08);font:13px/1.45 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;color:' + v('--ink', '#0C1830') + ';display:none;overflow:hidden}',
      '.hc.on{display:block}',
      '.top{display:flex;gap:12px;align-items:center;padding:14px 16px 12px;background:' + v('--hero', 'linear-gradient(90deg,#10307C,#1650C4)') + ';color:#fff}',
      '.av{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.5);display:grid;place-items:center;font-weight:750;font-size:15px;flex:none}',
      '.nm{min-width:0}.nm b{display:block;font-size:15px;font-weight:720;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nm span{display:block;font-size:12.5px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.st{margin-left:auto;align-self:flex-start;font-size:11px;font-weight:700;background:rgba(255,255,255,.22);border-radius:999px;padding:1px 8px;white-space:nowrap}',
      '.rows{padding:10px 16px 12px;display:grid;grid-template-columns:86px 1fr;gap:5px 10px}',
      '.rows i{font-style:normal;color:' + v('--muted', '#5D6C86') + ';font-size:12px}.rows div{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.rows a{color:' + v('--accent-ink', '#0D3FA8') + ';text-decoration:none;font-weight:600}.rows a:hover{text-decoration:underline}',
      '.ft{display:flex;gap:8px;padding:0 16px 14px}',
      '.ft button{height:28px;padding:0 11px;border-radius:7px;border:1px solid ' + v('--line', '#D9E2F0') + ';background:#fff;font:inherit;font-size:12px;font-weight:620;color:' + v('--ink2', '#2B3A55') + ';cursor:pointer}.ft button:hover{border-color:' + v('--accent', '#1557D6') + ';color:' + v('--accent-ink', '#0D3FA8') + '}',
      '.msg{padding:14px 16px;color:' + v('--muted', '#5D6C86') + '}'
    ].join('') + '</style><div class="hc" id="hc" role="tooltip"></div>';
    var card = root.getElementById('hc');

    var cache = {}, showT = null, hideT = null, cur = null;
    function fetchPerson(id) {
      if (cache[id]) return cache[id];
      cache[id] = fetch(PURL + encodeURIComponent(id), { credentials: 'include', cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        var j; try { j = JSON.parse(t); } catch (e) { throw new Error('not installed'); }
        return j;
      }).catch(function (e) {
        try { sessionStorage.setItem(OFF, '1'); } catch (x) { } /* iScript missing or not authorised: stop asking */
        off = true; delete cache[id]; return null;
      });
      return cache[id];
    }
    var off = false;
    function initials(n) { var w = String(n || '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || '?').slice(0, 2)).toUpperCase(); }
    function row(label, value, href) { return value ? '<i>' + label + '</i><div title="' + esc(value) + '">' + (href ? '<a href="' + esc(href) + '">' + esc(value) + '</a>' : esc(value)) + '</div>' : ''; }
    var STATUS = { A: '', I: 'Inactive', L: 'On leave', P: 'Leave with pay', S: 'Suspended', T: 'Terminated', R: 'Retired', D: 'Deceased', U: 'Terminated with pay', X: 'Retired with pay' };
    function paint(j, id) {
      if (!j || !j.ok) { card.innerHTML = '<div class="msg">No details you can view for <b>' + esc(id) + '</b>.</div>'; return; }
      var st = STATUS[j.status] != null ? STATUS[j.status] : j.status;
      card.innerHTML = '<div class="top"><span class="av">' + esc(initials(j.name || id)) + '</span><div class="nm"><b>' + esc(j.name || id) + '</b><span>' + esc(j.title || '') + '</span></div>' + (st ? '<span class="st">' + esc(st) + '</span>' : '') + '</div>' +
        '<div class="rows">' + row('ID', j.id) + row('Department', [j.dept, j.deptid ? '(' + j.deptid + ')' : ''].join(' ').trim()) + row('Location', j.location) +
        row('Manager', j.manager ? j.manager + (j.managerId ? ' (' + j.managerId + ')' : '') : '') + row('Email', j.email, j.email ? 'mailto:' + j.email : '') + row('Phone', j.phone, j.phone ? 'tel:' + j.phone.replace(/[^\d+]/g, '') : '') + '</div>' +
        '<div class="ft"><button data-copy="' + esc(j.id) + '">Copy ID</button>' + (j.email ? '<button data-copy="' + esc(j.email) + '">Copy email</button>' : '') + '</div>';
    }
    function place(el) {
      var w = el.ownerDocument.defaultView, fr = w.frameElement ? w.frameElement.getBoundingClientRect() : { left: 0, top: 0 }, r = el.getBoundingClientRect();
      var x = fr.left + r.left, y = fr.top + r.bottom + 6, h = card.offsetHeight || 220;
      if (x + 330 > window.innerWidth) x = window.innerWidth - 336;
      if (y + h > window.innerHeight - 8) y = fr.top + r.top - h - 6;
      card.style.left = Math.max(8, x) + 'px'; card.style.top = Math.max(8, y) + 'px';
    }
    function valueOf(el) { return String(el.tagName === 'INPUT' ? el.value : el.textContent || '').trim(); }
    function personField(t) {
      for (var el = t, n = 0; el && n < 3; el = el.parentElement, n++) if (el.id && ID_FIELD.test(el.id) && /^(INPUT|SPAN|A)$/.test(el.tagName)) return el;
      return null;
    }
    function show(el) {
      var id = valueOf(el); if (!VALUE.test(id) || off) return;
      cur = el; card.innerHTML = '<div class="msg">Looking up ' + esc(id) + '…</div>'; card.classList.add('on'); place(el);
      fetchPerson(id).then(function (j) { if (cur !== el) return; if (off && !j) { hide(); return; } paint(j, id); place(el); });
    }
    function hide() { cur = null; card.classList.remove('on'); }
    card.addEventListener('mouseenter', function () { clearTimeout(hideT); });
    card.addEventListener('mouseleave', function () { hideT = setTimeout(hide, 250); });
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-copy]'); if (!b) return;
      try { navigator.clipboard.writeText(b.getAttribute('data-copy')); b.textContent = 'Copied'; } catch (x) { }
    });
    A.onDoc(function (d) {
      if (d._psxHc) return; d._psxHc = true;
      d.addEventListener('mouseover', function (e) {
        if (off) return;
        var el = personField(e.target); if (!el || el === cur) return;
        clearTimeout(showT); clearTimeout(hideT);
        showT = setTimeout(function () { show(el); }, 450);
      });
      d.addEventListener('mouseout', function (e) {
        var el = personField(e.target); if (!el) return;
        clearTimeout(showT); hideT = setTimeout(hide, 300);
      });
      d.addEventListener('mousedown', function () { clearTimeout(showT); hide(); }, true);
    });
    window.__PSX_HOVERCARD_READY__ = true;
  }
  boot();
})();
