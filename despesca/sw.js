/* Despesca offline. Página: rede primeiro (até 4 s) e cache se estiver sem sinal. Demais arquivos: cache primeiro.
   Só mexe nos caches "desp-" (o app de Povoamento mora na mesma origem e tem os dele). */
const V='desp-v11';const ARQ=['./','index.html','manifest.webmanifest','desp-180.png','desp-192.png','desp-512.png','jspdf.min.js','html2canvas.min.js','archivo-600.woff2','archivo-700.woff2','archivo-800.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('desp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function rede(req,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),ms);fetch(req,{cache:'no-store'}).then(r=>{clearTimeout(t);ok(r)},err=>{clearTimeout(t);no(err)})})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/despesca/'))return;
 const nav=e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 const key=nav?'index.html':u.pathname.replace(/^.*\//,'');
 if(nav){e.respondWith(caches.open(V).then(c=>rede(e.request,4000).then(r=>{if(r.ok){c.put('index.html',r.clone())}return r.ok?r:c.match('index.html').then(m=>m||r)}).catch(()=>c.match('index.html'))));return}
 e.respondWith(caches.open(V).then(c=>c.match(key).then(r=>r||fetch(e.request,{cache:'no-cache'}).then(n=>{if(n.ok&&ARQ.includes(key))c.put(key,n.clone());return n}))))});
