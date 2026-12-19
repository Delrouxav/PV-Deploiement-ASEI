/* PV Déploiement ASEI V3.3.4 — restauration de la PWA, sans modification métier. */
const C='pvasei-v334-reparation-identite-20261219';
const SCOPE=new URL(self.registration.scope);
const FILES=['./','index.html','folders-v334.js','app-v332.js','dashboard-v332.js','management-v332.js','mail.js','export-v332.js','reminder.js','model.js','fixed-v332.js','model.css','asei.jpeg','spie.jpeg','stock.js','manifest.json','manifest.webmanifest','icon.png','icon512.png'];
const CDN=new Set([
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js'
]);
self.addEventListener('install', e => e.waitUntil(caches.open(C)
  .then(c=>c.addAll(FILES.map(f=>new Request(new URL(f,SCOPE),{cache:'reload'}))))
  .then(()=>self.skipWaiting())));
self.addEventListener('activate', e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const local=u.origin===SCOPE.origin&&u.pathname.startsWith(SCOPE.pathname);
  if(!local&&!CDN.has(u.href))return;
  if(u.pathname.includes('/rest/v1/')||u.pathname.includes('/auth/v1/'))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    try{
      const response=await fetch(r,{cache:'no-cache'});
      if(response.ok||response.type==='opaque'){
        try{await c.put(r,response.clone())}catch{}
      }
      return response;
    }catch(error){
      const cached=await c.match(r);
      if(cached)return cached;
      if(local&&r.mode==='navigate'&&(u.pathname===SCOPE.pathname||u.pathname===new URL('index.html',SCOPE).pathname)){
        const offline=await c.match(new URL('index.html',SCOPE).href);
        if(offline)return offline;
      }
      throw error;
    }
  })());
});
