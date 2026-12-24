/* Povoamento offline — v10
   Página: rede primeiro (até 4 s) e cache se estiver sem sinal → com internet sempre abre a versão mais nova.
   Demais arquivos: cache primeiro. Versão nova do SW entra sozinha (skipWaiting) — os dados ficam no aparelho e não são afetados. */
const V='povoa-v32';const ARQ=['./','index.html','manifest.webmanifest','mp-logo-180.png','mp-logo-192.png','mp-logo-512.png','jspdf.min.js','html2canvas.min.js','archivo-600.woff2','archivo-700.woff2','archivo-800.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('povoa-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function rede(req,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),ms);fetch(req,{cache:'no-store'}).then(r=>{clearTimeout(t);ok(r)},err=>{clearTimeout(t);no(err)})})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/despesca/'))return; /* o app de Despesca tem o próprio cache */ /* API do Meu Pescado nunca passa pelo cache */
 const nav=e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 const key=nav?'index.html':u.pathname.replace(/^.*\//,'');
 if(nav){e.respondWith(caches.open(V).then(c=>rede(e.request,4000).then(r=>{if(r.ok){c.put('index.html',r.clone())}return r.ok?r:c.match('index.html').then(m=>m||r)}).catch(()=>c.match('index.html'))));return}
 e.respondWith(caches.open(V).then(c=>c.match(key).then(r=>r||fetch(e.request,{cache:'no-cache'}).then(n=>{if(n.ok&&ARQ.includes(key))c.put(key,n.clone());return n}))))});
