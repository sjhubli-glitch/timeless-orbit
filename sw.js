/* Timeless Orbit app helper.
   The game page is always fetched fresh from the internet (so every update on GitHub reaches the app at once);
   the saved copy is used only when the phone is offline. Card pictures are kept on the phone for speed and
   refreshed in the background. Firebase and other websites are never touched. */
const CACHE='to-cache-v2';   // change this name whenever card pictures change
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  if(req.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('/')||url.pathname.endsWith('.js')||url.pathname.endsWith('.webmanifest')){
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(k=>k.put(req,c));return r}).catch(()=>caches.match(req,{ignoreSearch:true})));
    return;
  }
  if(url.pathname.includes('/cards/')){
    // a card already on the phone is used straight away — no internet check on every move
    e.respondWith(caches.open(CACHE).then(k=>k.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok)k.put(req,r.clone());return r}))));
  }
});
