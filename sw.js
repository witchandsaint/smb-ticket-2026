const CACHE='smb-ticket-v1';
const FILES=['./','./index.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await Promise.race([fetch(e.request),new Promise((_,j)=>setTimeout(()=>j(new Error('t')),3000))]);
      if(r&&r.ok)c.put(e.request,r.clone());
      return r;
    }catch(err){
      return (await c.match(e.request))||(await c.match('./index.html'))||Response.error();
    }
  })());
});
