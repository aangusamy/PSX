/* Rebuilds the generated files from the sources in this folder. Run from the project folder:  node source/build.js
     ../psx-live.js   = psx-live.loader.js with all the sources placed inside PSX_START()
     ../psx-bundle.js = (local demo only, not in git) the pre-crawled demo menu + the same sources
   The generated files go to the project folder, next to the other files that are pasted into PeopleSoft.
   Edit only the sources; never edit psx-live.js or psx-bundle.js by hand. */
var fs = require('fs'), path = require('path'), vm = require('vm');
var OUT = path.join(__dirname, '..');
function rd(f) { return fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n'); }
function rdOut(f) { return fs.readFileSync(path.join(OUT, f), 'utf8').replace(/\r\n/g, '\n'); }
function wr(f, s) { fs.writeFileSync(path.join(OUT, f), s); console.log(f + '  ' + Buffer.byteLength(s).toLocaleString('en-US') + ' bytes'); }

var MARK = '/*__PSX_SOURCES__*/', START = '/* PSX — client-side navigation';
var sources = [rd('psx.js'), rd('psx-modes.js'), rd('psx-themes.js'), rd('psx-shell.js'), rd('psx-reflow.js'), rd('psx-fluid.js'), rd('psx-phone.js'), rd('psx-install.js'), rd('psx-procmon.js'), rd('psx-hovercard.js'), rd('psx-fill.js'), rd('psx-smart.js'), rd('psx-explain.js'), rd('psx-timeline.js'), rd('psx-panel.js'), rd('psx-workspaces.js'), rd('psx-tours.js'), rd('psx-themebuilder.js'), rd('psx-usage.js'), rd('psx-tips.js')].map(function (s) { return s.trim(); }).join('\n\n');
if (sources.indexOf(START) !== 0) throw new Error('psx.js must start with: ' + START);

var loader = rd('psx-live.loader.js');
if (loader.split(MARK).length !== 2) throw new Error('psx-live.loader.js must contain ' + MARK + ' exactly once');
/* version: build date + first 6 characters of a hash of everything that goes into psx-live.js */
var d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
var VERSION = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + '-' + require('crypto').createHash('sha1').update(loader + sources).digest('hex').slice(0, 6);
if (loader.indexOf('__PSX_VERSION__') < 0) throw new Error('psx-live.loader.js must contain __PSX_VERSION__');
var live = loader.replace('__PSX_VERSION__', VERSION).replace(MARK, function () { return sources; });
console.log('version ' + VERSION);

var bundle = null;
if (fs.existsSync(path.join(OUT, 'psx-bundle.js'))) {
  var old = rdOut('psx-bundle.js'), cut = old.indexOf(START);
  if (old.indexOf('window.__PSX_NAV__=') !== 0 || cut < 0) throw new Error('psx-bundle.js does not look like the demo bundle; not touching it');
  bundle = old.slice(0, cut) + sources + '\n';
}

/* refuse to write anything that does not parse */
new vm.Script(live, { filename: 'psx-live.js' });
if (bundle) new vm.Script(bundle, { filename: 'psx-bundle.js' });

wr('psx-live.js', live);
if (bundle) wr('psx-bundle.js', bundle);
