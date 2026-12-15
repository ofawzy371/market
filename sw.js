const V='202612152023';
const CACHE='market-'+V;
const SHELL=['./','./index.html','./data.js','./manifest.webmanifest','./ae-logo.png','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon-32.png'];
self.addEventListener('install',function(e){
  e.waitUntil((async function(){
    const c=await caches.open(CACHE);
    await Promise.all(SHELL.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',function(e){
  e.waitUntil((async function(){
    const ks=await caches.keys();
    await Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
    await self.clients.claim();
  })());
});
async function netFirst(req,fallback){
  const c=await caches.open(CACHE);
  try{
    const r=await fetch(req,{cache:'no-store'});
    if(r&&r.ok)c.put(req,r.clone());
    return r;
  }catch(err){
    const hit=await c.match(req,{ignoreSearch:true});
    if(hit)return hit;
    if(fallback){const f=await c.match(fallback);if(f)return f}
    throw err;
  }
}
async function cacheFirst(req){
  const c=await caches.open(CACHE);
  const hit=await c.match(req,{ignoreSearch:true});
  if(hit)return hit;
  const r=await fetch(req);
  if(r&&r.ok)c.put(req,r.clone());
  return r;
}
self.addEventListener('fetch',function(e){
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate'||/\/index\.html$|\/$/.test(url.pathname)){e.respondWith(netFirst(req,'./index.html'));return}
  if(/data\.js$/.test(url.pathname)){e.respondWith(netFirst(req,null));return}
  e.respondWith(cacheFirst(req));
});
