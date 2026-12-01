/* psx-phone.js : PSX on a phone. Loads after psx.js, psx-modes.js and psx-themes.js; does nothing on larger screens.
   The loader decides what a phone is (psx-live.loader.js: a window narrower than minWidth, or a phone-sized screen).
     - homepage  : compact top bar (logo, search, notifications, account), the workspaces as chips, tiles two by two,
                   the cards below them, and a tab bar at the bottom: Home, Search, Navigator, Favorites, Recent
     - Navigator : full screen, one level at a time: the areas with their page counts, then folders and pages, a path to
                   go back up, and a search box that searches the level you are in. Recently visited pages come first.
     - Fluid page: PeopleSoft's own header is the bar (Back, title, Actions menu); the PSX button at its right end opens
                   the PSX menu (search, Home, Navigator, Recent, Favorites, notifications, account)
     - classic   : the phone bar above the page, which the phone shows zoomed out as delivered (classic pages are not
                   made for phones); the bar is drawn at the phone's own size
     - lists     : Recently visited, Favorites, notifications and the account menu open as sheets from the bottom
   Only the look and the way in change: the menu, the pages and PeopleSoft's own buttons are the same. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !window.__PSX_THEMES_READY__) return setTimeout(boot, 60);
    if (!A.phone || window.__PSX_PHONE__) return;
    window.__PSX_PHONE__ = true;
    var root = A.root, esc = A.esc, ICON = A.ICON, ORIGIN = A.ORIGIN, fmt = A.fmt, CFG = window.__PSX_CFG__ || {};
    function $(id) { return root.getElementById(id); }
    var app = $('app'), HOME = !A.lite, FLUID = !!A.fluid, CLASSIC = !!A.shell;
    var X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', BACK = '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>';
    var PMARK = '<svg class="bmk" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11"/><path d="M13 29V11h8.2c4.1 0 6.8 2.4 6.8 6s-2.7 6-6.8 6H17.6"/><circle cx="27.5" cy="28" r="2.6"/></svg>';
    var P = '.app.phone ';

    var st = document.createElement('style');
    st.textContent = [
      /* what a phone does not show: the wide search box (a button opens it), the sidebar, tabs, menu bars, switchers */
      P + '.search,' + P + '.navbtn,' + P + '#bRec,' + P + '#bFav,' + P + '#bTips,' + P + '.ws,' + P + '.mb,' + P + '.bc,' + P + '.side,' + P + '.tree,' + P + '.modes,' + P + '.themes,' + P + '.hint,' + P + '.hws,' + P + '.pbn,' + P + '.fab,' + P + '.scrim,' + P + '.mega,' + P + '.fly,' + P + '.wsp,' + P + '.mc,' + P + '.kbd{display:none!important}',
      P + 'input{font-size:16px!important}', /* smaller text makes the phone zoom in when the box is touched */
      /* top bar */
      P + '.bar{height:56px;gap:2px;padding:0 6px 0 14px}' + P + '.brand{margin-right:auto;font-size:19px}' + P + '.brand i{display:none}',
      P + '.ib{width:42px;height:42px;border-radius:12px}' + P + '.ib svg{width:22px;height:22px}' + P + '.av{width:34px;height:34px;margin:0 4px 0 6px;font-size:12.5px}',
      /* homepage */
      '.app.phone:not(.lite):not(.shell) .home{display:block;margin-left:0!important;padding:14px 14px calc(96px + env(safe-area-inset-bottom))}',
      P + '.hero{padding:18px;border-radius:20px;gap:14px;margin-bottom:14px;align-items:center}' + P + '.hero h1{font-size:21px;line-height:1.2}' + P + '.hero p{font-size:13px;margin-top:4px}',
      P + '.hav{width:48px;height:48px;font-size:17px}',
      P + '.wchips{display:flex;gap:8px;overflow-x:auto;margin:0 -14px 16px;padding:2px 14px;scrollbar-width:none}' + P + '.wchips::-webkit-scrollbar{display:none}',
      P + '.wchip{flex:none;height:38px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font-weight:640;font-size:13.5px;color:var(--ink2);white-space:nowrap}',
      P + '.wchip.on{background:var(--accent);border-color:var(--accent);color:var(--on-top,#fff)}',
      P + '.kpis{grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px}' + P + '.kpi{padding:12px;gap:10px;border-radius:16px}' + P + '.kpi .ki{width:38px;height:38px;border-radius:11px}' + P + '.kpi .ki svg{width:20px;height:20px}',
      P + '.kpi b{font-size:20px}' + P + '.kpi div span{font-size:12px;white-space:normal;line-height:1.25}' + P + '.kpi i,' + P + '.kpi>svg{display:none}' + P + '.kpi:hover,' + P + '.tile:hover{transform:none}',
      P + '.shx{margin-bottom:12px;align-items:center}' + P + '.shx h2{font-size:19px}' + P + '.shx p{font-size:13px}' + P + '.shx button{font-size:13px}',
      P + '.tiles{grid-template-columns:1fr 1fr;gap:10px}',
      P + '.tile{flex-direction:column;align-items:flex-start;gap:10px;padding:14px 12px 13px;min-height:124px;border-radius:16px}' + P + '.tile .ic{width:44px;height:44px;border-radius:12px}' + P + '.tile .ic img{width:28px;height:28px}',
      P + '.tile b{font-size:14px;line-height:1.25}' + P + '.tile i{font-size:11.5px}' + P + '.tile .go{display:none}' + P + '.tile .tx{width:100%}',
      P + 'aside{margin-top:6px}' + P + '.card{padding:16px;border-radius:18px;margin-bottom:12px}' + P + '.li,' + P + '.at{min-height:44px}',
      /* tab bar */
      '.tabbar{position:fixed;left:0;right:0;bottom:0;z-index:35;display:flex;align-items:stretch;background:color-mix(in srgb,var(--surface) 94%,transparent);-webkit-backdrop-filter:saturate(1.4) blur(14px);backdrop-filter:saturate(1.4) blur(14px);border-top:1px solid var(--line);padding:4px 6px calc(4px + env(safe-area-inset-bottom))}',
      '.ptab{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:56px;font-size:11px;font-weight:650;color:var(--muted);border-radius:12px;min-width:0}',
      '.ptab svg{width:23px;height:23px}.ptab.on{color:var(--accent-ink)}.ptab.on svg{stroke-width:2}',
      '.ptab .ptabi{width:50px;height:32px;border-radius:12px;display:grid;place-items:center;background:var(--accent);color:var(--on-top,#fff);box-shadow:0 6px 14px -6px var(--accent)}.ptab.tnav{color:var(--ink2)}',
      /* sheets from the bottom: the lists (#qab) and the PSX menu (.hub) */
      P + '#qab,.hub{position:fixed;left:0!important;right:0;top:auto!important;bottom:0;width:auto!important;max-height:82%;overflow:auto;border-radius:22px 22px 0 0;border:0;padding:6px 12px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -18px 48px rgba(8,16,40,.28);z-index:80;animation:psu .22s ease}',
      P + '#qab:before,.hub:before{content:"";display:block;width:40px;height:5px;border-radius:3px;background:var(--line);margin:2px auto 10px}',
      P + '.pr{padding:10px;min-height:52px}' + P + '.pr .pi{width:38px;height:38px;border-radius:11px}' + P + '.pr .pi svg{width:19px;height:19px}' + P + '.pr kbd,' + P + '.pfoot{display:none}',
      '.pscrim{display:none;position:fixed;inset:0;background:rgba(8,14,30,.42);z-index:79}.pscrim.on{display:block}',
      /* search: the search box becomes a full-screen page with Cancel */
      P + '.pcan{display:none;height:40px;padding:0 8px 0 10px;align-items:center;font-weight:650;color:var(--accent-ink);flex:none}',
      P + '.psb{display:grid}',
      '.app.phone.psearch .top{display:block!important;position:fixed!important;left:0;right:0;top:0;z-index:90;background:var(--surface)!important;border-bottom:1px solid var(--line);pointer-events:auto}',
      '.app.phone.psearch .bar>*{display:none!important}.app.phone.psearch .bar>.search{display:block!important;flex:1;max-width:none;margin:0}.app.phone.psearch .bar>.pcan{display:flex!important}',
      '.app.phone.psearch .bar{padding:0 6px 0 12px}.app.phone.psearch .search input{height:42px;background:var(--line2)!important;border-color:transparent!important;color:var(--ink)!important;padding-right:12px;border-radius:12px}',
      '.app.phone.psearch .search input::placeholder{color:var(--muted)!important}.app.phone.psearch .search svg{color:var(--muted)!important;top:12px}',
      P + '#pal{position:fixed;top:56px!important;left:0!important;right:0;bottom:0;width:auto!important;max-height:none;border-radius:0;border:0;box-shadow:none;padding:6px 8px calc(20px + env(safe-area-inset-bottom));z-index:89;overflow:auto}',
      /* Navigator */
      '.pn{position:fixed;inset:0;z-index:85;display:none;flex-direction:column;background:var(--bg);color:var(--ink)}.pn.on{display:flex;animation:pin .22s ease}',
      '.pnh{flex:none;background:var(--surface);border-bottom:1px solid var(--line);padding:6px 12px 12px}.app.th-top .pnh{background:var(--top);color:#fff;border-bottom:0}',
      '.pnr1{display:flex;align-items:center;gap:6px;min-height:50px}',
      '.pnx{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none}.pnx:active{background:rgba(127,127,127,.2)}.pnx svg{width:22px;height:22px}',
      '.pnt1{flex:1;min-width:0;padding-left:2px}.pnt1 b{display:block;font-size:19px;font-weight:760;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pnt1 i{display:block;font-style:normal;font-size:12.5px;opacity:.78}',
      '.pncr{display:flex;align-items:center;gap:1px;overflow-x:auto;white-space:nowrap;padding:0 0 8px;scrollbar-width:none;font-size:13px}.pncr::-webkit-scrollbar{display:none}',
      '.pncr button{padding:4px 8px;border-radius:8px;font-weight:620;opacity:.88;flex:none}.pncr button:active{background:rgba(127,127,127,.2)}.pncr svg{width:12px;height:12px;opacity:.6;flex:none}',
      '.pns{position:relative;display:block;margin-top:4px}.pns svg{position:absolute;left:13px;top:12px;width:19px;height:19px;color:var(--muted)}',
      '.pns input{width:100%;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--surface2,#F7F8FA);padding:0 14px 0 42px;font:inherit;font-size:16px;color:var(--ink);outline:none;-webkit-appearance:none;appearance:none}',
      '.app.th-top .pns input{background:#fff;border-color:#fff}.app.th-midnight .pns input{background:var(--surface);border-color:var(--line)}.pns input:focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 35%,transparent)}',
      '.pnb{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:4px 14px calc(28px + env(safe-area-inset-bottom))}',
      '.pnb.fwd{animation:pfw .2s ease}.pnb.bwd{animation:pbw .2s ease}',
      '.pnl{display:flex;font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);padding:16px 6px 8px}.pnl span{margin-left:auto;letter-spacing:0;font-weight:600}',
      '.pg{background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}',
      '.pnr{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:10px 12px;text-align:left;color:var(--ink);border-top:1px solid var(--line2)}.pg>.pnr:first-child{border-top:0}.pnr:active{background:var(--hover)}',
      '.pnr>svg{width:18px;height:18px;color:var(--muted)}',
      '.pni{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c,var(--accent)) 14%,var(--surface));color:var(--c,var(--accent))}.pni svg{width:21px;height:21px}',
      '.pgi{background:var(--line2);color:var(--ink2)}',
      '.pntx{flex:1;min-width:0}.pntx b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:640;font-size:15px;line-height:1.3}',
      '.pntx i{display:block;font-style:normal;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}',
      '.pnrec{display:flex;gap:8px;overflow-x:auto;margin:0 -14px;padding:0 14px 2px;scrollbar-width:none}.pnrec::-webkit-scrollbar{display:none}',
      '.prc{flex:none;max-width:230px;display:flex;align-items:center;gap:8px;height:42px;padding:0 15px 0 12px;border-radius:999px;background:var(--surface);border:1px solid var(--line);font-weight:620;font-size:13.5px;color:var(--ink2)}',
      '.prc svg{width:16px;height:16px;color:var(--accent)}.prc span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.pne{padding:40px 16px;text-align:center;color:var(--muted)}',
      /* Navigator styles: grid, search first, tree */
      '.agrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.agt{display:flex;flex-direction:column;align-items:flex-start;gap:9px;padding:14px 12px 12px;border-radius:16px;background:var(--surface);border:1px solid var(--line);text-align:left;min-height:124px;color:var(--ink);min-width:0}.agt:active{background:var(--hover)}',
      '.agt .pni{width:44px;height:44px;border-radius:13px}.agt .pni svg{width:23px;height:23px}',
      '.agt b{font-weight:680;font-size:14.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.agt i{font-style:normal;font-size:12px;color:var(--muted);margin-top:auto}',
      '.sgs{display:flex;flex-wrap:wrap;gap:8px}.sg{height:38px;padding:0 14px 0 11px;border-radius:999px;background:var(--surface);border:1px solid var(--line);font-weight:620;font-size:14px;color:var(--ink2);display:inline-flex;align-items:center;gap:7px}.sg svg{width:15px;height:15px;color:var(--accent)}.sg:active{background:var(--accent-soft)}',
      '.pnh.big{padding-top:14px;padding-bottom:16px}.pnh.big .pnt1 b{font-size:26px}.pnh.big .pns input{height:54px;font-size:17px;border-radius:15px}.pnh.big .pns svg{top:17px}',
      '.pnr.slim{min-height:52px;padding:6px 12px}.pni.sm{width:32px;height:32px;border-radius:10px}.pni.sm svg{width:18px;height:18px}',
      '.cnt{font-style:normal;font-size:12px;font-weight:650;color:var(--muted);background:var(--line2);border-radius:999px;padding:1px 8px;flex:none}',
      '.ptr{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:7px 12px 7px calc(8px + var(--d) * 18px);text-align:left;color:var(--ink);border-top:1px solid var(--line2)}.pg>.ptr:first-child{border-top:0}.ptr:active{background:var(--hover)}',
      '.ptr .tcv{width:16px;height:16px;color:var(--muted);flex:none;transition:transform .15s}.ptr.open .tcv{transform:rotate(90deg);color:var(--accent)}.ptr .tsp{width:16px;flex:none}',
      '.ptr.open{background:color-mix(in srgb,var(--accent) 6%,var(--surface))}.ptr .pntx b{font-size:14.5px}.ptr.pg2 .pntx b{font-weight:520}',
      '.ptr.ld{color:var(--muted);font-size:13px;padding-left:calc(52px + var(--d) * 18px)}',
      '.seg2{display:flex;gap:2px;padding:3px;background:var(--line2);border-radius:999px;margin-left:auto}.seg2 button{height:30px;padding:0 10px;border-radius:999px;font-size:12.5px;font-weight:640;color:var(--muted)}.seg2 button.on{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.14)}',
      /* PSX menu */
      '.hu{display:flex;align-items:center;gap:12px;padding:4px 2px 12px}.hav2{width:46px;height:46px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:700;font-size:16px;flex:none}',
      '.hu div{flex:1;min-width:0}.hu b{display:block;font-size:16.5px;font-weight:700}.hu i{display:block;font-style:normal;font-size:12.5px;color:var(--muted)}',
      '.hsr{display:flex;align-items:center;gap:10px;width:100%;height:46px;padding:0 14px;border-radius:13px;background:var(--line2);color:var(--muted);font-size:15px;margin-bottom:12px;text-align:left}.hsr svg{width:19px;height:19px}',
      '.hg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:8px}',
      '.hgi{display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 2px 10px;border-radius:15px;background:var(--surface);border:1px solid var(--line);font-size:12px;font-weight:650;color:var(--ink)}',
      '.hgi .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--c,var(--accent)) 14%,var(--surface));color:var(--c,var(--accent))}.hgi svg{width:21px;height:21px}',
      '.hdz{display:flex;align-items:center;gap:12px;padding:10px}.hdz>b{font-weight:600;flex:none}.sws{display:flex;gap:9px;flex-wrap:wrap;margin-left:auto;justify-content:flex-end}',
      '.sws button{width:28px;height:28px;border-radius:50%;background:var(--sw);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}.sws button.on{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--accent)}',
      /* Fluid page: the PSX button in PeopleSoft's header; the PSX top bar only appears for search */
      '.app.phone.fluid:not(.psearch) .top{display:none!important}',
      '.pfab{position:fixed;top:9px;right:7px;width:36px;height:36px;z-index:31;border-radius:10px;display:grid;place-items:center}.pfab .bmk{width:32px;height:32px;margin:0}',
      '@keyframes pfw{from{transform:translateX(28px);opacity:0}}@keyframes pbw{from{transform:translateX(-28px);opacity:0}}@keyframes pin{from{transform:translateY(18px);opacity:0}}@keyframes psu{from{transform:translateY(48px);opacity:.3}}',
      '@media (prefers-reduced-motion:reduce){.pn.on,.pnb.fwd,.pnb.bwd,' + P + '#qab,.hub{animation:none}}'
    ].join('\n');
    root.appendChild(st);

    /* classic page: the phone lays it out 980 pixels wide and shows it zoomed out; the PSX layer is drawn at the phone's
       own size by scaling it up by the same amount */
    if (CLASSIC && CFG.phoneZoom > 1) {
      var Z = CFG.phoneZoom, host = A.host;
      var fit = function () { host.style.inset = 'auto'; host.style.left = '0'; host.style.top = '0'; host.style.width = (window.innerWidth / Z) + 'px'; host.style.height = (window.innerHeight / Z) + 'px'; host.style.transform = 'scale(' + Z + ')'; host.style.transformOrigin = '0 0'; };
      fit(); window.addEventListener('resize', fit);
    }

    var scrim = document.createElement('div'); scrim.className = 'pscrim hit'; app.appendChild(scrim);
    var hub = document.createElement('div'); hub.className = 'pop hub hit'; hub.setAttribute('role', 'dialog'); hub.setAttribute('aria-label', 'PSX menu'); app.appendChild(hub);
    var pn = document.createElement('div'); pn.className = 'pn hit'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Navigator');
    pn.innerHTML = '<div class="pnh" id="pnh"></div><div class="pnb" id="pnb"></div>'; app.appendChild(pn);
    var qab = $('qab'), pal = $('pal'), q = $('q'), bar = root.querySelector('.bar'), acts = root.querySelector('.acts');

    /* search button in the bar, Cancel for the full-screen search */
    var psb = document.createElement('button'); psb.className = 'ib psb'; psb.id = 'bPhoneSearch'; psb.setAttribute('aria-label', 'Search'); psb.innerHTML = ICON.search;
    acts.insertBefore(psb, acts.firstChild);
    var pcan = document.createElement('button'); pcan.className = 'pcan'; pcan.type = 'button'; pcan.textContent = 'Cancel'; bar.appendChild(pcan);
    psb.addEventListener('click', function (e) { e.stopPropagation(); openSearch(); });
    pcan.addEventListener('click', function () { closeSearch(); });
    function openSearch() { closeNav(); closeHub(); A.closeQab(); app.classList.add('psearch'); sync(); q.value = ''; q.focus(); }
    function closeSearch() { if (!app.classList.contains('psearch')) return; app.classList.remove('psearch'); A.closePal(); q.blur(); sync(); }
    new MutationObserver(function () { if (!pal.classList.contains('on') && app.classList.contains('psearch') && root.activeElement !== q) { app.classList.remove('psearch'); sync(); } }).observe(pal, { attributes: true, attributeFilter: ['class'] });

    /* the dark layer behind a sheet */
    /* On Fluid and classic pages the PSX layer sits below PeopleSoft's pop-ups and footer bar (z-index 200); while a
       sheet, the Navigator or the search is open it comes to the front, and goes back when they close. */
    var baseZ = A.host.style.zIndex;
    function sync() {
      var sheet = hub.classList.contains('on') || qab.classList.contains('on');
      scrim.classList.toggle('on', sheet);
      if (!HOME) A.host.style.zIndex = sheet || pn.classList.contains('on') || app.classList.contains('psearch') ? '2147483000' : baseZ;
    }
    new MutationObserver(sync).observe(qab, { attributes: true, attributeFilter: ['class'] });
    scrim.addEventListener('click', function (e) { e.stopPropagation(); closeHub(); A.closeQab(); sync(); });

    /* ---------- Navigator ---------- */
    var nav = { stack: [], q: '' };
    function cur() { return nav.stack[nav.stack.length - 1]; }
    function areaOf(n) { var x = n; while (x && x._parent && x._parent !== A.NAV) x = x._parent; return A.L1.indexOf(x); }
    function cvar(i) { return 'var(--c' + ((i < 0 ? 0 : i) % 6 + 1) + ',var(--accent))'; }
    function count(n) {
      if (n.truncated && !n.children.length) return 'Tap to open';
      var s = A.stats(n); return fmt(s.pages) + (s.partial ? '+' : '') + (s.pages === 1 ? ' page' : ' pages') + (s.folders ? ' · ' + fmt(s.folders) + (s.folders === 1 ? ' folder' : ' folders') : '');
    }
    function pageRow(c, sub) { return '<a class="pnr" href="' + esc(ORIGIN + c.url) + '"><span class="pni pgi">' + ICON.page + '</span><span class="pntx"><b>' + (c.html || esc(c.label)) + '</b>' + (sub ? '<i>' + esc(sub) + '</i>' : '') + '</span></a>'; }
    function folderRow(f, attr, ci) { return '<button class="pnr" ' + attr + '><span class="pni" style="--c:' + cvar(ci) + '">' + ICON.folder + '</span><span class="pntx"><b>' + esc(f.label) + '</b><i>' + esc(count(f)) + '</i></span>' + ICON.chev + '</button>'; }
    /* Navigator styles (the first screen differs; folders and pages below it are the same):
         list   : the areas as a list, one level at a time
         grid   : "For you" (the pages this person opens most, favorites, recent) and the areas as tiles with icons (default)
         search : search first, with suggested words; the areas below as a short list
         tree   : the areas open in place, like a file tree, without leaving the screen
       phoneNav in PSX_CONFIG_JS is the style for users who have not picked one; they can change it in the PSX menu (kept in
       this browser). showSwitchers: false fixes it (and the design) for everyone and takes both out of the menu. */
    var STYLES = [['list', 'List'], ['grid', 'Grid'], ['search', 'Search'], ['tree', 'Tree']];
    function navStyle() {
      var C = CFG.config || {}, def = /^(list|grid|search|tree)$/.test(C.phoneNav || '') ? C.phoneNav : 'grid', v = '';
      if (C.showSwitchers !== false) try { v = localStorage.getItem('psx-pnav') || ''; } catch (e) { }
      return /^(list|grid|search|tree)$/.test(v) ? v : def;
    }
    function svg(d) { return '<svg viewBox="0 0 24 24">' + d + '</svg>'; }
    var AI = {
      user: ICON.user, clock: ICON.clock, heart: ICON.heart, page: ICON.page,
      people: svg('<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5M16 4.5a3.3 3.3 0 0 1 0 6.4M18 14.5c1.8.6 3 2.4 3.4 5"/>'),
      money: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
      brief: svg('<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>'),
      cap: svg('<path d="m2.5 9.5 9.5-5 9.5 5-9.5 5zM6.5 11.6V16c1.5 1.6 3.4 2.4 5.5 2.4s4-.8 5.5-2.4v-4.4M21.5 9.5v5"/>'),
      gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
      chart: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
      shield: svg('<path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/><path d="m9 12 2 2 4-4"/>'),
      link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
      building: svg('<path d="M4 20.5V5.5l8-2v17M12 8.5l8 2.5v9.5M2.5 20.5h19M7 9h2M7 12.5h2M7 16h2M15 13.5h2M15 17h2"/>'),
      globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.5 5.2 3.5 8.5s-1.1 6.2-3.5 8.5c-2.4-2.3-3.5-5.2-3.5-8.5s1.1-6.2 3.5-8.5Z"/>')
    };
    /* an icon for an area from its name; anything else keeps the folder */
    var AREA_RX = [[/manager/i, 'people'], [/self.?service/i, 'user'], [/recruit|talent|onboard|candidate/i, 'brief'], [/payroll|compensation|salary|stock|budget|commit|pay\b|expense|financ/i, 'money'],
      [/benefit|pension|health|savings|wellness/i, 'heart'], [/time|absence|leave|schedul/i, 'clock'], [/learn|training|career|develop|competenc|profile|performance/i, 'cap'],
      [/security|safety|privacy|audit|complian/i, 'shield'], [/integrat|fusion|interface|connect/i, 'link'], [/report|analytic|insight|query|dashboard|monitor/i, 'chart'],
      [/workforce|employee|person|organi[sz]ation|labor relat/i, 'people'], [/global|international|country/i, 'globe'], [/company|government|campus/i, 'building'],
      [/set ?up|peopletools|enterprise comp|configur|tools|administ|system/i, 'gear']];
    function areaIcon(f) { for (var i = 0; i < AREA_RX.length; i++) if (AREA_RX[i][0].test(f.label)) return AI[AREA_RX[i][1]]; return ICON.folder; }
    /* For you: favorites, recently visited and the pages opened most (counted in this browser by psx-usage.js) */
    var PSITE = (/^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\//.exec(location.pathname) || [0, 'ps'])[1];
    function forYou(max) {
      var counts = {}, out = [], seen = {}, idx = A.index();
      try {
        var u = JSON.parse(localStorage.getItem('psx-usage:' + PSITE) || 'null');
        if (u && u.days) Object.keys(u.days).forEach(function (d) { var x = u.days[d]; for (var k in x) if (k.indexOf('page\t') === 0) counts[k.slice(5)] = (counts[k.slice(5)] || 0) + x[k]; });
      } catch (e) { }
      function add(it, fav, rec) {
        if (!it || !it.url || seen[it.url]) return; seen[it.url] = 1;
        var n = counts[it.label] || 0;
        out.push({ label: it.label, url: it.url, fav: fav, n: n, score: n * 10 + (fav ? 6 : 0) + (rec >= 0 ? 5 - rec / 2 : 0),
          why: n ? 'Opened ' + fmt(n) + (n === 1 ? ' time' : ' times') + (fav ? ' · Favorite' : '') : fav ? 'Favorite' : 'Recently visited' });
      }
      (A.state.favs || []).forEach(function (f) { add(f, true, -1); });
      (A.state.recents || []).forEach(function (r, i) { add(r, false, i); });
      Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 12).forEach(function (l) { for (var i = 0; i < idx.length; i++) if (idx[i].label === l) { add(idx[i], false, -1); break; } });
      return out.sort(function (a, b) { return b.score - a.score; }).slice(0, max);
    }
    function forYouHtml(max) {
      var f = forYou(max); if (!f.length) return '';
      return '<div class="pnl">For you</div><div class="pg">' + f.map(function (it) {
        return '<a class="pnr" href="' + esc(ORIGIN + it.url) + '"><span class="pni" style="--c:' + (it.fav ? 'var(--c2,var(--accent))' : it.n ? 'var(--c4,var(--accent))' : 'var(--c3,var(--accent))') + '">' + (it.fav ? ICON.heart : it.n ? ICON.bolt : ICON.clock) + '</span><span class="pntx"><b>' + esc(it.label) + '</b><i>' + esc(it.why) + '</i></span></a>';
      }).join('') + '</div>';
    }
    function recentChips() {
      var rec = (A.state.recents || []).slice(0, 8);
      return rec.length ? '<div class="pnl">Recently visited</div><div class="pnrec">' + rec.map(function (it) { return '<a class="prc" href="' + esc(ORIGIN + it.url) + '">' + ICON.clock + '<span>' + esc(it.label) + '</span></a>'; }).join('') + '</div>' : '';
    }
    function personal() { return A.L1LINKS.length ? '<div class="pnl">Personal</div><div class="pg">' + A.L1LINKS.map(function (c) { return pageRow(c); }).join('') + '</div>' : ''; }
    var SUGGEST = ['Payslip', 'Paycheck', 'Absence', 'Time', 'Benefits', 'Address', 'Direct deposit', 'Job data', 'Department', 'User profiles', 'Process monitor', 'Learning', 'Expenses', 'Performance', 'Personal details', 'Org chart'];
    var TID = [], tOpen = {};
    function tid(n) { if (n._ptid == null) { n._ptid = TID.length; TID.push(n); } return n._ptid; }
    function treeRows(n, d) {
      var kids = d === 0 ? A.L1 : n.children, ai = d === 0 ? -1 : areaOf(n), h = '';
      if (d > 0 && !kids.length) return '<div class="ptr ld" style="--d:' + d + '">' + (n.truncated || n._loading ? 'Loading…' : 'Nothing to open here.') + '</div>';
      kids.forEach(function (c, i) {
        if (c.kind === 'folder') {
          var id = tid(c), open = !!tOpen[id];
          h += '<button class="ptr' + (open ? ' open' : '') + '" data-ptk="' + id + '" style="--d:' + d + '" aria-expanded="' + open + '">' + ICON.chev.replace('<svg', '<svg class="tcv"') +
            '<span class="pni' + (d ? ' sm' : '') + '" style="--c:' + cvar(d === 0 ? i : ai) + '">' + (d ? ICON.folder : areaIcon(c)) + '</span><span class="pntx"><b>' + esc(c.label) + '</b></span><em class="cnt">' + fmt(A.stats(c).pages) + '</em></button>';
          if (open) {
            h += treeRows(c, d + 1);
            if (!c.children.length || c.truncated) A.ensureLoaded(c).then(function () { if (tOpen[id] && pn.classList.contains('on') && !nav.stack.length && !nav.q) renderBody(0); });
          }
        } else if (d > 0) h += '<a class="ptr pg2" href="' + esc(ORIGIN + c.url) + '" style="--d:' + d + '"><span class="tsp"></span><span class="pni sm pgi">' + ICON.page + '</span><span class="pntx"><b>' + esc(c.label) + '</b></span></a>';
      });
      return h;
    }
    function top0() {
      var st = navStyle(), h = '';
      if (st === 'grid') {
        h += forYouHtml(5) + '<div class="pnl">Areas<span>' + fmt(A.L1.length) + '</span></div><div class="agrid">' + A.L1.map(function (f, i) {
          var x = A.stats(f); return '<button class="agt" data-pnl1="' + i + '"><span class="pni" style="--c:' + cvar(i) + '">' + areaIcon(f) + '</span><b>' + esc(f.label) + '</b><i>' + fmt(x.pages) + (x.partial ? '+' : '') + ' pages</i></button>';
        }).join('') + '</div>';
      } else if (st === 'search') {
        var idx = A.index(), sg = SUGGEST.filter(function (w) { return A.search(w, idx, 1).length; }).slice(0, 10);
        if (sg.length) h += '<div class="pnl">Try</div><div class="sgs">' + sg.map(function (w) { return '<button class="sg" data-psg="' + esc(w) + '">' + ICON.search + esc(w) + '</button>'; }).join('') + '</div>';
        h += forYouHtml(4) + '<div class="pnl">Browse by area</div><div class="pg">' + A.L1.map(function (f, i) {
          return '<button class="pnr slim" data-pnl1="' + i + '"><span class="pni sm" style="--c:' + cvar(i) + '">' + areaIcon(f) + '</span><span class="pntx"><b>' + esc(f.label) + '</b></span><em class="cnt">' + fmt(A.stats(f).pages) + '</em>' + ICON.chev + '</button>';
        }).join('') + '</div>';
      } else if (st === 'tree') {
        h += recentChips() + '<div class="pnl">Areas<span>' + fmt(A.L1.length) + '</span></div><div class="pg">' + treeRows(A.NAV, 0) + '</div>';
      } else {
        h += recentChips() + '<div class="pnl">Areas<span>' + fmt(A.L1.length) + '</span></div><div class="pg">' + A.L1.map(function (f, i) { return folderRow(f, 'data-pnl1="' + i + '"', i); }).join('') + '</div>';
      }
      return h + personal();
    }
    function renderHead() {
      var t = cur(), chev = ICON.chev, big = !t && navStyle() === 'search';
      $('pnh').className = 'pnh' + (big ? ' big' : '');
      $('pnh').innerHTML = '<div class="pnr1">' + (t ? '<button class="pnx" data-pnup="1" aria-label="Back">' + BACK + '</button>' : '') +
        '<div class="pnt1"><b>' + esc(t ? t.label : big ? 'Find a page' : 'Navigator') + '</b><i>' + (t ? esc(count(t)) : big ? 'Search ' + fmt(A.index().length) + ' pages, or browse by area' : fmt(A.index().length) + ' pages in ' + fmt(A.L1.length) + ' areas') + '</i></div>' +
        '<button class="pnx" data-pnclose="1" aria-label="Close Navigator">' + X + '</button></div>' +
        (t ? '<div class="pncr"><button data-pnlvl="-1">All areas</button>' + nav.stack.slice(0, -1).map(function (n, i) { return chev + '<button data-pnlvl="' + i + '">' + esc(n.label) + '</button>'; }).join('') + '</div>' : '') +
        '<label class="pns">' + ICON.search + '<input id="pnq" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="' + esc(t ? 'Search in ' + t.label : big ? 'What do you want to do?' : 'Search all pages') + '" aria-label="Search the Navigator"></label>';
      $('pnq').value = nav.q;
    }
    function renderBody(dir) {
      var t = cur(), s = nav.q.trim(), h = '', b = $('pnb');
      if (s) {
        var pre = t ? (t._path || []).concat(t.label) : [];
        var pool = pre.length ? A.index().filter(function (it) { for (var i = 0; i < pre.length; i++) if (it.path[i] !== pre[i]) return false; return true; }) : A.index();
        var res = A.search(s, pool, 60);
        h = res.length ? '<div class="pnl">' + (res.total > res.length ? 'Best ' + res.length + ' of ' + fmt(res.total) : fmt(res.total)) + (res.total === 1 ? ' match' : ' matches') + '</div><div class="pg">' + res.map(function (it) {
          var p = it.path.slice(pre.length); return pageRow({ url: it.url, html: A.mark(it.label, s) }, p.length ? p.join('  ›  ') : t ? t.label : 'Personal');
        }).join('') + '</div>' : '<div class="pne">No pages match “' + esc(s) + '”' + (t ? ' in ' + esc(t.label) : '') + '.</div>';
      } else if (!t) {
        h = top0();
      } else {
        var kids = t.children, ai = areaOf(t), folders = kids.filter(function (c) { return c.kind === 'folder'; }), pages = kids.filter(function (c) { return c.kind !== 'folder'; });
        if (folders.length) h += '<div class="pnl">Folders<span>' + folders.length + '</span></div><div class="pg">' + folders.map(function (f) { return folderRow(f, 'data-pnf="' + kids.indexOf(f) + '"', ai); }).join('') + '</div>';
        if (pages.length) h += '<div class="pnl">Pages<span>' + pages.length + '</span></div><div class="pg">' + pages.map(function (c) { return pageRow(c); }).join('') + '</div>';
        if (!kids.length) h = '<div class="pne">' + (t.truncated || t._loading ? 'Loading…' : 'Nothing to open here.') + '</div>';
        if (!kids.length || t.truncated) A.ensureLoaded(t).then(function () { if (cur() === t && pn.classList.contains('on')) { renderHead(); renderBody(0); } });
      }
      b.innerHTML = h;
      if (dir) { b.classList.remove('fwd', 'bwd'); void b.offsetWidth; b.classList.add(dir > 0 ? 'fwd' : 'bwd'); b.scrollTop = 0; }
    }
    function go(stack, dir) { nav.stack = stack; nav.q = ''; renderHead(); renderBody(dir); }
    function openNav(node) {
      closeHub(); A.closeQab(); closeSearch(); A.loadData();
      var chain = []; for (var x = node; x && x !== A.NAV; x = x._parent) chain.unshift(x);
      pn.classList.add('on'); sync(); tab('nav'); go(chain, 0);
      if (!chain.length && navStyle() === 'search') $('pnq').focus(); /* search first: the keyboard comes up at once */
    }
    function closeNav() { if (!pn.classList.contains('on')) return; pn.classList.remove('on'); sync(); tab('home'); }
    pn.addEventListener('click', function (e) {
      var g = function (a) { return e.target.closest('[' + a + ']'); }, b;
      if (g('data-pnclose')) closeNav();
      else if (g('data-pnup')) go(nav.stack.slice(0, -1), -1);
      else if ((b = g('data-pnlvl'))) go(nav.stack.slice(0, +b.getAttribute('data-pnlvl') + 1), -1);
      else if ((b = g('data-pnl1'))) go([A.L1[+b.getAttribute('data-pnl1')]], 1);
      else if ((b = g('data-pnf'))) go(nav.stack.concat(cur().children[+b.getAttribute('data-pnf')]), 1);
      else if ((b = g('data-ptk'))) { var k = +b.getAttribute('data-ptk'); tOpen[k] = !tOpen[k]; renderBody(0); }
      else if ((b = g('data-psg'))) { nav.q = b.getAttribute('data-psg'); $('pnq').value = nav.q; renderBody(0); }
      else return;
      e.stopPropagation();
    });
    pn.addEventListener('input', function (e) { if (e.target.id === 'pnq') { nav.q = e.target.value; renderBody(0); } });
    pn.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'pnq') { var a = $('pnb').querySelector('a.pnr'); if (a && nav.q.trim()) a.click(); } });
    /* every way into the Navigator (buttons, cards, "Browse by area") opens this one on a phone */
    var setOverride = function () { A.navOverride = function () { openNav(); return true; }; };
    setOverride(); setTimeout(setOverride, 400);
    app.addEventListener('click', function (e) { var a = e.target.closest('[data-area]'); if (a) { e.stopImmediatePropagation(); openNav(A.L1[+a.getAttribute('data-area')]); } }, true);

    /* ---------- PSX menu (the P button on Fluid pages, the account button elsewhere) ---------- */
    var SW = { royal: '#1557D6', classic: '#0A6C7C', aurora: 'linear-gradient(135deg,#4A3BD0,#E0569B)', ocean: 'linear-gradient(135deg,#0A2A5E,#27B6C9)', sunrise: 'linear-gradient(135deg,#E2552B,#F2C230)', forest: 'linear-gradient(135deg,#0F5132,#7CC24B)', midnight: 'linear-gradient(135deg,#0E1320,#5B3BC4)', custom: (CFG.customTheme && CFG.customTheme.accent) || '#1557D6' };
    function hubHtml() {
      var U = CFG.user || {}, name = String(U.name || U.id || '').trim(), n = A.state.notif, ini = ($('bUser').textContent || '').trim();
      var h = '<div class="hu"><span class="hav2">' + (esc(ini) || ICON.user) + '</span><div><b>' + esc(name || 'Signed in') + '</b>' + (U.id && U.id !== name ? '<i>' + esc(U.id) + '</i>' : '') + '</div><button class="pnx" data-hclose="1" aria-label="Close">' + X + '</button></div>';
      h += '<button class="hsr" data-hsearch="1">' + ICON.search + '<span>Search pages, tasks and workspaces</span></button>';
      if (!HOME) h += '<div class="hg">' +
        '<a class="hgi" href="' + esc(A.homepage) + '"><span class="ic" style="--c:var(--c1)">' + ICON.home + '</span>Home</a>' +
        '<button class="hgi" data-hnav="1"><span class="ic" style="--c:var(--c5)">' + ICON.layers + '</span>Navigator</button>' +
        '<button class="hgi" data-side="rec"><span class="ic" style="--c:var(--c3)">' + ICON.clock + '</span>Recent</button>' +
        '<button class="hgi" data-side="fav"><span class="ic" style="--c:var(--c2)">' + ICON.heart + '</span>Favorites</button></div>';
      h += '<button class="pr" data-side="bell"><span class="pi">' + ICON.bell + '</span><div><b>Notifications</b><i>' + (n == null ? 'Tap to check' : n ? fmt(n) + ' new' : 'All caught up') + '</i></div></button>';
      var PICK = !CFG.config || CFG.config.showSwitchers !== false; /* false: the site fixed the design and Navigator style */
      if (PICK && HOME && A.themes && A.setTheme) h += '<div class="hdz"><b>Design</b><div class="sws">' + A.themes().map(function (t) {
        return '<button data-htheme="' + esc(t.id) + '"' + (t.id === A.currentTheme() ? ' class="on"' : '') + ' style="--sw:' + esc(SW[t.id] || '#888') + '" aria-label="' + esc(t.label) + '" title="' + esc(t.label) + '"></button>';
      }).join('') + '</div></div>';
      if (PICK) h += '<div class="hdz"><b>Navigator</b><div class="seg2">' + STYLES.map(function (x) { return '<button data-hpnav="' + x[0] + '"' + (x[0] === navStyle() ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div></div>';
      if (A.install) h += A.install.row(); /* Add PSX to home screen (psx-install.js) */
      h += HOME ? '<button class="pr" data-act="native"><span class="pi">' + ICON.swap + '</span><div><b>Delivered homepage</b><i>Personalize, preferences and live tiles</i></div></button>'
        : '<button class="pr" data-act="native"><span class="pi">' + ICON.swap + '</span><div><b>Delivered header</b><i>This page as PeopleSoft shows it</i></div></button>' +
          '<button class="pr" data-act="shelloff"><span class="pi">' + ICON.page + '</span><div><b>Switch off the new page design</b><i>Pages go back to the delivered look</i></div></button>';
      h += '<a class="pr" data-act="signout" href="' + esc(ORIGIN + A.logout) + '"><span class="pi">' + ICON.out + '</span><div><b>Sign out</b></div></a>';
      return h + (CFG.build ? '<div class="ver">PSX ' + esc(CFG.build) + '</div>' : '');
    }
    function openHub() { closeNav(); closeSearch(); A.closeQab(); hub.innerHTML = hubHtml(); hub.classList.add('on'); sync(); A.loadData(); }
    function closeHub() { if (!hub.classList.contains('on')) return; hub.classList.remove('on'); sync(); }
    hub.addEventListener('click', function (e) {
      var g = function (a) { return e.target.closest('[' + a + ']'); }, b;
      if (g('data-hclose')) { closeHub(); e.stopPropagation(); }
      else if (g('data-hsearch')) { e.stopPropagation(); openSearch(); }
      else if (g('data-hnav')) { e.stopPropagation(); openNav(); }
      else if ((b = g('data-hpnav'))) { e.stopPropagation(); try { localStorage.setItem('psx-pnav', b.getAttribute('data-hpnav')); } catch (x) { } hub.innerHTML = hubHtml(); }
      else if ((b = g('data-htheme'))) { e.stopPropagation(); A.setTheme(b.getAttribute('data-htheme'), true); hub.innerHTML = hubHtml(); }
      else if (g('data-side') || g('data-act')) closeHub(); /* the list or action itself is opened by psx.js */
    });
    $('bUser').addEventListener('click', function (e) { e.stopImmediatePropagation(); hub.classList.contains('on') ? closeHub() : openHub(); }, true);
    if (FLUID) {
      var pf = document.createElement('button'); pf.className = 'pfab hit'; pf.id = 'psx-pbtn'; pf.setAttribute('aria-label', 'PSX menu: search, Navigator, Home'); pf.title = 'PSX menu'; pf.innerHTML = PMARK;
      pf.addEventListener('click', function (e) { e.stopPropagation(); hub.classList.contains('on') ? closeHub() : openHub(); });
      app.appendChild(pf);
    }

    /* ---------- tab bar (homepage) ---------- */
    var tbar = null;
    function tab(k) { if (tbar) [].forEach.call(tbar.querySelectorAll('.ptab'), function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === k); }); }
    if (HOME) {
      tbar = document.createElement('nav'); tbar.className = 'tabbar'; tbar.setAttribute('aria-label', 'PSX');
      tbar.innerHTML = '<button class="ptab on" data-tab="home">' + ICON.home + '<span>Home</span></button>' +
        '<button class="ptab" data-tab="search">' + ICON.search + '<span>Search</span></button>' +
        '<button class="ptab tnav" data-tab="nav" aria-haspopup="dialog"><span class="ptabi">' + ICON.layers + '</span><span>Navigator</span></button>' +
        '<button class="ptab" data-tab="fav" data-side="fav">' + ICON.heart + '<span>Favorites</span></button>' +
        '<button class="ptab" data-tab="rec" data-side="rec">' + ICON.clock + '<span>Recent</span></button>';
      app.appendChild(tbar);
      tbar.addEventListener('click', function (e) {
        var b = e.target.closest('.ptab'); if (!b) return;
        var k = b.getAttribute('data-tab');
        if (k === 'home') { e.stopPropagation(); closeNav(); closeHub(); closeSearch(); A.closeQab(); app.scrollTo({ top: 0, behavior: 'smooth' }); }
        else if (k === 'search') { e.stopPropagation(); openSearch(); }
        else if (k === 'nav') { e.stopPropagation(); pn.classList.contains('on') ? closeNav() : openNav(); }
        else { closeNav(); closeHub(); closeSearch(); } /* Favorites / Recent: psx.js opens the list (data-side) */
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (pn.classList.contains('on')) { if (nav.stack.length) go(nav.stack.slice(0, -1), -1); else closeNav(); }
      closeHub(); closeSearch();
    });
    A.onData(function () {
      if (hub.classList.contains('on')) hub.innerHTML = hubHtml();
      if (pn.classList.contains('on') && !nav.stack.length && !nav.q) renderBody(0);
    });
    A.openPhoneNav = openNav; A.openPhoneMenu = openHub; A.openPhoneSearch = openSearch;
    window.__PSX_PHONE_READY__ = true;
  }
  boot();
})();
