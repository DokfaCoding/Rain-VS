const CACHE='rain-vs-app-v2';
const HOME=new URL('./',self.registration.scope).href;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.svg','./icon-512.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,HOME),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rain-vs-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const url=new URL(req.url);
 const canonical=url.origin+url.pathname;
 if(req.mode==='navigate'){
  if(canonical!==HOME && canonical!==HOME+'index.html')return;
  event.respondWith(fetch(req).then(async response=>{if(response.ok&&!response.redirected&&!url.search&&response.headers.get("Content-Type")?.startsWith("text/html")){const cache=await caches.open(CACHE);await cache.put(HOME,response.clone());}return response;}).catch(async()=>await (await caches.open(CACHE)).match(HOME)||Response.error()));
 }else{
  event.respondWith(fetch(req).catch(async()=>await (await caches.open(CACHE)).match(req)||Response.error()));
 }
});