// Офлайн-режим: сначала пробуем свежую версию из сети, без сети показываем сохранённую.
const V='mycar-7';
const FILES=['./','index.html','manifest.json','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    try{
      const res=await fetch(r,{cache:'no-cache'});
      if(res.ok)c.put(r,res.clone());
      return res;
    }catch(err){
      return (await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('index.html'):undefined)||Response.error();
    }
  })());
});
