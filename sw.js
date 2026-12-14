// ATMOS service worker: network first, so a new deployment is never hidden behind an old copy.
// The cached app shell only appears when the network is unavailable. Weather API responses are
// never cached here; the app labels its own saved forecast as out of date.
const CACHE='atmos-shell-v3';
const SHELL=['/','/styles.css','/app.js','/weather.js','/guidance.js','/favicon.svg','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin||url.pathname.startsWith('/api/'))return;
  event.respondWith(fetch(request).then(response=>{
    if(response.ok&&SHELL.includes(url.pathname)){const copy=response.clone();caches.open(CACHE).then(c=>c.put(request,copy));}
    return response;
  }).catch(async()=>(await caches.match(request,{ignoreSearch:request.mode==='navigate'}))||(request.mode==='navigate'?caches.match('/'):Response.error())));
});
