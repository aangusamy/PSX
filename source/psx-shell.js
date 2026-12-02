/* psx-shell.js : the new look around CLASSIC pages. Loads after psx.js, psx-modes.js and psx-themes.js.
   A classic page is the delivered header plus a content frame (#ptifrmtgtframe). The loader has already hidden the header
   and placed the frame beside the sidebar (see SHELL_CSS in psx-live.loader.js). This file draws the rest:
     - sidebar : the tabs of the page in the frame (General, Roles, ...); pages without tabs get Home / Favorites / Recently visited
     - banner  : breadcrumb from the menu + page title
     - skin    : a stylesheet added to the frame's document (fonts, fields, buttons, tabs, grids, group boxes). Only its look
                 changes: no element is moved, removed or renamed, so PeopleSoft's own scripts keep working.
   Nothing is saved on the server. Switched off per user from the account menu (localStorage 'psx-shell' = 'off'). */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!window.__PSX_THEMES_READY__ || !A) return setTimeout(boot, 60);
    if (!A.shell) return;
    var frame = document.getElementById('ptifrmtgtframe');
    if (!frame) return;
    var root = A.root, esc = A.esc, ICON = A.ICON, CFG = window.__PSX_CFG__ || {};
    function $(id) { return root.getElementById(id); }
    var app = $('app');

    var st = document.createElement('style');
    st.textContent = [
      '.pbn{position:fixed;left:268px;right:16px;top:68px;height:92px;z-index:5;border-radius:16px;padding:0 24px;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:7px;overflow:hidden;background:var(--wave-hero) right bottom/72% 100% no-repeat,var(--hero,linear-gradient(90deg,#0C2530,#0A6C7C));box-shadow:0 10px 24px -16px rgba(8,22,66,.7)}',
      '.pcr{display:flex;align-items:center;gap:6px;font-size:12.500px;color:rgba(255,255,255,.84);white-space:nowrap;overflow:hidden}',
      '.pcr a,.pcr button{display:inline-flex;align-items:center;color:inherit;font-weight:560}.pcr a:hover,.pcr button:hover{color:#fff;text-decoration:underline}',
      '.pcr svg{width:11px;height:11px;opacity:.7}.pcr a svg{width:15px;height:15px;opacity:1}.pcr b{color:#fff;font-weight:680}',
      '.pth{display:flex;align-items:center;gap:14px;min-width:0}',
      '.pic{width:42px;height:42px;border-radius:12px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.22);display:grid;place-items:center;flex:none}.pic svg{width:22px;height:22px}',
      '.ptx{min-width:0}.ptx h1{margin:0;font-size:23px;font-weight:770;letter-spacing:-.020em;line-height:1.200;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.ptx p{margin:1px 0 0;font-size:13px;color:rgba(255,255,255,.86);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pact{margin-left:auto;display:flex;gap:8px;flex:none}',
      '.pact button{height:34px;padding:0 13px;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font-weight:620;font-size:13px;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}.pact button:hover{background:rgba(255,255,255,.24)}.pact svg{width:16px;height:16px}',
      '.slab{font-size:11px;font-weight:650;letter-spacing:.070em;text-transform:uppercase;color:rgba(255,255,255,.55);padding:2px 14px 8px;flex:none}',
      '.app.shell .side .si span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.sback{position:fixed;right:16px;bottom:16px}',
      '@media (max-width:900px){.pbn{left:12px;right:12px}.pact span{display:none}}'
    ].join('\n');
    root.appendChild(st);

    var banner = document.createElement('section'); banner.className = 'pbn'; banner.id = 'pbn';
    app.insertBefore(banner, $('scrim'));

    /* ---------- where are we: the menu entry of this page ---------- */
    var HERE = (function () {
      var norm = function (u) { return String(u).split('?')[0].replace(/^\/psc\//, '/psp/').replace(/\/([^\/]+?)(?:_newwin|_\d+)\//, function (m, s, i) { return i < 6 ? '/' + s + '/' : m; }); };
      var path = norm(location.pathname), full = location.pathname + location.search, list = A.index(), hit = null, i;
      for (i = 0; i < list.length; i++) {
        if (norm(list[i].url) !== path) continue;
        if (!hit) hit = list[i];
        if (list[i].url === full) { hit = list[i]; break; }
      }
      return hit;
    })();
    function headerTitle() { var e = document.getElementById('ptcp_pagetitle_spantext') || document.getElementById('pagetitleheader'); return e ? (e.textContent || '').trim() : ''; }
    var TITLE = (HERE && HERE.label) || headerTitle() || document.title || 'PeopleSoft';

    /* ---------- the page in the frame ---------- */
    function frameDoc() { try { return frame.contentDocument; } catch (e) { return null; } } /* content from another server cannot be read: bars only */
    function readTabs(d) {
      var out = [];
      [].forEach.call(d.querySelectorAll('#PSTAB a[id^="ICTAB_"]'), function (a) {
        var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (t) out.push({ id: a.id, label: t, cur: a.getAttribute('aria-selected') === 'true' });
      });
      return out;
    }
    function tabIcon(label) {
      var l = label.toLowerCase();
      return /general|profile|personal|identity|^id$|name|contact/.test(l) ? ICON.user : /role|team|member|group|permission/.test(l) ? ICON.layers :
        /workflow|approv|process|run|schedule/.test(l) ? ICON.bolt : /audit|history|log|date|time/.test(l) ? ICON.clock :
          /link|related|attach/.test(l) ? ICON.swap : /quer|report|list|detail|summary/.test(l) ? ICON.grid : /secur|lock|control|option|setting|prefer/.test(l) ? ICON.check : ICON.page;
    }

    /* ---------- sidebar ---------- */
    function renderSide(tabs) {
      var h = '<button class="snav" data-openmega="1" aria-haspopup="true">' + ICON.layers + '<span>Navigator</span></button>';
      if (tabs.length) {
        h += '<div class="slab">On this page</div>' + tabs.map(function (t) {
          return '<button class="si' + (t.cur ? ' cur' : '') + '" data-ptab="' + esc(t.id) + '" title="' + esc(t.label) + '"' + (t.cur ? ' aria-current="page"' : '') + '>' + tabIcon(t.label) + '<span>' + esc(t.label) + '</span></button>';
        }).join('') + '<div class="sdiv"></div><a class="si" href="' + esc(A.homepage) + '">' + ICON.home + '<span>Home</span></a>';
      } else {
        h += '<a class="si" href="' + esc(A.homepage) + '">' + ICON.home + '<span>Home</span></a><div class="sdiv"></div>' +
          '<button class="si" data-side="bell">' + ICON.bell + '<span>Notifications</span>' + (A.state.notif > 0 ? '<em>' + (A.state.notif > 99 ? '99+' : A.state.notif) + '</em>' : '') + '</button>' +
          '<button class="si" data-side="fav">' + ICON.heart + '<span>Favorites</span></button>' +
          '<button class="si" data-side="rec">' + ICON.clock + '<span>Recently visited</span></button>';
      }
      $('side').innerHTML = h;
    }
    $('side').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ptab]'); if (!b) return;
      var d = frameDoc(), a = d && d.getElementById(b.getAttribute('data-ptab'));
      if (a && a.getAttribute('aria-selected') !== 'true') a.click(); /* the delivered tab does the work, including its "save first?" question */
    });

    /* ---------- banner ---------- */
    function renderBanner(sub) {
      var path = (HERE && HERE.path) || [], cv = ICON.chev, area = -1, i;
      for (i = 0; i < A.L1.length; i++) if (A.L1[i].label === path[0]) area = i;
      var crumbs = '<a href="' + esc(A.homepage) + '" title="Home" aria-label="Home">' + ICON.home + '</a>' + path.map(function (p, k) {
        return cv + (k === 0 && area >= 0 ? '<button data-area="' + area + '">' + esc(p) + '</button>' : '<span>' + esc(p) + '</span>');
      }).join('') + cv + '<b>' + esc(TITLE) + '</b>';
      banner.innerHTML = '<nav class="pcr" aria-label="Breadcrumb">' + crumbs + '</nav>' +
        '<div class="pth"><span class="pic" aria-hidden="true">' + ICON.page + '</span><div class="ptx"><h1>' + esc(TITLE) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
        '<div class="pact">' + (A.bannerActions || []).filter(function (x) { return !x.when || x.when(); }).map(function (x, i) { return '<button data-pact="x' + i + '" title="' + esc(x.title || x.label) + '">' + (x.icon || ICON.bolt) + '<span>' + esc(x.label) + '</span></button>'; }).join('') +
        '<button data-pact="win" title="Open this page in a new window">' + ICON.out + '<span>New window</span></button></div></div>';
    }
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pact]'); if (!b) return;
      var k = b.getAttribute('data-pact'), acts = (A.bannerActions || []).filter(function (x) { return !x.when || x.when(); });
      if (k !== 'win') { var x = acts[+k.slice(1)]; if (x) x.run(); return; }
      window.open(location.href.replace(/(\/ps[pc]\/[^\/]+?)(?:_newwin|_\d+)?\//, '$1_newwin/'), '_blank');
    });

    /* ---------- skin for the page inside the frame ---------- */
    var cs = getComputedStyle(app);
    function v(n, d) { return (cs.getPropertyValue(n) || '').trim() || d; }
    var F = '"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif';
    /* the PSX mark (a rounded square with the P cut out) as a mask, so that it takes the accent colour */
    var PMARK = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 40 40%27%3E%3Cmask id=%27m%27%3E%3Crect width=%2740%27 height=%2740%27 rx=%2711%27 fill=%27%23fff%27/%3E%3Cpath d=%27M13 29V11h8.2c4.1 0 6.8 2.4 6.8 6s-2.7 6-6.8 6H17.6%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%273.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3Ccircle cx=%2727.5%27 cy=%2728%27 r=%272.6%27 fill=%27%23000%27/%3E%3C/mask%3E%3Crect width=%2740%27 height=%2740%27 rx=%2711%27 mask=%27url(%23m)%27/%3E%3C/svg%3E") center/contain no-repeat';
    var H = 'html.psx ', BTN =H + 'input[type="button"],' + H + 'input[type="submit"],' + H + 'input[type="reset"],' + H + 'a.PSPUSHBUTTON:not(:has(input))';
    var FIELD = H + 'input[type="text"],' + H + 'input[type="password"],' + H + 'input:not([type]),' + H + 'select,' + H + 'textarea';
    var SKIN = [
      'html.psx{--a:' + v('--accent', '#1557D6') + ';--ai:' + v('--accent-ink', '#0D3FA8') + ';--as:' + v('--accent-soft', '#E2ECFD') + ';--ink:' + v('--ink', '#0C1830') + ';--ink2:' + v('--ink2', '#2B3A55') + ';--mu:' + v('--muted', '#5D6C86') + ';--ln:' + v('--line', '#D9E2F0') + ';--ln2:' + v('--line2', '#E7EDF7') + ';--soft:' + v('--surface2', '#F6F9FE') + '}',
      'html.psx,html.psx body{background:transparent!important}',
      'html.psx-modal,html.psx-modal body{background:#fff!important}',
      'html.psx body{color:var(--ink)!important}',
      'html.psx-page body{margin:0!important;padding:0 8px 28px 0!important}',
      H + 'body,' + H + 'td,' + H + 'th,' + H + 'div,' + H + 'span,' + H + 'label,' + H + 'a,' + H + 'input,' + H + 'select,' + H + 'textarea,' + H + 'h1,' + H + 'h2,' + H + 'h3{font-family:' + F + '!important}',
      /* the page as one white card */
      'html.psx-page #win0divPAGECONTAINER{background:#fff;border:1px solid var(--ln);border-radius:14px;padding:16px 18px 14px;margin:0 0 14px;box-shadow:0 1px 2px rgba(16,28,40,.05);overflow-x:auto}',
      H + '.PSPAGECONTAINER,' + H + '.PSSRCHPAGE,' + H + 'table.PSPAGECONTAINER td{background-color:transparent}',
      /* labels and text */
      H + '.PSEDITBOXLABEL,' + H + '.PSDROPDOWNLABEL,' + H + '.PSLONGEDITLABEL,' + H + 'label.PSCHECKBOX,' + H + 'label.PSRADIOBUTTON,' + H + '.PSSRCHDROPDOWNLABEL{font-size:13px!important;font-weight:600!important;color:var(--ink2)!important}',
      H + '.PSEDITBOX_DISPONLY,' + H + '.PSDISABLED,' + H + '.PSTEXT,' + H + '.PALEVEL0SECONDARY,' + H + '.PSLONGEDITBOX,' + H + '.PSDROPDOWNLIST_DISPONLY{font-size:13px!important;color:var(--ink)!important}',
      H + '.PALEVEL0SECONDARY{font-weight:600!important}',
      H + 'a,' + H + '.PSHYPERLINK,' + H + 'a.PSHYPERLINK:link,' + H + 'a.PSHYPERLINK:visited{color:var(--a)!important;font-size:13px}',
      H + 'a.PSHYPERLINK:hover{color:var(--ai)!important}',
      /* fields */
      FIELD + '{border:1px solid #C5D0E2!important;border-radius:7px!important;background:#fff!important;color:var(--ink)!important;font-size:13px!important;padding:2px 8px!important;min-height:26px;box-sizing:border-box!important;box-shadow:none!important;outline:0}',
      H + 'select{padding:2px 4px!important}',
      /* PeopleSoft sizes text fields to their content (a date is exactly 10 characters wide): the padding goes outside that
         width, so nothing is cut off */
      H + 'input[type="text"],' + H + 'input[type="password"],' + H + 'input:not([type]),' + H + 'textarea{box-sizing:content-box!important;padding:2px 6px!important;min-height:20px}',
      FIELD.replace(/,/g, ':focus,') + ':focus{border-color:var(--a)!important;box-shadow:0 0 0 3px var(--as)!important}',
      H + 'input[disabled],' + H + 'select[disabled],' + H + 'textarea[disabled],' + H + 'input[readonly]{background:var(--soft)!important;color:var(--mu)!important}',
      H + 'input[type="checkbox"],' + H + 'input[type="radio"]{accent-color:var(--a);width:15px;height:15px;vertical-align:-2px}',
      /* buttons: the delivered <a> wrapper is cleared, the button inside is drawn new */
      H + 'a.PSPUSHBUTTON:has(input),' + H + 'a.PSPUSHBUTTONTB,' + H + 'a.PSPUSHBUTTONDISABLED,' + H + 'a.PSPUSHBUTTON:has(input) span,' + H + 'a.PSPUSHBUTTONTB span,' + H + 'a.PSPUSHBUTTONDISABLED span{background:none!important;border:0!important;box-shadow:none!important;padding:0!important}',
      BTN + '{height:30px!important;min-width:0;width:auto!important;padding:0 14px!important;margin:0 3px 0 0!important;border:1px solid #C5D0E2!important;border-radius:8px!important;background:#fff!important;color:var(--ink)!important;font-size:13px!important;font-weight:620!important;line-height:28px!important;cursor:pointer;box-shadow:0 1px 1px rgba(16,28,40,.04)!important;text-decoration:none!important;text-indent:0!important;display:inline-block;box-sizing:border-box!important}',
      BTN.replace(/,/g, ':hover,') + ':hover{border-color:var(--a)!important;background:var(--as)!important;color:var(--ai)!important}',
      H + 'a.PSPUSHBUTTON:not(:has(input)) *{background:none!important;border:0!important;color:inherit!important;font:inherit!important}',
      H + 'input[type="button"][disabled],' + H + 'input[type="submit"][disabled]{opacity:.5;cursor:default;background:var(--soft)!important;border-color:var(--ln)!important;color:var(--mu)!important}',
      /* the main action of the page */
      H + 'input[id="#ICSave"],' + H + 'input[id="#ICSearch"],' + H + 'input[id$="_SRCH_BTN"],' + H + 'input.PSPUSHBUTTONTBSEARCH,' + H + 'input[id="#ICOK"]{background:var(--a)!important;border-color:var(--a)!important;color:#fff!important}',
      H + 'input[id="#ICSave"]:hover,' + H + 'input[id="#ICSearch"]:hover,' + H + 'input[id$="_SRCH_BTN"]:hover,' + H + 'input.PSPUSHBUTTONTBSEARCH:hover,' + H + 'input[id="#ICOK"]:hover{background:var(--ai)!important;border-color:var(--ai)!important;color:#fff!important}',
      /* page tabs */
      H + '#win0divPSPANELTABS{margin:0 0 -1px 12px;position:relative}',
      H + '#PSTAB td{background:none!important;border:0!important;padding:0 2px 0 0!important}',
      H + '#PSTAB a{float:none!important;display:block;padding:8px 15px!important;border:1px solid transparent!important;border-bottom:0!important;border-radius:10px 10px 0 0!important;background:none!important;color:var(--ink2)!important;font-size:13.500px!important;font-weight:620!important;text-decoration:none!important;cursor:pointer}',
      H + '#PSTAB a span{background:none!important;border:0!important;padding:0!important;color:inherit!important;font:inherit!important}',
      H + '#PSTAB a:hover{background:var(--as)!important;color:var(--ai)!important}',
      H + '#PSTAB td.selectedtab a{background:#fff!important;border-color:var(--ln)!important;color:var(--a)!important;font-weight:720!important;box-shadow:inset 0 3px 0 var(--a)}',
      H + '#win0divPSPANELTABLINKS{display:none}', /* the same tabs again as text links: they are in the sidebar now */
      /* toolbar under the page */
      H + '.PSHEADERTOOLBARFRAME,' + H + '#win0divPSTOOLBAR{background:none!important;border:0!important}',
      H + '.PSHEADERTOOLBARFRAME{padding-top:12px!important;border-top:1px solid var(--ln2)!important}',
      /* group boxes */
      H + '.PSGROUPBOXWBO,' + H + '.PSGROUPBOXNBO{border:1px solid var(--ln)!important;border-radius:10px!important;border-collapse:separate!important;border-spacing:0;background:#fff!important;overflow:hidden}',
      H + '.PSGROUPBOX{border:0!important;background:transparent!important}',
      H + '.PSGROUPBOXLABEL,' + H + '.PAGROUPDIVIDER,' + H + '.PAGROUPBOXLABELLEVEL1,' + H + '.PAGROUPBOXLABELLEVEL2,' + H + '.PAGROUPBOXLABELLEVEL3,' + H + 'td.PAGROUPBOXLABEL{background:var(--soft)!important;background-image:none!important;color:var(--ink)!important;font-size:13.500px!important;font-weight:720!important;border:0!important;border-bottom:1px solid var(--ln)!important;padding:7px 12px!important}',
      H + '.PSLEFTCORNER,' + H + '.PSRIGHTCORNER{background:none!important}',
      /* grids and scroll areas */
      H + '[class*="GRIDWBO"],' + H + '[class*="SCROLLAREABODYWBO"],' + H + '.PSSRCHRESULTSWBO{border:1px solid var(--ln)!important;border-radius:10px!important;border-collapse:separate!important;border-spacing:0;background:#fff!important;overflow:hidden}',
      H + '[class*="GRIDLABEL"],' + H + '[class*="SCROLLAREAHEADER"],' + H + '[class*="GRIDNAVIGATIONBAR"],' + H + '.PSSRCHRESULTSTITLE{background:#fff!important;background-image:none!important;color:var(--ink)!important;font-size:13px!important;font-weight:700!important;border:0!important;border-bottom:1px solid var(--ln)!important}',
      H + 'a[class*="GRIDLABEL"]{border:0!important;color:var(--a)!important;font-weight:600!important}',
      H + 'th[class*="GRIDCOLUMNHDR"],' + H + 'td[class*="GRIDCOLUMNHDR"],' + H + '.PSSRCHRESULTSHDR{background:var(--soft)!important;background-image:none!important;color:var(--ink2)!important;font-size:12.500px!important;font-weight:680!important;border:0!important;border-bottom:1px solid var(--ln)!important;padding:7px 8px!important;text-align:left}',
      H + 'th[class*="GRIDCOLUMNHDR"] *,' + H + '.PSSRCHRESULTSHDR *{color:var(--ink2)!important;font-weight:680!important;font-size:12.500px!important;background:none!important}',
      H + 'td[class*="GRIDROW"],' + H + 'td[class*="GRIDODDROW"],' + H + 'td[class*="GRIDEVENROW"],' + H + '.PSSRCHRESULTSODDROW,' + H + '.PSSRCHRESULTSEVENROW{background:#fff!important;border:0!important;border-bottom:1px solid var(--ln2)!important;padding-top:4px!important;padding-bottom:4px!important;font-size:13px!important}',
      H + 'tr[id^="tr"]:hover>td[class*="GRIDROW"]{background:var(--as)!important}',
      H + 'td[class*="GRIDROW"] input[type="text"],' + H + 'td[class*="GRIDODDROW"] input[type="text"],' + H + 'td[class*="GRIDEVENROW"] input[type="text"]{padding:2px 4px!important;border-radius:6px!important}', /* grid cells are sized to the character: keep the room for the text */
      H + '.PSGRIDCOUNTER{color:var(--mu)!important;font-size:12px!important}',
      /* search page */
      H + '.PSSRCHTITLE,' + H + 'h1.PSSRCHTITLE{color:var(--ink)!important;font-size:18px!important;font-weight:740!important;letter-spacing:-.010em}',
      H + '.PSSRCHSUBTITLE{color:var(--ink)!important;font-size:14px!important;font-weight:700!important}',
      H + '.PSSRCHINSTRUCTIONS,' + H + '.PAPAGEINSTRUCTIONS{color:var(--mu)!important;font-size:13px!important}',
      H + '.PSSRCHPAGEWBO,' + H + '.PTS_CRITERIA_GBWBO{border:1px solid var(--ln)!important;border-radius:10px!important;border-collapse:separate!important;background:var(--soft)!important}',
      H + 'hr.PSHORIZONTALRULE,' + H + '.PSHORIZONTALRULE{border:0!important;border-top:1px solid var(--ln)!important;height:0!important;background:none!important}',
      H + '.PAPAGETITLE,' + H + '.PSPAGETITLE{color:var(--ink)!important;font-size:17px!important;font-weight:740!important}',
      H + '.PSERRORTEXT,' + H + '.PSERROR{color:#C0291C!important}',
      /* PeopleSoft's "Saved" box (top right after a save): the old pop-box images make way for a pill; it turns green with a
         check once the text says Saved (class set in skin()). PeopleSoft still decides when it shows and where. */
      H + '#SAVED_win0{right:10px!important;z-index:1000}',
      H + '#SAVED_win0 table{border-collapse:separate!important;border-spacing:0;background:#fff!important;border:1px solid var(--ln)!important;border-radius:999px!important;box-shadow:0 12px 28px -12px rgba(8,22,66,.4),0 1px 3px rgba(8,22,66,.08)}',
      H + '#SAVED_win0 td{background:none!important;background-image:none!important;padding:0!important;height:auto!important}',
      H + '#SAVED_win0 tr>td:not(#saveWait_win0):not(:has(#ptStatusText_win0)){display:none!important}', /* pop-box edges and the spacer cell */
      H + '#saveWait_win0{width:auto!important;padding:0 0 0 12px!important}' + H + '#saveWait_win0 img{display:none!important}',
      H + '#saveWait_win0:before{content:"";display:inline-block;width:15px;height:15px;box-sizing:border-box;border:2.2px solid var(--as,#E2ECFD);border-top-color:var(--a,#1557D6);border-radius:50%;vertical-align:middle;animation:psx-spin .75s linear infinite}',
      /* PeopleSoft's processing indicator (WAIT_win0, an animated GIF in a box at the top right): the PSX mark in a small
         card in the middle of the page, with a ring turning round it and a light veil over the page. PeopleSoft still
         decides when it shows; it appears after 0.3 s, so that quick trips to the server do not flash. */
      H + '#WAIT_win0{position:fixed!important;top:50%!important;left:50%!important;right:auto!important;width:88px!important;height:88px!important;margin:-44px 0 0 -44px!important;padding:0!important;border-radius:26px;background:rgba(255,255,255,.95)!important;box-shadow:0 0 0 100vmax rgba(240,244,251,.3),0 18px 44px -14px rgba(8,22,66,.38),0 0 0 1px rgba(8,22,66,.06)!important;pointer-events:none;animation:psx-pop .22s .3s both}',
      H + '#WAIT_win0 img{display:none!important}',
      H + '#WAIT_win0:before{content:"";position:absolute;left:24px;top:24px;width:40px;height:40px;background:var(--a,#1557D6);-webkit-mask:' + PMARK + ';mask:' + PMARK + ';animation:psx-breathe 1.4s ease-in-out infinite}',
      H + '#WAIT_win0:after{content:"";position:absolute;left:9px;top:9px;width:70px;height:70px;box-sizing:border-box;border:3px solid rgba(21,87,214,.13);border-top-color:var(--a,#1557D6);border-radius:50%;animation:psx-spin .85s linear infinite}',
      '@keyframes psx-spin{to{transform:rotate(360deg)}}',
      '@keyframes psx-pop{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:none}}',
      '@keyframes psx-breathe{0%,100%{transform:scale(.9)}50%{transform:scale(1)}}',
      '@media (prefers-reduced-motion:reduce){' + H + '#WAIT_win0:before{animation:none}' + H + '#WAIT_win0:after{animation-duration:2.5s}' + H + '#saveWait_win0:before{animation-duration:2s}}',
      H + '#ptStatusText_win0{display:inline-flex!important;align-items:center;gap:8px;padding:8px 16px 8px 12px!important;font-size:13.5px!important;font-weight:650!important;color:var(--ink)!important;background:none!important;white-space:nowrap}',
      H + '#SAVED_win0.psx-saved table{background:#EAF7F0!important;border-color:#BFE3CF!important}' + H + '#SAVED_win0.psx-saved #saveWait_win0{display:none!important}',
      H + '#SAVED_win0.psx-saved #ptStatusText_win0{color:#146C43!important;padding-left:10px!important}',
      H + '#SAVED_win0.psx-saved #ptStatusText_win0:before{content:"";flex:none;width:20px;height:20px;border-radius:50%;background:#1F8A5B url("data:image/svg+xml,%3Csvg xmlns=\'http:%2F%2Fwww.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M5.500 12.500l4 4L18.500 8\'/%3E%3C/svg%3E") center/13px no-repeat}'
    ].join('\n');

    /* other PSX files (hover cards, ...) are told about every page or pop-up document that gets the skin */
    var docHooks = [], docs = [];
    A.bannerActions = A.bannerActions || []; A.refreshBanner = function () { last = null; tick(); };
    A.frameDoc = frameDoc;
    A.onDoc = function (f) { docHooks.push(f); docs.forEach(function (x) { if (x.d.defaultView) { try { f(x.d, x.k); } catch (e) { } } }); };
    function skin(d, kind) {
      if (!d || !d.head || d.getElementById('psx-skin')) return;
      var s = d.createElement('style'); s.id = 'psx-skin'; s.textContent = SKIN; d.head.appendChild(s);
      d.documentElement.classList.add('psx', 'psx-' + kind);
      /* the "Saved" box: green with a check while its text says Saved. The skin often goes in while the page is still
         arriving, before PeopleSoft has written the box (near the end of the page), so look again once it has loaded. */
      var watchSaved = function () {
        var sv = d.getElementById('SAVED_win0'); if (!sv || sv._psxSaved || !window.MutationObserver) return; sv._psxSaved = true;
        var savedMark = function () { sv.classList.toggle('psx-saved', /\bsaved\b/i.test(sv.textContent || '')); };
        new MutationObserver(savedMark).observe(sv, { childList: true, subtree: true, characterData: true }); savedMark();
      };
      watchSaved(); if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', watchSaved);
      docs = docs.filter(function (x) { return x.d.defaultView; }); docs.push({ d: d, k: kind });
      docHooks.forEach(function (f) { try { f(d, kind); } catch (e) { } });
      if (d._psxKeys) return; d._psxKeys = true;
      d.addEventListener('keydown', function (e) { /* keys typed inside the frame never reach the bars: pass Ctrl+K on */
        if (A.host.style.display === 'none') return;
        if ((e.ctrlKey || e.metaKey) && !e.altKey && String(e.key).toLowerCase() === 'k') { e.preventDefault(); window.focus(); $('q').focus(); $('q').select(); }
      }, true);
      d.addEventListener('mousedown', function () { A.closeMega(); A.closeQab(); A.closePal(); A.closeWs(); }, true);
    }

    /* ---------- keep the bars in step with the frame ---------- */
    /* No steady timer: a change observer on the page in the frame (tabs replaced, current tab changed, title appearing)
       and one on the outer page (PeopleSoft pop-up windows) call tick(). While a new page is arriving in the frame or in a
       pop-up, a short fast check (every 50 ms for up to 4 s) puts the skin in before it is seen. A 2 s safety check stays. */
    var last = null, obsDoc = null, mo = null, pend = null, fastUntil = 0, fastT = null;
    function schedule() { if (pend) return; pend = setTimeout(function () { pend = null; tick(); }, 60); }
    function fast() {
      fastUntil = Date.now() + 4000; if (fastT) return;
      (function run() { tick(); fastT = Date.now() < fastUntil ? setTimeout(run, 50) : null; })();
    }
    function watch(d) {
      if (!d || d === obsDoc || !d.documentElement) return;
      obsDoc = d;
      if (mo) mo.disconnect();
      if (window.MutationObserver) { mo = new MutationObserver(schedule); mo.observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected'] }); }
      try { frame.contentWindow.addEventListener('pagehide', fast); } catch (e) { } /* the page in the frame is about to be replaced */
    }
    function tick() {
      var d = frameDoc(), tabs = [], sub = '';
      if (d && d.documentElement) {
        watch(d);
        skin(d, 'page');
        if (d.body) {
          tabs = readTabs(d);
          var cur = tabs.filter(function (t) { return t.cur; })[0], h = d.querySelector('.PSSRCHTITLE');
          sub = cur ? cur.label : h ? (h.textContent || '').replace(/\s+/g, ' ').trim() : '';
          if (sub === TITLE) sub = '';
        }
      }
      [].forEach.call(document.querySelectorAll('#pt_modals iframe,iframe[id^="ptModFrame"]'), function (f) { /* lookups and secondary pages */
        if (!f._psxL) { f._psxL = true; f.addEventListener('load', fast); }
        try { skin(f.contentDocument, 'modal'); } catch (e) { }
      });
      var sig = JSON.stringify([tabs, sub, A.state.notif]);
      if (sig === last) return;
      last = sig; renderSide(tabs); renderBanner(sub);
    }
    fast(); /* the page in the frame is usually still arriving now */
    frame.addEventListener('load', fast);
    if (window.MutationObserver) new MutationObserver(function (recs) { /* pop-up windows open in the outer page: react only to new frames */
      for (var i = 0; i < recs.length; i++) for (var k = 0; k < recs[i].addedNodes.length; k++) {
        var n = recs[i].addedNodes[k];
        if (n.nodeType === 1 && (n.tagName === 'IFRAME' || (n.querySelector && n.querySelector('iframe')))) return fast();
      }
    }).observe(document.body, { childList: true, subtree: true });
    if (A.onData) A.onData(schedule); /* notification count arrived */
    setInterval(tick, 2000);

    /* page background follows the colour design */
    var bg = document.createElement('style'); bg.id = 'psx-shell-bg';
    bg.textContent = 'html,body{background:' + v('--bg', '#F1F5FC') + '!important}body:before,body:after{display:none!important}' +
      /* PeopleSoft's own message boxes and pop-up window frames are drawn in this outer page, not in the content frame */
      '#pt_modalMask{background:#0B1638!important}' +
      '#pt_modals .PSMODALTABLE{border:0!important;border-radius:14px!important;overflow:hidden!important;background:#fff!important;box-shadow:0 24px 60px -16px rgba(8,22,66,.5),0 0 0 1px rgba(8,22,66,.08)!important}' +
      '#pt_modals .PSMODALHEADER{background:#fff!important;background-image:none!important;border:0!important;border-bottom:1px solid ' + v('--line2', '#E7EDF7') + '!important}' +
      '#pt_modals #popupTitleBarLeftImage,#pt_modals #popupTitleBarRightImage{background:none!important}' +
      '#pt_modals .PSMODALTITLE,#pt_modals .PTPOPUP_TITLE{background:none!important;color:' + v('--ink', '#0C1830') + '!important;font:650 14.5px "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important}' +
      '#pt_modals .PSMODALCONTENT{background:#fff!important;font-family:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important}' +
      '#pt_modals #alertmsg,#pt_modals .popupText{color:' + v('--ink2', '#2B3A55') + '!important;font:13.5px/1.5 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important}' +
      '#pt_modals #okbutton{text-align:right!important;padding:6px 16px 14px!important}#pt_modals #okbutton a{float:none!important;display:inline-block!important}' +
      '#pt_modals a.PSPUSHBUTTON,#pt_modals a.PSPUSHBUTTON span{background:none!important;border:0!important;box-shadow:none!important;padding:0!important}' +
      '#pt_modals input[type="button"]{height:32px!important;min-width:76px;padding:0 18px!important;margin:0 4px!important;border:1px solid ' + v('--accent', '#1557D6') + '!important;border-radius:8px!important;background:' + v('--accent', '#1557D6') + '!important;color:#fff!important;font:620 13px "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important;cursor:pointer}' +
      '#pt_modals input[type="button"]:hover{filter:brightness(.92)}' +
      '#pt_modals input[type="button"][value="Cancel"],#pt_modals input[type="button"][value="No"]{background:#fff!important;color:' + v('--ink', '#0C1830') + '!important;border-color:#C5D0E2!important}' +
      msgSheet();
    document.head.appendChild(bg);

    /* ---------- phone: PeopleSoft's message boxes (warning, error, "save your changes?") as a sheet from the bottom ---------- */
    /* The outer page is laid out 980 pixels wide and shown zoomed out on a phone, so every size here is multiplied by that
       zoom (Z) to come out at the phone's own size. Only the look changes: the box, its text and its OK / Cancel buttons are
       PeopleSoft's, and PeopleSoft still opens and closes it. A class gives the icon: error, warning, or information. */
    function msgSheet() {
      var Z = CFG.phone && CFG.phoneZoom > 1 ? CFG.phoneZoom : 0; if (!Z) return '';
      var px = function (n) { return Math.round(n * Z * 10) / 10 + 'px'; }, M = '#pt_modals .PSMODALTABLE:has(#alertmsg)';
      var FONT = '"Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,Roboto,sans-serif', A = v('--accent', '#1557D6');
      var ico = function (path, stroke) { return 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27' + stroke + '%27 stroke-width=%272.4%27 stroke-linecap=%27round%27%3E%3Cpath d=%27' + path + '%27/%3E%3C/svg%3E")'; };
      var I_INFO = ico('M12 11v6M12 7.5h.01', '%231557D6'), I_BANG = function (c) { return ico('M12 7v6.5M12 17h.01', c); };
      return [
        M + '{position:fixed!important;left:0!important;right:0!important;top:auto!important;bottom:0!important;width:auto!important;max-width:none!important;height:auto!important;padding:' + px(8) + ' ' + px(20) + ' ' + px(22) + '!important;border-radius:' + px(24) + ' ' + px(24) + ' 0 0!important;background:#fff!important;box-shadow:0 -' + px(14) + ' ' + px(44) + ' rgba(8,16,40,.3)!important;box-sizing:border-box!important;max-height:88%;overflow:auto!important;font-family:' + FONT + '!important;animation:psx-msg-up .24s ease both}',
        M + ':before{content:"";display:block;width:' + px(40) + ';height:' + px(5) + ';margin:0 auto ' + px(14) + ';border-radius:' + px(3) + ';background:#D9E2F0}',
        /* the title line: an icon and the title (Warning, Error, Message) */
        M + ' .PSMODALHEADER{display:flex!important;align-items:center;gap:' + px(12) + ';height:auto!important;padding:0 0 ' + px(10) + '!important;border:0!important;background:none!important}',
        M + ' .PSMODALHEADER>div{float:none!important;height:auto!important}',
        M + ' #popupTitleBarLeftImage,' + M + ' #popupTitleBarRightImage{display:none!important}',
        M + ' .PSMODALTITLE{float:none!important;width:auto!important;cursor:default!important}',
        M + ' .PTPOPUP_TITLE{font:700 ' + px(19) + '/1.25 ' + FONT + '!important;color:#0C1830!important}',
        M + ' .PSMODALHEADER:before{content:"";flex:none;width:' + px(40) + ';height:' + px(40) + ';border-radius:50%;background:#E2ECFD ' + I_INFO + ' center/' + px(24) + ' no-repeat}',
        M + '.psx-msg-warn .PSMODALHEADER:before{background:#FFF1D6 ' + I_BANG('%23B26A00') + ' center/' + px(24) + ' no-repeat}',
        M + '.psx-msg-err .PSMODALHEADER:before{background:#FDE4E2 ' + I_BANG('%23C0291C') + ' center/' + px(24) + ' no-repeat}',
        /* the message */
        M + ' .PSMODALCONTENT{width:auto!important;height:auto!important;max-height:none!important;overflow:visible!important;padding:0!important;border:0!important;background:none!important}',
        M + ' #alertmsg{width:auto!important;padding:0 0 ' + px(16) + '!important}',
        M + ' #alertmsg,' + M + ' #alertmsg .popupText{font:450 ' + px(16) + '/1.5 ' + FONT + '!important;color:#2B3A55!important}',
        /* the buttons: full width, the first (OK, Yes) filled; Cancel and No light */
        M + ' #alertbutton,' + M + ' #okbutton{display:flex!important;flex-direction:column;gap:' + px(10) + ';float:none!important;width:auto!important;height:auto!important;padding:' + px(4) + ' 0 0!important;text-align:center!important}',
        M + ' #alertbutton a,' + M + ' #okbutton a,' + M + ' #alertbutton a>span,' + M + ' #okbutton a>span{display:block!important;float:none!important;width:100%!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;background:none!important}',
        M + ' input[type="button"]{display:block!important;width:100%!important;min-width:0!important;height:' + px(50) + '!important;margin:0!important;padding:0 ' + px(16) + '!important;border:0!important;border-radius:' + px(14) + '!important;background:' + A + '!important;color:#fff!important;font:650 ' + px(16.5) + ' ' + FONT + '!important}',
        M + ' input[type="button"][value="Cancel"],' + M + ' input[type="button"][value="No"]{background:#EEF2F8!important;color:#0C1830!important}',
        M + ' input[type="button"]:focus{outline:0!important;box-shadow:0 0 0 ' + px(3) + ' rgba(21,87,214,.25)!important}', /* PeopleSoft puts the focus on OK */
        /* the PSX explanation (psx-explain.js) at the same size */
        M + ' #psx-explain{margin:0 0 ' + px(14) + '!important;padding:' + px(12) + ' ' + px(14) + '!important;border-radius:' + px(14) + '!important;font-size:' + px(14) + '!important}',
        M + ' #psx-explain .h{font-size:' + px(12) + '!important;margin-bottom:' + px(4) + '!important}',
        M + ' #psx-explain .h svg{width:' + px(15) + '!important;height:' + px(15) + '!important}',
        M + ' #psx-explain p{margin:0 0 ' + px(10) + '!important;font-size:' + px(14.5) + '!important;line-height:1.45!important}',
        M + ' #psx-explain .a{gap:' + px(8) + '!important}',
        M + ' #psx-explain button,' + M + ' #psx-explain a.l{height:' + px(40) + '!important;padding:0 ' + px(14) + '!important;border-radius:' + px(10) + '!important;font-size:' + px(14) + '!important}',
        '@keyframes psx-msg-up{from{transform:translateY(100%)}to{transform:none}}',
        '@media (prefers-reduced-motion:reduce){' + M + '{animation:none}}'
      ].join('');
    }
    if (CFG.phone && CFG.phoneZoom > 1 && window.MutationObserver) { /* the icon follows the title PeopleSoft gives the box */
      var msgT = null;
      new MutationObserver(function () {
        if (msgT) return;
        msgT = setTimeout(function () {
          msgT = null;
          [].forEach.call(document.querySelectorAll('#pt_modals .PSMODALTABLE'), function (m) {
            if (!m.querySelector('#alertmsg')) return;
            var t = ((m.querySelector('.PTPOPUP_TITLE') || {}).textContent || '').trim();
            m.classList.toggle('psx-msg-err', /error|fehler|erreur|errore|fout/i.test(t));
            m.classList.toggle('psx-msg-warn', /warn|avertissement|advertencia|aviso|waarschuwing/i.test(t));
          });
        }, 30);
      }).observe(document.body, { childList: true, subtree: true });
    }

    /* ---------- delivered header on demand (Add to favorites, My Preferences, NavBar, notifications) ---------- */
    var back = null;
    A.shellNative = function (on) {
      if (CFG.shellStyle) CFG.shellStyle.disabled = !!on;
      bg.disabled = !!on; A.host.style.display = on ? 'none' : '';
      if (on && !back) {
        back = document.createElement('button'); back.type = 'button'; back.id = 'psx-back'; back.textContent = 'New design';
        back.style.cssText = 'position:fixed;z-index:2147483600;left:16px;bottom:16px;height:36px;padding:0 16px;border:0;border-radius:999px;background:#131920;color:#fff;font:600 13px Segoe UI,Arial,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.3)';
        back.onclick = function () { A.shellNative(false); };
        document.body.appendChild(back);
      }
      if (back) back.style.display = on ? '' : 'none';
      try { window.dispatchEvent(new Event('resize')); } catch (e) { } /* the delivered page sizes the frame itself again */
    };
    window.__PSX_SHELL_READY__ = true;
  }
  boot();
})();
