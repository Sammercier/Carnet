// Garde l'app en cache sur l'iPhone pour qu'elle marche hors ligne.
// Aucune donnée de paris ne passe ici : elles restent dans le stockage local du téléphone.
// Page principale : on essaie d'abord la version en ligne (mise à jour immédiate), sinon la copie gardée.
// Autres fichiers (police, icônes) : copie gardée d'abord, rafraîchie en arrière-plan.
const C='paris-lnh-r59';
const FILES=['./','index.html','archivo.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const isPage=req.mode==='navigate'||/\/(index\.html)?$/.test(new URL(req.url).pathname);
  if(isPage){
    e.respondWith((async()=>{
      try{
        const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),4000);
        const r=await fetch(req,{cache:'no-store',signal:ctrl.signal});clearTimeout(t);
        if(r&&r.ok){const c=await caches.open(C);c.put('index.html',r.clone());return r}
        throw new Error('bad');
      }catch(_){return (await caches.match('index.html'))||(await caches.match('./'))||Response.error()}
    })());
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{
    const net=fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
