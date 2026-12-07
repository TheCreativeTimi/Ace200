const V='ace200-v13',FILES=['./','index.html','styles.css','playful.css','art.js','visuals.js','analytics.js','app.js','data.js','past.js','manifest.webmanifest','assets/ace200-flame.png','assets/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Network first (so new lessons show up right away), cache as the offline fallback.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.pathname.startsWith('/api/')||u.pathname.startsWith('/ingest'))return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r&&r.ok&&(u.origin===location.origin||u.host.includes('gstatic')||u.host.includes('googleapis'))){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}
    return r;
  }).catch(()=>caches.match(e.request).then(h=>h||caches.match('index.html'))));
});
