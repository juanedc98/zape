// Con internet siempre busca la version nueva; sin internet abre la ultima guardada.
const C='zape',BASE=['./','version.json','manifest.webmanifest','icono-192.png','icono-512.png','icono-iphone.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 const nav=q.mode==='navigate',k=nav?'./':q;
 const red=fetch(nav?new Request(q.url,{cache:'no-cache'}):q).then(async r=>{if(r.ok&&!r.redirected){const c=await caches.open(C);await c.put(k,r.clone())}return r});
 e.waitUntil(red.catch(()=>{}));
 e.respondWith((async()=>{const vieja=await caches.match(k);if(!vieja)return red;
  // si la red esta muy lenta, abre la guardada y la nueva queda lista para la proxima
  return Promise.race([red.then(r=>r.ok?r:vieja).catch(()=>vieja),new Promise(s=>setTimeout(()=>s(vieja),4000))])})())});
