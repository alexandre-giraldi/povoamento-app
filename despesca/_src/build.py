import re,json,shutil,os,hashlib,base64
def csp(h):
    """só roda o script desta página (pelo hash) e só fala com os endereços listados"""
    h=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',h)
    sc=re.findall(r'<script>(.*?)</script>',h,re.S);assert len(sc)==1
    x=base64.b64encode(hashlib.sha256(sc[0].encode()).digest()).decode()
    c=f"default-src 'none'; script-src 'self' 'sha256-{x}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://qdyapwteqgbpvmawmxry.supabase.co https://app.meupescado.com.br https://marine-api.open-meteo.com; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"
    return h.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+c+'">',1)
SRC='/home/claude/povoamento-app/index.html';OUT='/home/claude/povoamento-app/despesca'
_p=open(SRC).read();_i=_p.index('/*ACESSO>*/');_j=_p.index('/*<ACESSO*/');_p=_p[:_i]+'/*ACESSO>*/\n'+open('acesso.js').read()+_p[_j:];open(SRC,'w').write(csp(_p));L=open(SRC).read().split('\n')
def ln(a,b,first=None,last=None):
    seg=L[a-1:b]
    if first: assert seg[0].startswith(first),(a,seg[0][:60])
    if last: assert seg[-1].startswith(last),(b,seg[-1][:60])
    return '\n'.join(seg)
def bloco(first,last,n=None):
    i=next(k for k,x in enumerate(L) if x.startswith(first))
    j=next(k for k in range(i,len(L)) if L[k].startswith(last))
    if n: assert j-i+1==n,(first,j-i+1)
    return '\n'.join(L[i:j+1])
css1=ln(17,62,'<style>','</style>');css2=ln(65,156,'<style>','</style>')
hdr=bloco('<header>','<div id="upd">',13)
assert '<script>' not in hdr
hdr=hdr.replace('Povoamento e Transferência','Despesca').replace('aria-label="Povoamentos salvos"','aria-label="Agenda de despescas"').replace('aria-label="Ajustes e Meu Pescado"','aria-label="Configurações"')
plat=bloco('const UA=','const PLAT_NOME',11);lsl=bloco('const ls=','const ls=',1)
dev=bloco("const KD=",' const loc=await pegaLocal()',7)
util=bloco('const $=','function toast',14)
js=open('app1.js').read()+open('app2.js').read()+open('app3.js').read()
js=js.replace('//@@LS@@',lsl).replace('//@@DEV@@',dev).replace('//@@UTIL@@',util).replace('//@@ACESSO@@',open('acesso.js').read())
assert '@@' not in js
head='''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0A2340">
<meta name="color-scheme" content="light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Despesca">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="desp-180.png">
<link rel="icon" type="image/png" sizes="192x192" href="desp-192.png">
<title>Despesca · Meu Pescado</title>
<meta name="claude:search" content="Aplicativo de campo offline para despesca de camarão: programação e ordem dos viveiros, caixas da carga, mapa do caminhão, biometrias com foto, equipe, maré do dia e relatório.">
'''
html=head+css1+'\n</head>\n<body>\n'+css2.replace('</style>',open('extra.css').read()+'</style>')+'\n'+hdr+'\n\n<script>\n{\n'+plat+'\n'+js+'</script>\n</body>\n</html>\n'
os.makedirs(OUT,exist_ok=True);open(OUT+'/index.html','w').write(csp(html))
for f in ['jspdf.min.js','html2canvas.min.js','archivo-600.woff2','archivo-700.woff2','archivo-800.woff2']: shutil.copy('/home/claude/povoamento-app/'+f,OUT+'/'+f)
ver=re.search(r"const APP_VER='v(\d+)",js).group(1)
open(OUT+'/sw.js','w').write('''/* Despesca offline. Página: rede primeiro (até 4 s) e cache se estiver sem sinal. Demais arquivos: cache primeiro.
   Só mexe nos caches "desp-" (o app de Povoamento mora na mesma origem e tem os dele). */
const V='desp-v%s';const ARQ=['./','index.html','manifest.webmanifest','desp-180.png','desp-192.png','desp-512.png','jspdf.min.js','html2canvas.min.js','archivo-600.woff2','archivo-700.woff2','archivo-800.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('desp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function rede(req,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),ms);fetch(req,{cache:'no-store'}).then(r=>{clearTimeout(t);ok(r)},err=>{clearTimeout(t);no(err)})})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/despesca/'))return;
 const nav=e.request.mode==='navigate'||/\\/(index\\.html)?$/.test(u.pathname);
 const key=nav?'index.html':u.pathname.replace(/^.*\\//,'');
 if(nav){e.respondWith(caches.open(V).then(c=>rede(e.request,4000).then(r=>{if(r.ok){c.put('index.html',r.clone())}return r.ok?r:c.match('index.html').then(m=>m||r)}).catch(()=>c.match('index.html'))));return}
 e.respondWith(caches.open(V).then(c=>c.match(key).then(r=>r||fetch(e.request,{cache:'no-cache'}).then(n=>{if(n.ok&&ARQ.includes(key))c.put(key,n.clone());return n}))))});
'''%ver)
json.dump({"name":"Despesca · Meu Pescado","short_name":"Despesca","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#0A2340","theme_color":"#0A2340","lang":"pt-BR","icons":[{"src":"desp-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"desp-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"desp-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(OUT+'/manifest.webmanifest','w'),ensure_ascii=False)
print('ok',len(html))
