/* psx-install.js : PSX as an app on the home screen (phones) or in its own window (Chrome and Edge on a computer).
   Needs the files in web/app/ on the web server (docs/deploy/APP.md) and installable: true in PSX_CONFIG_JS; does
   nothing without them.
     - Android (Chrome, Edge, Samsung Internet) and Chrome or Edge on a computer: PSX's own Install button opens the
       browser's install dialog (the browser's beforeinstallprompt event, kept here until the button is used)
     - iPhone and iPad: no website can install itself there, so PSX shows the steps (Share, Add to Home Screen)
     - where it is offered: a card on the phone homepage (until "Not now", then again after 30 days) and a line in the
       PSX menu (phone) or the account menu (computer, only when the browser can install)
     - opened from the icon (the app window): nothing is offered
   The app is the same PeopleSoft: the icon opens /psx/start.html, which goes on to the PeopleSoft homepage (or sign-in).
   appOffline: true also registers /psx-sw.js, which shows a PSX page instead of the browser's error when the app is
   opened without a connection; it keeps nothing, every page still comes from the server. */
(function () {
  var CFG = window.__PSX_CFG__ || {}, CONF = CFG.config || {};
  if (!CONF.installable || window.top !== window || window.__PSX_INSTALL__) return;
  window.__PSX_INSTALL__ = true;
  var DIR = '/psx/', SW = '/psx-sw.js', LATER = 'psx-app-later', MONTH = 30 * 86400000;
  var mm = function (q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
  var STANDALONE = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)') || navigator.standalone === true;
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var ev = null, done = false, A = null;

  /* the page head: the app description (manifest), the icon for iPhone, and the app window settings */
  function tag(name, attrs) {
    var sel = name + Object.keys(attrs).filter(function (k) { return k === 'rel' || k === 'name'; }).map(function (k) { return '[' + k + '="' + attrs[k] + '"]'; }).join('');
    var el = document.head.querySelector(sel) || document.head.appendChild(document.createElement(name));
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }
  var brand = String(CONF.brand || 'PSX').slice(0, 12);
  tag('link', { rel: 'manifest', href: DIR + 'manifest.json' });
  tag('link', { rel: 'apple-touch-icon', href: DIR + 'apple-touch-icon.png' });
  tag('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  tag('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  tag('meta', { name: 'apple-mobile-web-app-title', content: brand });

  /* where the icon opens: the homepage of this site (start.html reads it; signed out, PeopleSoft asks to sign in first) */
  var SM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\//.exec(location.pathname);
  if (SM) try { localStorage.setItem('psx-start', '/psp/' + SM[1] + '/?cmd=start'); } catch (e) { }
  if (STANDALONE) try { localStorage.setItem('psx-app-used', '1'); } catch (e) { }

  /* the browser's install offer: kept for PSX's own button (and the browser's own small bar is not shown) */
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; refresh(); });
  window.addEventListener('appinstalled', function () { ev = null; done = true; refresh(); say(brand + ' is on your home screen'); });

  /* offline page (optional); appOffline: false takes a service worker registered before away again */
  if ('serviceWorker' in navigator) {
    var reg = function () {
      if (CONF.appOffline) navigator.serviceWorker.register(SW, { scope: '/' }).then(function () { try { localStorage.setItem('psx-sw', '1'); } catch (e) { } }, function () { });
      else if (localStorage.getItem('psx-sw')) navigator.serviceWorker.getRegistrations().then(function (rs) {
        rs.forEach(function (r) { if (r.active && /\/psx-sw\.js$/.test(r.active.scriptURL)) r.unregister(); }); try { localStorage.removeItem('psx-sw'); } catch (e) { }
      });
    };
    try { document.readyState === 'complete' ? setTimeout(reg, 1500) : window.addEventListener('load', function () { setTimeout(reg, 1500); }); } catch (e) { }
  }

  function later() { try { return Date.now() - (+localStorage.getItem(LATER) || 0) < MONTH; } catch (e) { return false; } }
  function canPrompt() { return !!ev && !done; }
  /* on the menu: phones always (the steps, if the browser has no offer); computers only when the browser can install */
  function offered() { return !STANDALONE && !done && (canPrompt() || (A && A.phone)); }
  function bannerShown() { return !STANDALONE && !done && A && A.phone && !A.lite && (canPrompt() || IOS) && !later(); }

  function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="var(--accent)" stroke="none"/><path d="M13 29V11h8.2c4.1 0 6.8 2.4 6.8 6s-2.7 6-6.8 6H17.6" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27.5" cy="28" r="2.6" fill="#fff" stroke="none"/></svg>';
  var I = {
    add: svg('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 8.5v6M9 11.5h6"/></g>'),
    share: svg('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16"/></g>'),
    plus: svg('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></g>'),
    more: svg('<g fill="currentColor"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></g>'),
    dots: svg('<g fill="currentColor"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></g>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')
  };

  function boot() {
    A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.hooks) return setTimeout(boot, 80);
    var root = A.root, app = root.getElementById('app'), esc = A.esc;
    var css = document.createElement('style');
    css.textContent = [
      '.appban{display:flex;align-items:center;gap:12px;margin:0 0 16px;padding:14px;border-radius:18px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow)}',
      '.appban>svg{width:44px;height:44px;flex:none;filter:drop-shadow(0 4px 10px rgba(12,24,48,.2))}',
      '.appban .abt{flex:1;min-width:0}.appban b{display:block;font-size:15px;font-weight:650;color:var(--ink)}.appban i{display:block;font-style:normal;font-size:13px;color:var(--muted);margin-top:2px}',
      '.appban .abb{display:flex;flex-direction:column;gap:6px;flex:none}',
      '.apb{border:0;border-radius:999px;padding:9px 16px;font:inherit;font-size:14px;font-weight:650;cursor:pointer;background:var(--accent);color:#fff;white-space:nowrap}',
      '.apb.q{background:transparent;color:var(--muted);font-weight:550;padding:4px 10px}',
      '.apsc{display:none;position:fixed;inset:0;background:rgba(8,14,30,.42);z-index:90}.apsc.on{display:block}',
      '.apg{display:none;position:fixed;z-index:91;background:var(--surface);color:var(--ink);box-shadow:0 -18px 48px rgba(8,16,40,.28)}.apg.on{display:block}',
      '.app.phone .apg{left:0;right:0;bottom:0;border-radius:22px 22px 0 0;padding:8px 20px calc(20px + env(safe-area-inset-bottom));animation:apu .22s ease}',
      '.app.phone .apg:before{content:"";display:block;width:40px;height:5px;border-radius:3px;background:var(--line2,var(--line));margin:0 auto 12px}',
      '.app:not(.phone) .apg{left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,calc(100% - 32px));border-radius:20px;padding:22px}',
      '.apg .agh{display:flex;align-items:center;gap:12px;margin-bottom:14px}.apg .agh>svg{width:44px;height:44px;flex:none}.apg h3{margin:0;font-size:18px;font-weight:700}.apg .agh p{margin:2px 0 0;color:var(--muted);font-size:13px}',
      '.apg ol{list-style:none;margin:0 0 18px;padding:0;counter-reset:s}.apg li{counter-increment:s;display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid var(--line);font-size:15px;line-height:1.35}',
      '.apg li:before{content:counter(s);flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-ink,var(--accent));font-weight:700;font-size:13px}',
      '.apg li .k{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--bg);color:var(--accent);flex:none;margin-left:auto}.apg li .k svg{width:20px;height:20px}',
      '.apg li small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}',
      '.apg .apb{width:100%;padding:12px}',
      '@keyframes apu{from{transform:translateY(100%)}to{transform:none}}@media (prefers-reduced-motion:reduce){.app.phone .apg{animation:none}}'
    ].join('');
    root.appendChild(css);
    var scrim = document.createElement('div'); scrim.className = 'apsc hit';
    var sheet = document.createElement('div'); sheet.className = 'apg hit'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Add ' + brand + ' to your home screen');
    app.appendChild(scrim); app.appendChild(sheet);

    /* the theme colour of the phone's status bar and the app window: the top bar of the user's design */
    var TOP = { royal: '#0B1638', classic: '#FFFFFF', aurora: '#34299C', ocean: '#0A2A5E', sunrise: '#FFFFFF', forest: '#0C3D26', midnight: '#0B101B' };
    function paintTop() {
      var t = A.currentTheme ? A.currentTheme() : 'royal', c = TOP[t] || (CFG.customTheme && CFG.customTheme.top) || '#0B1638';
      tag('meta', { name: 'theme-color', content: c });
      tag('meta', { name: 'apple-mobile-web-app-status-bar-style', content: /^#fff/i.test(c) ? 'default' : 'black' });
    }
    (function wait() { if (!window.__PSX_THEMES_READY__) return setTimeout(wait, 100); paintTop(); if (A.setTheme && !A.setTheme.__app) { var st = A.setTheme; A.setTheme = function () { var r = st.apply(this, arguments); paintTop(); return r; }; A.setTheme.__app = true; } })();

    var baseZ = null;
    function raise(on) { /* Fluid and classic pages: PeopleSoft's own footer must not cover the sheet */
      if (A.lite) { if (on) { if (baseZ === null) baseZ = A.host.style.zIndex; A.host.style.zIndex = '2147483000'; } else if (baseZ !== null) { A.host.style.zIndex = baseZ; baseZ = null; } }
    }
    function guideHtml() {
      var head = '<div class="agh">' + MARK + '<div><h3>Add ' + esc(brand) + ' to your home screen</h3><p>It opens full screen, like an app</p></div></div>';
      if (IOS) return head + '<ol>' +
        '<li><div>Tap <b>Share</b> in Safari<small>At the bottom of the screen. On newer iPhones, tap ••• first.</small></div><span class="k">' + I.share + '</span></li>' +
        '<li><div>Tap <b>Add to Home Screen</b><small>Scroll down the list if you do not see it.</small></div><span class="k">' + I.plus + '</span></li>' +
        '<li><div>Tap <b>Add</b><small>' + esc(brand) + ' is now on your home screen.</small></div><span class="k">' + I.check + '</span></li></ol>' +
        '<button class="apb" data-app="done">Done</button>';
      return head + '<ol>' +
        '<li><div>Open your browser’s menu<small>The ⋮ or ☰ button, usually at the top right.</small></div><span class="k">' + I.dots + '</span></li>' +
        '<li><div>Tap <b>Install app</b> or <b>Add to Home screen</b><small>If you see neither, ' + esc(brand) + ' is probably installed already.</small></div><span class="k">' + I.plus + '</span></li>' +
        '<li><div>Confirm with <b>Install</b> or <b>Add</b></div><span class="k">' + I.check + '</span></li></ol>' +
        '<button class="apb" data-app="done">Done</button>';
    }
    function openGuide() { closeMenus(); sheet.innerHTML = guideHtml(); sheet.classList.add('on'); scrim.classList.add('on'); raise(true); var b = sheet.querySelector('.apb'); if (b) b.focus(); }
    function closeGuide() { if (!sheet.classList.contains('on')) return; sheet.classList.remove('on'); scrim.classList.remove('on'); raise(false); }
    function closeMenus() { try { A.closeQab(); } catch (e) { } var h = root.querySelector('.hub.on'); if (h) { var x = h.querySelector('[data-hclose]'); if (x) x.click(); } }
    function install() {
      if (canPrompt()) {
        var e = ev; ev = null; closeMenus();
        try { e.prompt(); } catch (x) { openGuide(); return; }
        (e.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome === 'accepted') done = true; refresh(); });
      } else openGuide();
    }

    /* the card on the phone homepage (above the workspaces) */
    A.hooks.homeBanner = function () {
      if (!bannerShown()) return '';
      return '<div class="appban" role="region" aria-label="' + esc(brand) + ' app">' + MARK + '<div class="abt"><b>Get the ' + esc(brand) + ' app</b><i>Add it to your home screen: one tap, full screen</i></div>' +
        '<div class="abb"><button class="apb" data-app="go">' + (canPrompt() ? 'Install' : 'Show me how') + '</button><button class="apb q" data-app="later">Not now</button></div></div>';
    };
    /* a line in the menus: PSX menu on a phone (psx-phone.js), account menu on a computer (psx.js) */
    function row() {
      if (!offered()) return '';
      var phone = A.phone;
      return '<button class="pr" data-app="go"><span class="pi">' + I.add + '</span><div><b>' + (phone ? 'Add ' + esc(brand) + ' to home screen' : 'Install ' + esc(brand) + ' as an app') + '</b><i>' +
        (phone ? 'Opens full screen, like an app' : 'Its own window, from the taskbar or Dock') + '</i></div></button>';
    }
    A.hooks.userExtra = row;
    A.install = { row: row, run: install, guide: openGuide, standalone: STANDALONE, ios: IOS, available: offered };

    function refresh() { if (!A.lite && A.phone && A.renderHome) try { A.renderHome(); } catch (e) { } }
    window.__PSX_INSTALL_REFRESH__ = refresh;
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-app]');
      if (!b) { if (e.target === scrim) closeGuide(); return; }
      var w = b.getAttribute('data-app');
      if (w === 'go') install();
      else if (w === 'later') { try { localStorage.setItem(LATER, String(Date.now())); } catch (x) { } refresh(); }
      else if (w === 'done') { closeGuide(); try { localStorage.setItem(LATER, String(Date.now())); } catch (x) { } refresh(); }
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeGuide(); });
    if (bannerShown()) refresh();
  }
  function refresh() { if (window.__PSX_INSTALL_REFRESH__) window.__PSX_INSTALL_REFRESH__(); }
  function say(m) {
    var a = window.__PSX_API__; if (!a) return;
    var t = document.createElement('div'); t.textContent = m;
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#0C1830;color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;z-index:95;box-shadow:0 10px 30px rgba(0,0,0,.25)';
    a.root.getElementById('app').appendChild(t); setTimeout(function () { t.remove(); }, 4000);
  }
  boot();
})();
