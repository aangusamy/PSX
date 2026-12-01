/* psx-themes.js : colour designs for the PSX prototype. Loads after psx.js and psx-modes.js.
   Adds a "Design" switcher docked on the right edge: it shows briefly on load, then slides out on hover. Choice is kept in localStorage['psx-theme']. */
(function () {
  function boot() {
    if (!window.__PSX_MODES_READY__ || !window.__PSX_API__) return setTimeout(boot, 60);
    var A = window.__PSX_API__, root = A.root, app = root.getElementById ? root.getElementById('app') : root.querySelector('#app');
    var THEMES = [
      ['royal', 'Royal', 'linear-gradient(135deg,#0A2F87,#2F8DF0)', 'th-c th-top'],
      ['classic', 'Classic', '#0A6C7C', ''],
      ['aurora', 'Aurora', 'linear-gradient(135deg,#4A3BD0,#E0569B)', 'th-c th-top'],
      ['ocean', 'Ocean', 'linear-gradient(135deg,#0A2A5E,#27B6C9)', 'th-c th-top'],
      ['sunrise', 'Sunrise', 'linear-gradient(135deg,#E2552B,#F2C230)', 'th-c'],
      ['forest', 'Forest', 'linear-gradient(135deg,#0F5132,#7CC24B)', 'th-c th-top'],
      ['midnight', 'Midnight', 'linear-gradient(135deg,#0E1320,#5B3BC4)', 'th-c th-top']
    ];
    /* your own design from PSX_CONFIG_JS (customTheme, made by the Theme builder): one more entry, named 'custom' */
    function hex(c) { var m = /^#?([0-9a-f]{6})$/i.exec(String(c || '').trim()); return m ? m[1] : null; }
    function mix(a, b, t) { a = hex(a); b = hex(b); if (!a || !b) return '#' + (a || b || '777777'); var o = '#'; for (var i = 0; i < 6; i += 2) { var x = Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t); o += (x < 16 ? '0' : '') + x.toString(16); } return o; }
    function cssUrl(u) { return String(u || '').split('').filter(function (ch) { var c = ch.charCodeAt(0); return c !== 34 && c !== 92 && c !== 10 && c !== 13; }).join(''); }
    function themeCss(ct) {
      if (!ct) return '';
      var a = hex(ct.accent) ? '#' + hex(ct.accent) : '#1557D6', bg = hex(ct.bg) ? '#' + hex(ct.bg) : '#F1F5FC';
      var t1 = ct.top1 || '#0B1638', t2 = ct.top2 || t1, h1 = ct.hero1 || mix(a, '#000000', .35), h2 = ct.hero2 || a, s1 = ct.side1 || t1, s2 = ct.side2 || mix(s1, a, .45);
      var c = '.app.th-custom{--bg:' + bg + ';--surface2:' + mix(bg, '#ffffff', .55) + ';--ink:#0C1830;--ink2:#2B3A55;--muted:#5D6C86;--line:' + mix(bg, '#5D6C86', .18) + ';--line2:' + mix(bg, '#5D6C86', .09) +
        ';--accent:' + a + ';--accent-ink:' + mix(a, '#000000', .25) + ';--accent-soft:' + mix(a, '#ffffff', .87) + ';--hover:' + mix(a, '#ffffff', .93) +
        ';--top:linear-gradient(90deg,' + t1 + ',' + t2 + ');--hero:linear-gradient(90deg,' + h1 + ',' + h2 + ');--side:linear-gradient(180deg,' + s1 + ',' + s2 + ')' +
        ';--c1:' + a + ';--c2:#E0457B;--c3:#0E9F8E;--c4:#F08A24;--c5:#7C4DDB;--c6:#2E9E4F}' +
        '.app.th-custom .si.cur{background:rgba(255,255,255,.16);box-shadow:inset 3px 0 0 ' + mix(a, '#ffffff', .45) + '}.app.th-custom .swi.on{background:' + a + '}' +
        '.app.th-custom .search input{background:#fff;border-color:#fff;color:var(--ink)}.app.th-custom .search input::placeholder{color:var(--muted)}.app.th-custom .search svg{color:var(--muted)}';
      if (ct.logo) c += '.app.th-custom .bmk{display:none}.app.th-custom .brand:before{content:"";display:inline-block;vertical-align:middle;width:' + (+ct.logoWidth || 34) + 'px;height:30px;margin-right:9px;background:url("' + cssUrl(ct.logo) + '") left center/contain no-repeat}';
      return c;
    }
    var CT = (window.__PSX_CFG__ || {}).customTheme, ctStyle = document.createElement('style');
    if (CT) { THEMES.unshift(['custom', CT.name || 'Company', 'linear-gradient(135deg,' + (CT.hero1 || CT.accent || '#1557D6') + ',' + (CT.hero2 || CT.accent || '#1557D6') + ')', 'th-c th-top']); ctStyle.textContent = themeCss(CT); }
    var P = '.app.th-c ', T = '.app.th-top ';
    var css = [
      /* palettes */
      '.app{--surface2:#FAFBFC;--on-top:#fff;--c1:var(--accent);--c2:var(--accent);--c3:var(--accent);--c4:var(--accent);--c5:var(--accent);--c6:var(--accent);--chip:13%}',
      '.app.th-royal{--bg:#F1F5FC;--surface2:#F6F9FE;--ink:#0C1830;--ink2:#2B3A55;--muted:#5D6C86;--line:#D9E2F0;--line2:#E7EDF7;--accent:#1557D6;--accent-ink:#0D3FA8;--accent-soft:#E2ECFD;--hover:#ECF2FC;--top:linear-gradient(90deg,#0B1638,#0E1D4A);--hero:linear-gradient(90deg,#10307C 0%,#1650C4 38%,#2466D8 60%,#1C49B0 100%);--c1:#1557D6;--c2:#E0457B;--c3:#0E9F8E;--c4:#F08A24;--c5:#7C4DDB;--c6:#2E9E4F}',
      '.app.th-aurora{--bg:#F5F4FB;--surface2:#F8F7FD;--ink:#1B1730;--ink2:#3D3857;--muted:#6F6A8A;--line:#E4E1F2;--line2:#EFEDF8;--accent:#5B4BDB;--accent-ink:#4133B8;--accent-soft:#ECE9FD;--hover:#F3F1FC;--top:linear-gradient(90deg,#34299C,#6D4BE0 55%,#B24BD6);--hero:linear-gradient(120deg,#4A3BD0,#8A4BE0 55%,#E0569B);--c1:#5B4BDB;--c2:#D6409F;--c3:#0E9F8E;--c4:#E8762C;--c5:#2F7FE6;--c6:#8B5CF6}',
      '.app.th-ocean{--bg:#F1F5FB;--surface2:#F6F9FD;--ink:#0F1C30;--ink2:#324259;--muted:#637389;--line:#DCE4EF;--line2:#E9EEF6;--accent:#0B63CE;--accent-ink:#084C9E;--accent-soft:#E3EEFC;--hover:#EEF4FB;--top:linear-gradient(90deg,#0A2A5E,#0B4DA8 60%,#1B86D8);--hero:linear-gradient(120deg,#0B4DA8,#1B86D8 60%,#27B6C9);--c1:#0B63CE;--c2:#0E9F8E;--c3:#E8762C;--c4:#7C4DDB;--c5:#D6409F;--c6:#2E9E4F}',
      '.app.th-sunrise{--bg:#FBF6F2;--surface2:#FDF9F6;--ink:#2A1A12;--ink2:#52392C;--muted:#86695A;--line:#F0E2D8;--line2:#F6ECE4;--accent:#D9481C;--accent-ink:#A83410;--accent-soft:#FDEBE2;--hover:#FBF0E9;--hero:linear-gradient(120deg,#D9401F,#F0872E 55%,#F2BE30);--c1:#D9481C;--c2:#C2338A;--c3:#E39A12;--c4:#0E9F8E;--c5:#7C4DDB;--c6:#2F7FE6}',
      '.app.th-forest{--bg:#F3F7F3;--surface2:#F7FAF7;--ink:#14241B;--ink2:#34493D;--muted:#647A6C;--line:#DDE8DF;--line2:#EAF1EB;--accent:#16794A;--accent-ink:#0F5C37;--accent-soft:#E1F3E8;--hover:#EEF5EF;--top:linear-gradient(90deg,#0C3D26,#16794A 60%,#4FA83D);--hero:linear-gradient(120deg,#0F5132,#1E9A5A 55%,#8CC63F);--c1:#16794A;--c2:#C98A0B;--c3:#2F7FE6;--c4:#D9481C;--c5:#0E9F8E;--c6:#7C4DDB}',
      '.app.th-midnight{--bg:#0E1320;--surface:#171E2E;--surface2:#121928;--ink:#EEF2FA;--ink2:#C5CDDD;--muted:#8C97AD;--line:#28324A;--line2:#1F283B;--accent:#6EA8FF;--accent-ink:#9CC3FF;--accent-soft:#1E2C4A;--hover:#1D263A;--on-top:#0E1320;--top:linear-gradient(90deg,#0B101B,#141C33 60%,#241B4D);--hero:linear-gradient(120deg,#1E2A78,#5B3BC4 55%,#0FA3B1);--c1:#6EA8FF;--c2:#F472B6;--c3:#34D399;--c4:#FBBF24;--c5:#A78BFA;--c6:#22D3EE;--chip:22%;--shadow:0 18px 48px -12px rgba(0,0,0,.6),0 2px 6px rgba(0,0,0,.4);color-scheme:dark}',
      /* surfaces that were hard-coded */
      P + '.ws,' + P + '.mb,' + P + '.bc,' + P + '.tree{background:var(--surface)}',
      P + '.rail,' + P + '.mf,' + P + '.mcc:first-child,' + P + '.mcp{background:var(--surface2)}',
      P + '.flt input,' + P + '.tf input{background:var(--surface2);color:var(--ink)}' + P + '.flt input:focus,' + P + '.tf input:focus{background:var(--surface)}',
      P + '.pr .pi{background:var(--surface2)}' + P + '.pr.hot .pi{background:var(--surface)}',
      P + '.pr kbd,' + P + '.kbd{background:var(--surface)}' + P + '.empty{background:transparent}',
      P + '.mbi:hover,' + P + '.mbi.hot{color:var(--on-top)}',
      /* colour-coded icon chips */
      P + '.tile:nth-child(6n+1),' + P + '.rc:nth-child(6n+1),' + P + '.tm:nth-child(6n+1){--c:var(--c1)}',
      P + '.tile:nth-child(6n+2),' + P + '.rc:nth-child(6n+2),' + P + '.tm:nth-child(6n+2){--c:var(--c2)}',
      P + '.tile:nth-child(6n+3),' + P + '.rc:nth-child(6n+3),' + P + '.tm:nth-child(6n+3){--c:var(--c3)}',
      P + '.tile:nth-child(6n+4),' + P + '.rc:nth-child(6n+4),' + P + '.tm:nth-child(6n+4){--c:var(--c4)}',
      P + '.tile:nth-child(6n+5),' + P + '.rc:nth-child(6n+5),' + P + '.tm:nth-child(6n+5){--c:var(--c5)}',
      P + '.tile:nth-child(6n),' + P + '.rc:nth-child(6n),' + P + '.tm:nth-child(6n){--c:var(--c6)}',
      P + '.tile .ic,' + P + '.tm .ic,' + P + '.rc .pi{background:color-mix(in srgb,var(--c) var(--chip),var(--surface));color:var(--c)}',
      P + '.tile{border-color:var(--line2);box-shadow:0 1px 2px rgba(20,20,50,.05);position:relative;overflow:hidden}',
      P + '.tile:before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--c);opacity:0;transition:opacity .12s}',
      P + '.tile:hover:before{opacity:1}' + P + '.tile:hover .go{color:var(--c)}',
      P + '.seg button.on{background:var(--accent);color:var(--on-top);box-shadow:none}',
      P + '.tile:hover,' + P + '.rc:hover{border-color:color-mix(in srgb,var(--c) 45%,var(--line));box-shadow:0 12px 26px -14px var(--c)}',
      P + '.pill:hover{border-color:var(--accent)}' + P + '.pill.on{background:var(--accent);border-color:var(--accent);color:var(--on-top)}' + P + '.pill.on em{color:var(--on-top);opacity:.7}',
      P + '.card h3 svg{color:var(--accent)}' + P + '.sh h2{position:relative;padding-left:14px}' + P + '.sh h2:before{content:"";position:absolute;left:0;top:2px;bottom:2px;width:5px;border-radius:4px;background:var(--hero)}',
      P + '.fact div b{color:var(--accent-ink)}',
      /* hero banner */
      P + '.hero:before,' + P + '.hero:after{display:none!important}', /* waves replace the two circles */
      P + '.hero{background:var(--wave-hero) right bottom/78% 100% no-repeat,var(--hero);border-radius:20px;padding:26px 30px;align-items:center;position:relative;overflow:hidden;margin-bottom:4px;box-shadow:0 18px 40px -22px var(--accent)}',
      P + '.hero:before,' + P + '.hero:after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.13);pointer-events:none}',
      P + '.hero:before{width:260px;height:260px;right:-60px;top:-150px}' + P + '.hero:after{width:200px;height:200px;right:330px;bottom:-140px;background:rgba(255,255,255,.08)}',
      P + '.hav{background:rgba(255,255,255,.2);color:#fff;border:2px solid rgba(255,255,255,.5)}' + P + '.hws{color:rgba(255,255,255,.92)}' + P + '.hws select{border-color:transparent;box-shadow:0 4px 14px -6px rgba(0,0,0,.4)}',
      P + '.shx h2:before{background:var(--hero)}',
      P + '.kpi:nth-child(1){--c:var(--c1)}' + P + '.kpi:nth-child(2){--c:var(--c2)}' + P + '.kpi:nth-child(3){--c:var(--c3)}' + P + '.kpi:nth-child(4){--c:var(--c5)}',
      P + '.kpi .ki{background:color-mix(in srgb,var(--c) var(--chip),var(--surface));color:var(--c)}' + P + '.kpi:hover{border-color:color-mix(in srgb,var(--c) 45%,var(--line));box-shadow:0 12px 26px -14px var(--c)}',
      P + '.qa:nth-child(1) svg{color:var(--c1)}' + P + '.qa:nth-child(2) svg{color:var(--c3)}' + P + '.qa:nth-child(3) svg{color:var(--c4)}' + P + '.qa:nth-child(4) svg{color:var(--c5)}',
      /* sidebar colour per design */
      /* Royal: deep navy that only turns bright blue in a glow at the bottom, as in the reference design */
      '.app.th-royal{--side:linear-gradient(180deg,#0B1638 0%,#0C1B46 55%,#0D2260 100%)}',
      '.app.th-royal .si.cur{background:rgba(74,124,236,.32);box-shadow:inset 3px 0 0 #6FA8FF}.app.th-royal .swi.on{background:rgba(42,104,236,.62)}.app.th-royal .snav{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.2)}',
      '.app.th-royal .navbtn{border-color:transparent;background:none}',
      '.app.th-aurora{--side:linear-gradient(180deg,#231A78,#3E2BA8 50%,#6A3CC4)}.app.th-ocean{--side:linear-gradient(180deg,#08224E,#0A3E8C 55%,#136BB8)}',
      '.app.th-sunrise{--side:linear-gradient(180deg,#4A180A,#8A2C10 55%,#B8501C)}.app.th-forest{--side:linear-gradient(180deg,#0A3320,#12603A 55%,#2B8A45)}.app.th-midnight{--side:linear-gradient(180deg,#0B101B,#131A30 55%,#241B4D)}',
      P + '.hero>*{position:relative;z-index:1}' + P + '.hero h1{color:#fff}' + P + '.hero p{color:rgba(255,255,255,.88)}',
      P + '.hint{color:rgba(255,255,255,.92)}' + P + '.hint kbd{background:rgba(255,255,255,.2);border-color:transparent;color:#fff}',
      /* light top bar variant (Sunrise): thin gradient stripe */
      '.app.th-c:not(.th-top) .top{border-top:3px solid transparent;border-image:var(--hero) 1}',
      /* coloured top bar */
      T + '.top{background:var(--top);border-bottom:0;backdrop-filter:none}',
      T + '.brand{color:#fff}' + T + '.brand i{background:rgba(255,255,255,.2);color:#fff}',
      T + '.bmk rect{fill:#fff}' + T + '.bmk path{stroke:var(--accent)}' + T + '.bmk circle{fill:var(--accent)}' + T + '.bmk{filter:drop-shadow(0 4px 10px rgba(0,0,0,.28))}',
      T + '.navbtn{color:#fff;border-color:rgba(255,255,255,.32);background:rgba(255,255,255,.1)}' + T + '.navbtn:hover,' + T + '.navbtn.on{background:#fff;border-color:#fff;color:#1B1730}',
      T + '.search input{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.22);color:#fff}' + T + '.search input::placeholder{color:rgba(255,255,255,.78)}',
      T + '.search svg{color:rgba(255,255,255,.85)}' + T + '.search .kbd{background:rgba(255,255,255,.16);border-color:transparent;color:#fff}',
      T + '.search input:focus{background:var(--surface);color:var(--ink);border-color:var(--surface);box-shadow:0 0 0 3px rgba(255,255,255,.3)}' + T + '.search:focus-within svg{color:var(--muted)}' + T + '.search input:focus::placeholder{color:var(--muted)}',
      T + '.ib{color:#fff}' + T + '.ib:hover,' + T + '.ib.on{background:rgba(255,255,255,.2);color:#fff}' + T + '.av{background:#fff;color:#1B1730}',
      T + '.ws,' + T + '.mb,' + T + '.bc{border-top:0;border-bottom:1px solid var(--line)}',
      /* Royal: white search box on the navy bar */
      '.app.th-royal .search input{background:#fff;border-color:#fff;color:var(--ink)}.app.th-royal .search input::placeholder{color:var(--muted)}.app.th-royal .search svg{color:var(--muted)}.app.th-royal .search .kbd{background:var(--line2);border-color:transparent;color:var(--ink2)}',
      /* switcher */
      '.themes{position:fixed;right:0;top:50%;transform:translate(calc(100% - 36px),-50%);transition:transform .22s ease;z-index:60;display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:8px 8px 8px 6px;background:#131920;border:1px solid rgba(255,255,255,.14);border-right:0;border-radius:16px 0 0 16px;box-shadow:0 12px 32px -8px rgba(16,28,40,.5);color:#fff;font-size:12.5px}',
      '.themes:hover,.themes:focus-within,.themes.peek{transform:translate(0,-50%)}',
      '.themes span{padding:2px 8px 6px 8px;color:rgba(255,255,255,.6);white-space:nowrap;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:0;transition:opacity .2s}.themes:hover span,.themes:focus-within span,.themes.peek span{opacity:1}',
      '.themes button{height:30px;padding:0 12px 0 8px;border-radius:999px;color:rgba(255,255,255,.82);font-weight:560;white-space:nowrap;display:inline-flex;align-items:center;gap:7px}',
      '.themes button i{width:14px;height:14px;border-radius:50%;border:1.5px solid rgba(255,255,255,.75);flex:none}',
      '.themes button:hover{background:rgba(255,255,255,.12)}.themes button.on{background:#fff;color:#131920}.themes button.on i{border-color:#131920}',
      '.themes .modes{position:static;transform:none;display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:6px 0 0;margin-top:6px;border:0;border-top:1px solid rgba(255,255,255,.16);border-radius:0;background:none;box-shadow:none;font-size:inherit}',
      '.themes .modes span{padding:2px 8px 6px 8px}',
      '.themes .modes button{padding:0 12px 0 8px;display:inline-flex;align-items:center;gap:7px}',
      '.themes .modes button:before{content:"";width:14px;height:14px;border-radius:4px;border:1.5px solid rgba(255,255,255,.75);flex:none;box-sizing:border-box}',
      '.themes .modes button.on:before{border-color:#131920;background:#131920}'
    ].join('\n');
    var st = document.createElement('style'); st.textContent = css; root.appendChild(st); root.appendChild(ctStyle);

    /* 'psx-theme' holds a design the user picked (or the administrator fixed). Earlier builds also wrote the default there
       on every load, so a value saved before the Royal design existed is not a choice: 'psx-theme-set' marks real ones. */
    var theme = 'royal', picked = false;
    try { picked = localStorage.getItem('psx-theme-set') === '1'; if (picked) theme = localStorage.getItem('psx-theme') || theme; } catch (e) { }
    if (!THEMES.some(function (t) { return t[0] === theme; })) theme = 'royal';
    var sw = document.createElement('div'); sw.className = 'themes';
    var tl = document.createElement('div'); tl.style.cssText = 'display:flex;flex-direction:column;gap:2px'; sw.appendChild(tl);
    function setTheme(name, byUser) {
      theme = name; if (byUser) try { localStorage.setItem('psx-theme', name); localStorage.setItem('psx-theme-set', '1'); } catch (e) { }
      THEMES.forEach(function (t) { app.classList.remove('th-' + t[0]); });
      app.classList.remove('th-c', 'th-top');
      var def = THEMES.filter(function (t) { return t[0] === name; })[0];
      app.classList.add('th-' + name);
      def[3].split(' ').forEach(function (c) { if (c) app.classList.add(c); });
      tl.innerHTML = '<span>Colour</span>' + THEMES.map(function (t) {
        return '<button data-t="' + t[0] + '"' + (t[0] === name ? ' class="on"' : '') + '><i style="background:' + t[2] + '"></i>' + t[1] + '</button>';
      }).join('');
    }
    sw.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) setTheme(b.getAttribute('data-t'), true); });
    if (!A.lite) { /* the overlay on other pages follows the choice made on the homepage and shows no switcher */
      app.appendChild(sw);
      var modesBar = root.querySelector('.modes'); if (modesBar) sw.appendChild(modesBar); /* navigation styles live in the same panel */
    }
    setTheme(theme);
    if (!A.lite) { sw.classList.add('peek'); setTimeout(function () { sw.classList.remove('peek'); }, 2200); } /* show once on load, then tuck away */
    A.setTheme = setTheme;
    A.themeCss = themeCss;
    /* Theme builder preview: show a design that is not published yet (this page only, nothing kept) */
    A.previewTheme = function (ct) {
      ctStyle.textContent = themeCss(ct);
      var row = THEMES.filter(function (t) { return t[0] === 'custom'; })[0];
      if (!row) { row = ['custom', '', '', 'th-c th-top']; THEMES.unshift(row); }
      row[1] = ct.name || 'Company'; row[2] = 'linear-gradient(135deg,' + (ct.hero1 || ct.accent) + ',' + (ct.hero2 || ct.accent) + ')';
      setTheme('custom');
    };
    A.themes = function () { return THEMES.map(function (t) { return { id: t[0], label: t[1] }; }); };
    A.currentTheme = function () { return theme; };
    window.__PSX_THEMES_READY__ = true;
  }
  boot();
})();
