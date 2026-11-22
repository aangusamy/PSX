/* psx-tips.js : "Tips" button, always in the top bar (homepage and classic pages). It opens a list of what PSX can do,
   one line each on how to use it, with "Try it" where PSX can show it at once. Only features that are switched on and
   that work on this kind of page are listed. A dot on the button marks a PSX release the user has not looked at yet
   (kept per browser). tips: false in PSX_CONFIG_JS hides the button. Loads last. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.commands) return setTimeout(boot, 80);
    if (window.__PSX_TIPS__) return; window.__PSX_TIPS__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.tips === false) return;
    var root = A.root, esc = A.esc;
    function $(id) { return root.getElementById(id); }
    var acts = root.querySelector('.acts'); if (!acts) return; /* pages without the top bar */
    var app = $('app');
    var SEEN = 'psx-tips-seen', BUILD = CFG.build || '';
    var ICO = '<svg viewBox="0 0 24 24"><path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-.7c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z"/></svg>';

    var st = document.createElement('style');
    st.textContent = [
      '.tipb{position:relative}.tipb i{position:absolute;top:6px;right:6px;width:8px;height:8px;border-radius:50%;background:#F59E0B;box-shadow:0 0 0 2px var(--surface,#fff);display:none}.tipb.new i{display:block}',
      '.tipp{top:52px;width:440px;max-height:min(640px,calc(100vh - 70px));overflow:hidden;padding:0;display:none;flex-direction:column}.tipp.on{display:flex}',
      '.tiph{display:flex;align-items:center;gap:8px;padding:14px 16px 10px;border-bottom:1px solid var(--line2);flex:none}.tiph b{font-size:15px;font-weight:740}.tiph svg{width:19px;height:19px;color:#F59E0B}.tiph small{margin-left:auto;font-size:11.5px;color:var(--muted)}',
      '.tipl{overflow:auto;flex:1;padding:4px 10px 12px}.tipl h4{margin:12px 6px 4px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
      '.tipr{display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-radius:9px}.tipr:hover{background:var(--hover)}',
      '.tipr div{flex:1;min-width:0}.tipr b{display:block;font-size:13.5px;font-weight:660;color:var(--ink)}.tipr span{display:block;font-size:12.5px;line-height:1.45;color:var(--ink2)}',
      '.tipr kbd{font:inherit;font-size:11.5px;font-weight:600;background:var(--line2);border-radius:5px;padding:0 5px;color:var(--ink)}',
      '.tipr button{flex:none;height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--line);font-size:12px;font-weight:640;color:var(--accent-ink);background:var(--surface);margin-top:2px}.tipr button:hover{border-color:var(--accent)}',
      '.tipf{padding:9px 16px;border-top:1px solid var(--line2);font-size:11.5px;color:var(--muted);flex:none}'
    ].join('\n');
    root.appendChild(st);

    var btn = document.createElement('button'); btn.className = 'ib tipb'; btn.id = 'bTips'; btn.title = 'Tips: what PSX can do'; btn.setAttribute('aria-label', 'Tips');
    btn.innerHTML = ICO + '<i></i>';
    acts.insertBefore(btn, acts.firstChild);
    var box = document.createElement('div'); box.className = 'pop tipp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Tips');
    app.appendChild(box);
    function seen() { try { return localStorage.getItem(SEEN) === BUILD; } catch (e) { return true; } }
    btn.classList.toggle('new', !!BUILD && !seen());

    /* ---------- the list: shown only when the feature is on and works on this kind of page ---------- */
    var HOME = !A.lite, SHELL = !!A.shell;
    function typeInSearch(text) { return function () { var q = $('q'); if (!q) return; q.focus(); q.value = text; q.dispatchEvent(new Event('input', { bubbles: true })); }; }
    function cmd(label) { var c = A.commands.filter(function (x) { return x.label === label; })[0]; return c ? c.run : null; }
    function tips() {
      var on = function (k) { return CFG[k] !== false; };
      return [
        { head: 'Everywhere', rows: [
          { t: 'Search everything', d: 'Press <kbd>Ctrl K</kbd> and type part of a page name. Actions and your apps show first.', run: typeInSearch('') },
          on('smartSearch') && { t: 'Open a record directly', d: 'In <kbd>Ctrl K</kbd>: <kbd>job KU0005</kbd>, <kbd>dept 10000</kbd>, <kbd>dept SHARE 10000</kbd>, <kbd>role</kbd> name, <kbd>user</kbd> ID. A name instead of an ID searches by name. Recent records show when the box is empty.', run: typeInSearch('dept 10000') },
          { t: 'Navigator', d: 'Hover or click the menu button (top left) to browse every page you may open.', run: A.openMega },
          { t: 'Design and navigation style', d: 'Point at the dark tab on the right edge of the homepage to pick colours and how the menu opens.' },
          { t: 'Delivered pages are one click away', d: 'Account menu (your initials): delivered homepage or header, or switch off the new page design.' }
        ] },
        HOME && { head: 'Homepage', rows: [
          on('myWorkspaces') && { t: 'Your own workspaces', d: '<b style="display:inline;font-weight:650">+ New workspace</b> in the sidebar, then Add pages; drag tiles into order in Edit. On any page, <kbd>Ctrl K</kbd> “Pin this page” or “Pin this record”.', run: cmd('New workspace') },
          A.openProcs && { t: 'Processes', d: 'Card at the top right: running, queued and failed processes; Open for the full list with auto refresh.', run: A.openProcs }
        ] },
        SHELL && { head: 'On classic pages', rows: [
          { t: 'Page tabs in the sidebar', d: 'The tabs of the page are on the left; the banner shows where you are in the menu.' },
          on('rightPanel') && A.openPanel && { t: 'Panel', d: 'Banner > Panel: the record’s keys, Copy link (opens exactly this record), related people and codes (click to open), your notes, Pin.', run: A.openPanel },
          on('timeline') && A.openTimeline && A.recordInfo && (A.recordInfo() || {}).dated && { t: 'Timeline', d: 'On dated records (Departments, Job Codes…): every row with what changed, newest first.', run: A.openTimeline },
          on('fillFromText') && A.openFill && { t: 'Fill from text', d: 'Paste “label: value” lines from an email; check the preview; PSX fills the fields, you press Save.', run: A.openFill },
          on('errorExplainer') && { t: 'Error explainer', d: 'PeopleSoft messages get a plain-language line and fix buttons (Add a new row, Correct History, Show allowed values), plus Copy details for a ticket.' },
          on('hoverCards') && { t: 'Person cards', d: 'Point at an employee ID to see name, job, department and manager (when your administrator installed it).' },
          A.playTour && { t: 'Page tours', d: 'Where your administrator added one, the banner shows Tour.' }
        ] },
        { head: 'For administrators', rows: [
          A.openUsage && { t: 'Usage analytics', d: 'Most used pages, searches that found nothing, features used.', run: A.openUsage },
          A.openThemeBuilder && on('themeBuilder') && { t: 'Theme builder', d: 'Colours, logo, defaults and features for everyone; copies the settings to publish.', run: A.openThemeBuilder },
          SHELL && A.openTourBuilder && on('tourBuilder') && { t: 'Tour builder', d: 'Click fields of a page to make a guided tour.', run: A.openTourBuilder }
        ] }
      ].filter(Boolean).map(function (s) { s.rows = s.rows.filter(Boolean); return s; }).filter(function (s) { return s.rows.length; });
    }
    var LIST = [];
    function render() {
      LIST = [];
      box.innerHTML = '<div class="tiph">' + ICO + '<b>What PSX can do</b><small>' + esc(BUILD ? 'PSX ' + BUILD : '') + '</small></div><div class="tipl">' +
        tips().map(function (s) {
          return '<h4>' + esc(s.head) + '</h4>' + s.rows.map(function (r) {
            var k = LIST.push(r) - 1;
            return '<div class="tipr"><div><b>' + esc(r.t) + '</b><span>' + r.d + '</span></div>' + (r.run ? '<button data-tip="' + k + '">Try it</button>' : '') + '</div>';
          }).join('');
        }).join('') + '</div><div class="tipf">Nothing here changes PeopleSoft data. The tips button stays in the top bar.</div>';
    }
    function place() { var r = btn.getBoundingClientRect(); box.style.left = Math.max(8, Math.min(r.right - 440, window.innerWidth - 448)) + 'px'; box.style.top = (r.bottom + 8) + 'px'; }
    function open() {
      A.closeMega(); A.closePal(); A.closeQab(); A.closeWs && A.closeWs();
      render(); place(); box.classList.add('on'); btn.classList.add('on');
      try { localStorage.setItem(SEEN, BUILD); } catch (e) { } btn.classList.remove('new');
    }
    function close() { box.classList.remove('on'); btn.classList.remove('on'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); box.classList.contains('on') ? close() : open(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tip]'); if (!b) return;
      var r = LIST[+b.getAttribute('data-tip')]; close(); if (r && r.run) setTimeout(r.run, 30);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }, true);
    app.addEventListener('click', function (e) { if (box.classList.contains('on') && !e.target.closest('.tipp,#bTips')) close(); });
    document.addEventListener('mousedown', function (e) { if (box.classList.contains('on') && e.target !== A.host) close(); }, true);
    window.addEventListener('resize', function () { if (box.classList.contains('on')) place(); });
    A.commands.push({ label: 'Tips: what PSX can do', sub: 'All features, with how to use them', keywords: 'tips help features what can how guide', icon: ICO, run: open });
    A.openTips = open;
  }
  boot();
})();
