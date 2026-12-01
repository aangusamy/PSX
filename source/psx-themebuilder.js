/* psx-themebuilder.js : Theme builder and settings page. Loads after psx-themes.js.
   Ctrl+K "Theme builder" opens a panel on the right: colours, logo, brand text, the default design and navigation style,
   whether users may switch, and every PSX feature on or off. Colours, logo and brand show at once on the page (this page
   only, nothing kept on the server). "Copy PSX_CONFIG_JS" gives the complete text of the PSX_CONFIG_JS object: the
   current settings (tours included) with the changes, ready to paste. The draft is kept in this browser.
   Nothing is written to PeopleSoft: publishing needs access to PSX_CONFIG_JS. themeBuilder: false hides it. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__ || !A.previewTheme || !A.commands) return setTimeout(boot, 80);
    if (window.__PSX_THB__) return; window.__PSX_THB__ = true;
    var CFG = window.__PSX_CFG__ || {};
    if (CFG.themeBuilder === false) return;
    var root = A.root, esc = A.esc;
    function $(id) { return root.getElementById(id); }
    var app = $('app');
    var PSM = /^\/ps[pc]\/([^\/]+?)(?:_newwin|_\d+)?\//.exec(location.pathname) || [0, 'ps'];
    var DRAFT = 'psx-theme-draft:' + PSM[1];
    var ICO = '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="14.5" cy="7" r="1.2"/></svg>';
    var PRESETS = {
      royal: { accent: '#1557D6', top1: '#0B1638', top2: '#0E1D4A', hero1: '#10307C', hero2: '#2466D8', side1: '#0B1638', side2: '#0D2260', bg: '#F1F5FC' },
      ocean: { accent: '#0B63CE', top1: '#0A2A5E', top2: '#1B86D8', hero1: '#0A2A5E', hero2: '#27B6C9', side1: '#08224E', side2: '#136BB8', bg: '#F1F5FB' },
      aurora: { accent: '#5B4BDB', top1: '#34299C', top2: '#B24BD0', hero1: '#4A3BD0', hero2: '#E0569B', side1: '#231A78', side2: '#6A3CC4', bg: '#F5F4FB' },
      forest: { accent: '#16794A', top1: '#0C3D26', top2: '#4FA83F', hero1: '#0F5132', hero2: '#7CC24B', side1: '#0A3320', side2: '#2B8A45', bg: '#F3F7F3' },
      sunrise: { accent: '#D9481C', top1: '#4A180A', top2: '#B8501C', hero1: '#D9401F', hero2: '#F2C230', side1: '#4A180A', side2: '#B8501C', bg: '#FBF6F2' },
      graphite: { accent: '#3B82F6', top1: '#111827', top2: '#1F2937', hero1: '#1F2937', hero2: '#4B5563', side1: '#111827', side2: '#374151', bg: '#F3F4F6' }
    };
    var COLOURS = [['accent', 'Accent (buttons, links)'], ['top1', 'Top bar, left'], ['top2', 'Top bar, right'], ['hero1', 'Banner, left'], ['hero2', 'Banner, right'], ['side1', 'Sidebar, top'], ['side2', 'Sidebar, bottom'], ['bg', 'Page background']];
    var FEATURES = [['smartSearch', 'Smart search in Ctrl+K (job KU0005)'], ['errorExplainer', 'Error explainer in message boxes'], ['timeline', 'Record timeline'], ['rightPanel', 'Right-hand panel'], ['rightPanelOpen', 'Panel open for users who have not chosen'],
      ['myWorkspaces', 'Personal workspaces'], ['fillFromText', 'Fill from text'], ['hoverCards', 'Hover cards (needs IScript_PersonCard)'], ['classicShell', 'New design on classic pages'], ['tourBuilder', 'Tour builder in Ctrl+K'], ['themeBuilder', 'Theme builder in Ctrl+K']];
    var MODES = [['', 'Each user picks'], ['hover', 'Hover menu'], ['menubar', 'Menu bar'], ['tree', 'Tree'], ['columns', 'Columns'], ['crumbs', 'Breadcrumbs']];

    var st = document.createElement('style');
    st.textContent = [
      '.thb{position:fixed;right:56px;top:68px;bottom:16px;z-index:57;width:380px;background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:0 22px 50px -14px rgba(8,22,66,.45);display:none;flex-direction:column;overflow:hidden}.thb.on{display:flex}',
      '.thh{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line2);flex:none}.thh b{font-size:15px;font-weight:730}.thh svg{width:19px;height:19px;color:var(--accent);fill:none;stroke:currentColor;stroke-width:1.7}.thh .x{margin-left:auto;width:28px;height:28px;border-radius:7px;color:var(--muted)}.thh .x:hover{background:var(--hover)}',
      '.thc{overflow:auto;flex:1;padding:4px 16px 12px}.thc h4{margin:14px 0 6px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
      '.thc label.f{display:block;font-size:12px;font-weight:620;color:var(--ink2);margin:7px 0 3px}',
      '.thc input[type=text],.thc input[type=number],.thc select{box-sizing:border-box;width:100%;height:32px;border:1px solid var(--line);border-radius:8px;padding:0 9px;font-family:inherit;font-size:13px;color:var(--ink);background:var(--surface);outline:none}.thc input:focus,.thc select:focus{border-color:var(--accent)}',
      '.thg{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.thg label{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink2)}.thg input[type=color]{width:34px;height:26px;border:1px solid var(--line);border-radius:6px;padding:1px;background:var(--surface);flex:none;cursor:pointer}',
      '.thk{display:flex;align-items:flex-start;gap:8px;font-size:12.5px;color:var(--ink2);margin:5px 0}.thk input{margin-top:2px;accent-color:var(--accent)}',
      '.thl{display:flex;align-items:center;gap:8px;margin-top:4px}.thl img{max-height:30px;max-width:120px;border:1px dashed var(--line);border-radius:6px;padding:2px;background:#0B1638}.thl button{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--line);font-size:12.5px;font-weight:640;color:var(--ink2)}',
      '.thn{font-size:11.5px;color:var(--muted);margin-top:4px;line-height:1.4}',
      '.thf{display:flex;gap:8px;align-items:center;padding:12px 16px;border-top:1px solid var(--line2);flex:none}.thf button{height:34px;padding:0 13px;border-radius:9px;border:1px solid var(--line);font-size:13px;font-weight:650;color:var(--ink2)}.thf button.pri{background:var(--accent);border-color:var(--accent);color:#fff;flex:1}'
    ].join('\n');
    root.appendChild(st);
    var box = document.createElement('aside'); box.className = 'thb hit'; box.setAttribute('aria-label', 'Theme builder'); app.appendChild(box);
    var file = document.createElement('input'); file.type = 'file'; file.accept = 'image/png,image/jpeg,image/svg+xml,image/gif,image/webp'; file.style.display = 'none'; app.appendChild(file);

    var conf = CFG.config || {};
    function startState() {
      var d = null; try { d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch (e) { }
      if (d) return d;
      var ct = conf.customTheme || {};
      var s = { ct: Object.assign({ name: 'Company' }, PRESETS.royal, ct), brand: conf.brand || 'PSX', product: conf.product == null ? '' : conf.product, productAuto: conf.product == null,
        useCustom: conf.theme === 'custom', showSwitchers: conf.showSwitchers !== false, mode: conf.mode || '', f: {} };
      FEATURES.forEach(function (x) { s.f[x[0]] = x[0] === 'rightPanelOpen' ? !!conf[x[0]] : conf[x[0]] !== false; });
      return s;
    }
    var S = null, before = null, brandHtml = null;
    function saveDraft() { try { localStorage.setItem(DRAFT, JSON.stringify(S)); } catch (e) { } }
    function preview() {
      A.previewTheme(S.ct);
      var b = $('brand'); if (b) b.innerHTML = (brandHtml.match(/^<svg class="bmk"[\s\S]*?<\/svg>/) || [''])[0] + esc(S.brand || 'PSX') + (S.productAuto ? (brandHtml.match(/ <i>.*<\/i>$/) || [''])[0] : S.product ? ' <i>' + esc(S.product) + '</i>' : '');
    }
    function render() {
      var ct = S.ct;
      box.innerHTML = '<div class="thh">' + ICO + '<b>Theme builder</b><button class="x" data-th="close" title="Close (the draft stays in this browser)">✕</button></div><div class="thc">' +
        '<h4>Design</h4><label class="f">Name</label><input type="text" data-k="ct.name" value="' + esc(ct.name || '') + '">' +
        '<label class="f">Start from</label><select data-th="preset"><option value="">Choose colours…</option>' + Object.keys(PRESETS).map(function (k) { return '<option value="' + k + '">' + k.charAt(0).toUpperCase() + k.slice(1) + '</option>'; }).join('') + '</select>' +
        '<h4>Colours</h4><div class="thg">' + COLOURS.map(function (c) { return '<label><input type="color" data-k="ct.' + c[0] + '" value="' + esc(ct[c[0]] || '#000000') + '">' + esc(c[1]) + '</label>'; }).join('') + '</div>' +
        '<h4>Logo and name</h4><div class="thl">' + (ct.logo ? '<img src="' + esc(ct.logo) + '" alt="Logo">' : '<span class="thn" style="margin:0">No logo</span>') + '<button data-th="upload">Upload…</button>' + (ct.logo ? '<button data-th="nologo">Remove</button>' : '') + '</div>' +
        '<label class="f">Logo address (instead of uploading)</label><input type="text" data-k="ct.logo" placeholder="https:/' + '/… or leave empty" value="' + esc(ct.logo && ct.logo.indexOf('data:') === 0 ? '' : ct.logo || '') + '">' +
        '<label class="f">Logo width (px)</label><input type="number" min="16" max="200" data-k="ct.logoWidth" value="' + esc(ct.logoWidth || 34) + '">' +
        '<label class="f">Brand text (top left)</label><input type="text" data-k="brand" value="' + esc(S.brand) + '">' +
        '<label class="f">Badge next to the brand</label><input type="text" data-k="product" placeholder="Empty = no badge" value="' + esc(S.productAuto ? '' : S.product) + '"' + (S.productAuto ? ' disabled' : '') + '>' +
        '<label class="thk"><input type="checkbox" data-k="productAuto"' + (S.productAuto ? ' checked' : '') + '> Badge from the node name (HRMS → HCM)</label>' +
        '<h4>For everyone</h4>' +
        '<label class="thk"><input type="checkbox" data-k="useCustom"' + (S.useCustom ? ' checked' : '') + '> Everyone starts with this design</label>' +
        '<label class="thk"><input type="checkbox" data-k="showSwitchers"' + (S.showSwitchers ? ' checked' : '') + '> Users may switch design and navigation style</label>' +
        '<label class="f">Navigation style</label><select data-k="mode">' + MODES.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === S.mode ? ' selected' : '') + '>' + esc(m[1]) + '</option>'; }).join('') + '</select>' +
        '<h4>Features</h4>' + FEATURES.map(function (x) { return '<label class="thk"><input type="checkbox" data-k="f.' + x[0] + '"' + (S.f[x[0]] ? ' checked' : '') + '> ' + esc(x[1]) + '</label>'; }).join('') +
        '<div class="thn">Colours, logo and brand show on this page now. Features change after publishing. Publish: Copy, paste over the whole content of PSX_CONFIG_JS, save, clear the cache.</div>' +
        '</div><div class="thf"><button data-th="reset" title="Back to the published settings">Reset</button><button class="pri" data-th="copy">Copy PSX_CONFIG_JS</button></div>';
    }
    function set(path, v) { var p = path.split('.'); if (p.length === 1) S[p[0]] = v; else S[p[0]][p[1]] = v; }
    box.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      var v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (k === 'ct.logoWidth') v = Math.max(16, Math.min(200, +v || 34));
      if (k === 'ct.logo' && !v && S.ct.logo && S.ct.logo.indexOf('data:') === 0) return; /* the address box is empty while an uploaded logo is used */
      set(k, v); saveDraft(); preview();
      if (k === 'productAuto') render();
    });
    box.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-th') === 'preset' && e.target.value) { Object.assign(S.ct, PRESETS[e.target.value]); saveDraft(); preview(); render(); return; }
      if (e.target.type === 'checkbox' || e.target.tagName === 'SELECT') { var k = e.target.getAttribute('data-k'); if (k) { set(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); saveDraft(); preview(); if (k === 'productAuto') render(); } }
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-th]'); if (!b) return;
      var a = b.getAttribute('data-th');
      if (a === 'close') return close();
      if (a === 'upload') return file.click();
      if (a === 'nologo') { S.ct.logo = ''; saveDraft(); preview(); return render(); }
      if (a === 'reset') { try { localStorage.removeItem(DRAFT); } catch (x) { } S = startState(); preview(); return render(); }
      if (a === 'copy') return copy(output(), b);
    });
    /* an uploaded logo is made small (at most 64 px high) and kept as a data address inside PSX_CONFIG_JS */
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; file.value = ''; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var src = r.result;
        if (/svg/i.test(f.type)) { if (src.length > 40000) return alertSize(); S.ct.logo = src; saveDraft(); preview(); return render(); }
        var img = new Image();
        img.onload = function () {
          var h = Math.min(64, img.height), w = Math.round(img.width * h / img.height), c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          var out = c.toDataURL('image/png'); if (out.length > 60000) return alertSize();
          S.ct.logo = out; S.ct.logoWidth = Math.min(200, Math.round(w * 30 / h)); saveDraft(); preview(); render();
        };
        img.src = src;
      };
      r.readAsDataURL(f);
    });
    function alertSize() { var n = box.querySelector('.thl'); if (n) n.insertAdjacentHTML('afterend', '<div class="thn" style="color:#A3261B">That image is too large for the settings object. Use a smaller image or a logo address.</div>'); }

    function output() {
      var o = JSON.parse(JSON.stringify(conf)), ct = {};
      COLOURS.forEach(function (c) { ct[c[0]] = S.ct[c[0]]; });
      ct.name = S.ct.name || 'Company'; if (S.ct.logo) { ct.logo = S.ct.logo; ct.logoWidth = +S.ct.logoWidth || 34; }
      o.customTheme = ct; o.brand = S.brand || 'PSX'; o.product = S.productAuto ? null : S.product;
      o.theme = S.useCustom ? 'custom' : (o.theme === 'custom' ? '' : o.theme || ''); o.showSwitchers = !!S.showSwitchers; o.mode = S.mode || '';
      FEATURES.forEach(function (x) { o[x[0]] = !!S.f[x[0]]; });
      var head = '/* PSX settings (PSX_CONFIG_JS), made with the PSX Theme builder on ' + new Date().toISOString().slice(0, 10) + '.\n   Paste over the whole content of the HTML object PSX_CONFIG_JS, save, clear the cache. */\n';
      /* PeopleSoft's minifier must not see a double slash (web addresses, data addresses) */
      return head + 'window.PSX_CONFIG = ' + JSON.stringify(o, null, 2).split('/').join('\\/') + ';\n';
    }
    A.themeConfigText = output;
    function copy(s, btn) {
      function done() { var t = btn.textContent; btn.textContent = 'Copied: paste into PSX_CONFIG_JS'; setTimeout(function () { btn.textContent = t; }, 2600); }
      try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(done, fb); } catch (e) { }
      fb();
      function fb() { var t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { } t.remove(); }
    }

    function open() {
      A.closeMega(); A.closePal(); A.closeQab();
      before = A.currentTheme ? A.currentTheme() : null; var b = $('brand'); brandHtml = b ? b.innerHTML : '';
      S = startState(); render(); box.classList.add('on'); preview();
    }
    function close() {
      box.classList.remove('on');
      if (before && A.setTheme) { var known = A.themes().some(function (t) { return t.id === before; }); A.setTheme(known ? before : 'royal'); }
      var b = $('brand'); if (b && brandHtml != null) b.innerHTML = brandHtml;
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on') && !root.activeElement) close(); }, true);
    A.commands.push({ label: 'Theme builder', sub: 'Colours, logo, defaults and features for everyone (for admins)', keywords: 'theme builder colours colors logo brand design settings admin config features', icon: ICO, run: open });
    A.openThemeBuilder = open;
  }
  boot();
})();
