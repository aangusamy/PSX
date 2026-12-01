/* psx-fluid.js : the new look on FLUID pages other than the homepage. Loads after psx-shell.js.
   A Fluid page is one document: PeopleSoft's header (#PT_HEADER) on top of the page (#PT_MID_SECTION). The loader has
   already made room for the PSX top bar and turned PeopleSoft's header into a title strip (FLUID_CSS in
   psx-live.loader.js). This file adds:
     - skin  : a stylesheet for the Fluid page and its pop-up windows (fonts, fields, buttons, sections, lists, side panel)
               in the user's colour design. Only the look changes: no element is moved, removed or renamed, so PeopleSoft's
               own scripts keep working.
     - strip : Back and Accessibility stay on the left of the title, the Actions menu on the right (PeopleSoft's own
               buttons). The title starts after them.
   Switched off per user with the classic pages (account menu > Switch off the new page design). */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!window.__PSX_THEMES_READY__ || !A) return setTimeout(boot, 60);
    if (!A.fluid) return;
    var root = A.root, CFG = window.__PSX_CFG__ || {}, app = root.getElementById('app');
    var cs = getComputedStyle(app);
    function v(n, d) { return (cs.getPropertyValue(n) || '').trim() || d; }
    /* PeopleSoft draws Fluid pages light. With a dark colour design (Midnight) the area around the page and the top bar are
       dark, but the page keeps dark text on white: the design's text colours (made for dark surfaces) are not used there */
    var dark = (function (c) {
      var m = /^#?([0-9a-f]{6})$/i.exec(c); if (!m) return false;
      var n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 110;
    })(v('--bg', '#F1F5FC'));
    function t(n, d) { return dark ? d : v(n, d); }
    var F = '"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif';
    var H = 'html.psx-fl ', M = 'html.psx-fl #PT_WRAPPER ';
    /* buttons PeopleSoft draws as text (not the icon-only ones: calendar, look-up, close, header) */
    var BTN = M + '.ps_box-button:not(.psc_image_only):not(.ps_header_button) a.ps-button,' + H + '#pt_modals .ps_box-button:not(.psc_image_only) a.ps-button';
    var PRI = M + '.ps_box-button.psc_primary:not(.psc_image_only) a.ps-button,' + M + '.psc_primary>.ps-button-wrapper>a.ps-button';
    var FIELD = H + 'input.ps-edit:not([type="checkbox"]):not([type="radio"]),' + H + 'select.ps-dropdown,' + H + 'textarea.ps-edit';
    var SKIN = [
      'html.psx-fl{--a:' + t('--accent', '#3B5BDB') + ';--ai:' + t('--accent-ink', '#2B44B0') + ';--as:' + t('--accent-soft', '#E6EBFB') + ';--ink:' + t('--ink', '#0C1830') + ';--ink2:' + t('--ink2', '#2B3A55') + ';--mu:' + t('--muted', '#5D6C86') + ';--ln:' + t('--line', '#D9E2F0') + ';--ln2:' + t('--line2', '#E7EDF7') + ';--soft:' + t('--surface2', '#F6F9FE') + ';--bg:' + v('--bg', '#F1F5FC') + '}',
      H + ',' + H + 'body{background:var(--bg)!important}',
      H + 'body,' + H + '.ps-label,' + H + '.ps-text,' + H + '.ps-link,' + H + '.ps-button,' + H + '.ps_box-value,' + H + 'input,' + H + 'select,' + H + 'textarea,' + H + 'h1,' + H + 'h2,' + H + 'h3,' + H + 'th,' + H + 'td,' + H + 'li{font-family:' + F + '!important}',
      H + 'body{color:var(--ink)}',
      /* the page area: the colour design's background, the page itself on a white card */
      M + '#PT_MID_SECTION,' + M + '#PT_CONTENT,' + M + '#PT_MAIN{background-color:transparent!important}',
      M + '#PT_MAIN>.ps_pagecontainer{box-sizing:border-box!important;width:calc(100% - 32px)!important;background:#fff!important;margin:16px 16px 0!important;border:1px solid var(--ln)!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;box-shadow:0 1px 2px rgba(16,28,40,.05)}',
      /* side panel (search, sections of a page) */
      M + '#PT_SIDE,' + M + '.psc_panel-action{background:#fff!important;border-right:1px solid var(--ln)!important}',
      M + '.psc_panel-button a.ps-button{background:var(--a)!important;border-color:var(--a)!important}' + M + '.psc_panel-button a.ps-button:hover{background:var(--ai)!important}',
      M + '#PT_SIDE .ps_box-group.psc_border-standard,' + M + '#PT_SIDE .ps_box-group.psc_layout.psc_border{border-color:var(--ln)!important;border-radius:12px!important}',
      /* labels, text, links */
      H + '.ps-label{color:var(--ink2)!important;font-weight:600!important}',
      H + 'a.ps-link,' + H + 'a.ps-link:visited{color:var(--a)!important}' + H + 'a.ps-link:hover{color:var(--ai)!important}',
      /* section titles (PeopleSoft draws them in the theme colour, often brown or orange) */
      M + 'h2.ps_header-group,' + M + '.ps_header-group,' + M + '.ps_box-group>.ps_header-group .ps-text,' + M + 'h2.ps_header-group .ps-text,' + M + '.ps_groupleth,' + M + '.ps_groupleth .ps-text,' + M + 'a.ps-link.ps_header-group-link{color:var(--ink)!important;font-weight:720!important}',
      M + 'h2.ps_header-group{border-bottom-color:var(--ln)!important}',
      M + '.psc_collapsible>.ps_header-group img,' + M + '.ps_header-group .ps-img{filter:grayscale(1) brightness(.5)}',
      M + 'hr,' + M + '.ps_box-separator{border-color:var(--ln)!important;background-color:var(--ln)!important}',
      M + 'h1.ps_pagetitle,' + M + '.ps_pagetitle .ps-text{color:var(--ink)!important;font-weight:740!important}',
      /* fields */
      FIELD + '{border:1px solid #C5D0E2!important;border-radius:8px!important;background-color:#fff!important;color:var(--ink)!important;box-shadow:none!important;outline:0}',
      FIELD.replace(/,/g, ':focus,') + ':focus{border-color:var(--a)!important;box-shadow:0 0 0 3px var(--as)!important}',
      H + 'input.ps-edit[disabled],' + H + 'select.ps-dropdown[disabled],' + H + 'textarea.ps-edit[disabled],' + H + 'input.ps-edit[readonly]{background-color:var(--soft)!important;color:var(--mu)!important}',
      H + 'input[type="checkbox"],' + H + 'input[type="radio"]{accent-color:var(--a)}',
      /* buttons */
      BTN + '{border:1px solid #C5D0E2!important;border-radius:9px!important;background:#fff!important;color:var(--ink)!important;font-weight:620!important;box-shadow:0 1px 1px rgba(16,28,40,.04)!important;text-decoration:none!important}',
      BTN.split(',').map(function (x) { return x + ':hover'; }).join(',') + '{border-color:var(--a)!important;background:var(--as)!important;color:var(--ai)!important}',
      BTN.split(',').map(function (x) { return x + ' .ps-text'; }).join(',') + '{color:inherit!important}',
      PRI + '{background:var(--a)!important;border-color:var(--a)!important;color:#fff!important}',
      PRI.split(',').map(function (x) { return x + ':hover'; }).join(',') + '{background:var(--ai)!important;border-color:var(--ai)!important;color:#fff!important}',
      PRI.split(',').map(function (x) { return x + ' .ps-text'; }).join(',') + '{color:#fff!important}',
      /* lists and grids */
      M + '.ps_grid-flex,' + M + 'table.ps_grid-flex{border-color:var(--ln)!important}',
      M + '.ps_grid-flex th,' + M + '.ps_grid-head .ps_grid-col,' + M + 'th.ps_grid-col{background:var(--soft)!important;color:var(--ink2)!important;font-weight:680!important;border-color:var(--ln)!important}',
      M + '.ps_grid-flex td,' + M + 'td.ps_grid-cell{border-color:var(--ln2)!important}',
      M + 'tr.ps_grid-row:hover>td{background:var(--as)!important}',
      M + 'li.ps_grid-row,' + M + '.ps_listview li{border-color:var(--ln2)!important}',
      M + '.ps_grid-list li.ps_grid-row:hover,' + M + 'ul.ps_grid-body>li:hover{background:var(--as)!important}',
      /* tabs (Fluid page tabs and the segmented "tab" bars) */
      M + '.ps_tabs .ps_tab.psc_selected a,' + M + '.ps_tab.psc_selected .ps-link,' + M + '.ps_tab[aria-selected="true"] .ps-link{color:var(--a)!important;border-bottom-color:var(--a)!important}',
      /* left-hand list of pages in a two-panel component */
      M + '.ps_ag-step.psc_selected,' + M + '.psc_selected>.ps_box-group.ps_ag-step,' + M + '#PT_SIDE li.psc_selected{background:var(--as)!important;box-shadow:inset 3px 0 0 var(--a)}',
      /* PeopleSoft's confirmation line under the header ("Saved") */
      H + '#win0hdrdivPT_CONFIRM_AREA{background:#EAF7F0!important;color:#146C43!important;border-bottom:1px solid #BFE3CF!important}',
      /* pop-up windows (Fluid modal frame drawn in this page) */
      H + '.ps_modal_container,' + H + '#pt_modals .ps_modal_container{border-radius:14px!important;overflow:hidden!important;box-shadow:0 24px 60px -16px rgba(8,22,66,.5),0 0 0 1px rgba(8,22,66,.08)!important;border:0!important}',
      H + '.ps_modal_header,' + H + '.ps_modal_header .ps_header{background:#fff!important;background-image:none!important;border-bottom:1px solid var(--ln2)!important}',
      H + '.ps_modal_header .ps_modal_title,' + H + '.ps_modal_title .ps-text,' + H + '.ps_modal_title{color:var(--ink)!important;font-weight:680!important}',
      H + '.ps_modal_header .ps-img{filter:brightness(0);opacity:.7}',
      H + '#pt_modalMask,' + H + '.ps_modal_mask{background-color:rgba(11,22,56,.45)!important}',
      /* the Actions menu and other PeopleSoft pop-up menus */
      H + '.ps_popup-menu,' + H + '.ps_popup-menu .ps_content-group{border-radius:12px!important}',
      H + '.ps_popup-menu{box-shadow:0 18px 40px -12px rgba(8,22,66,.35),0 0 0 1px rgba(8,22,66,.08)!important;border:0!important}',
      H + '.ps_popup-menu .ps_box-menuitem a:hover{background:var(--as)!important;color:var(--ai)!important}'
    ].join('\n');

    /* phone: a narrower margin round the page card, fields a size that is easy to touch (and 16 px text, so the phone does
       not zoom in when one is touched); the header is the bar, so its title takes the bar's text colour */
    if (A.phone) SKIN += '\n' + M + '#PT_MAIN>.ps_pagecontainer{width:calc(100% - 20px)!important;margin:10px 10px 0!important;border-radius:16px 16px 0 0!important}' +
      M + 'input.ps-edit,' + M + 'select.ps-dropdown{min-height:44px!important;font-size:16px!important}' + M + 'textarea.ps-edit{font-size:16px!important}' +
      M + '#PT_HEADER h1.ps_pagetitle,' + M + '#PT_HEADER .ps_pagetitle .ps-text{color:' + (app.classList.contains('th-top') ? '#fff' : '#0C1830') + '!important;font-weight:650!important}';
    var st = document.createElement('style'); st.id = 'psx-fluid-skin'; st.textContent = SKIN;
    document.head.appendChild(st);
    document.documentElement.classList.add('psx-fl');

    /* the title starts after the buttons on the left of the strip (Back, Accessibility): their width changes per page */
    var lastLeft = -1;
    function measure() {
      var c = document.getElementById('win0hdrdivPT_NAV_CONT'), w = 16;
      if (c) [].forEach.call(c.querySelectorAll('.ps_header_button'), function (b) {
        var r = b.getBoundingClientRect(); if (r.width && r.height) w = Math.max(w, r.right + 10);
      });
      if (w !== lastLeft) { lastLeft = w; document.documentElement.style.setProperty('--psx-fl-left', Math.round(w) + 'px'); }
    }
    measure();

    /* pop-up windows (look-ups, secondary pages) are separate documents in frames: they get the same skin */
    function skinFrame(f) {
      var d; try { d = f.contentDocument; } catch (e) { return; }
      if (!d || !d.head || d.getElementById('psx-fluid-skin')) return;
      var s = d.createElement('style'); s.id = 'psx-fluid-skin'; s.textContent = SKIN; d.head.appendChild(s);
      d.documentElement.classList.add('psx-fl');
      d.addEventListener('keydown', function (e) { /* Ctrl+K typed in a pop-up still opens the PSX search */
        if (A.host.style.display === 'none') return;
        if ((e.ctrlKey || e.metaKey) && !e.altKey && String(e.key).toLowerCase() === 'k') { e.preventDefault(); window.focus(); var q = root.getElementById('q'); if (q) { q.focus(); q.select(); } }
      }, true);
    }
    function frames() {
      [].forEach.call(document.querySelectorAll('iframe[id^="ptModFrame"],#pt_modals iframe,.ps_modal_content iframe'), function (f) {
        if (!f._psxL) { f._psxL = true; f.addEventListener('load', function () { skinFrame(f); }); }
        skinFrame(f);
      });
    }
    var pend = null;
    if (window.MutationObserver) new MutationObserver(function () {
      if (pend) return; pend = setTimeout(function () { pend = null; measure(); frames(); }, 80);
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', measure);
    document.addEventListener('mousedown', function (e) { /* a click in the page closes the PSX menus */
      if (e.target === A.host) return; A.closeMega(); A.closeQab(); A.closePal(); A.closeWs();
    }, true);

    /* ---------- delivered header on demand (account menu > Delivered header) ---------- */
    var back = null;
    A.shellNative = function (on) {
      if (CFG.shellStyle) CFG.shellStyle.disabled = !!on;
      st.disabled = !!on; document.documentElement.classList.toggle('psx-fl', !on);
      A.host.style.display = on ? 'none' : '';
      if (on && !back) {
        back = document.createElement('button'); back.type = 'button'; back.id = 'psx-back'; back.textContent = 'New design';
        back.style.cssText = 'position:fixed;z-index:2147483600;left:16px;bottom:16px;height:36px;padding:0 16px;border:0;border-radius:999px;background:#131920;color:#fff;font:600 13px Segoe UI,Arial,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.3)';
        back.onclick = function () { A.shellNative(false); };
        document.body.appendChild(back);
      }
      if (back) back.style.display = on ? '' : 'none';
      try { window.dispatchEvent(new Event('resize')); } catch (e) { } /* PeopleSoft sizes the page again */
    };
    window.__PSX_FLUID_READY__ = true;
  }
  boot();
})();
