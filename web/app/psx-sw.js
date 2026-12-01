/* PSX app: offline page. Goes in the root of PORTAL.war (served as /psx-sw.js), and is used only with appOffline: true
   in PSX_CONFIG_JS. When the app (or PeopleSoft in the browser) opens a page without a connection, it shows a PSX page
   instead of the browser's error. It keeps nothing and changes nothing: every page and file still comes from the
   server, exactly as without it. Only whole-page openings (not frames, not forms sent, not files) pass through here.
   To take it away from every browser: appOffline: false (PSX unregisters it), or replace this file with
   self.addEventListener('install',function(){self.skipWaiting()});self.addEventListener('activate',function(){self.registration.unregister()}); */
var PAGE = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  '<meta name="theme-color" content="#0B1638"><title>No connection</title><style>' +
  'html,body{margin:0;height:100%;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#F1F5FC;color:#0C1830}' +
  'header{height:56px;background:linear-gradient(90deg,#0B1638,#0E1D4A);display:flex;align-items:center;padding:0 16px;gap:10px;color:#fff;font-weight:700;font-size:18px}' +
  'header svg{width:30px;height:30px}main{max-width:420px;margin:12vh auto 0;padding:0 24px;text-align:center}' +
  '.ic{width:64px;height:64px;border-radius:20px;background:#E3ECFB;color:#1557D6;display:grid;place-items:center;margin:0 auto 18px}.ic svg{width:32px;height:32px}' +
  'h1{font-size:22px;margin:0 0 8px}p{margin:0 0 24px;color:#56627A}button{border:0;border-radius:999px;background:#1557D6;color:#fff;font:inherit;font-weight:650;padding:12px 28px}' +
  '</style></head><body><header><svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#fff"/><path d="M13 29V11h8.2c4.1 0 6.8 2.4 6.8 6s-2.7 6-6.8 6H17.6" fill="none" stroke="#1557D6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27.5" cy="28" r="2.6" fill="#1557D6"/></svg>PSX</header>' +
  '<main><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01"/><path d="M3 3l18 18"/></svg></div>' +
  '<h1>No connection</h1><p>PeopleSoft cannot be reached right now. Check your Wi-Fi or mobile data, then try again.</p>' +
  '<button onclick="location.reload()">Try again</button></main>' +
  '<script>addEventListener("online",function(){location.reload()})</script></body></html>';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.mode !== 'navigate' || r.method !== 'GET' || r.destination !== 'document') return; /* everything else: straight to the server */
  e.respondWith(fetch(r).catch(function () {
    return new Response(PAGE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }));
});
