const APP_VER='v22 · 27/12/2026';const KL='mp_desp_lista_v1',KC='mp_desp_cfg_v1',KA='mp_desp_atual_v1';
let PDFF=false; /* fotos da biometria no PDF: só entram se a pessoa pedir (volta a 'Não' ao reabrir o app) */
//@@LS@@
/* ===== aparelho, acessos e localização ===== */
//@@DEV@@
const iso=()=>new Date().toISOString();
/* hora única para cada item que sai (a junção entre celulares distingue os itens apagados pela hora: duas no mesmo milissegundo se perderiam) */
let ultQ=0;const quandoU=()=>{let t=Date.now();if(t<=ultQ)t=ultQ+1;ultQ=t;return new Date(t).toISOString()};
async function marcaLocal(motivo,quieto){const loc=await pegaLocal();if(!loc){if(!quieto)toast('Localização não disponível — permita o acesso à localização');return}S.local=Object.assign({motivo},loc);salvarJa();if(tab==='resumo')upd();if(!quieto)toast('Local registrado ('+loc.prec+' m)')}
const travado=()=>S&&S.status!=='rascunho';
const MUT=new Set(['seg','fzDD','addViv','rmViv','mvViv','iniV','fimV','lancar','del','restItem','addBio','addEq','eqPad','mSel','mCel','mLin','mCol','mTudo','mPasso','mIgual','mCarga','mSepara','mVazia','mNova','mRen','regLocal','togMeta','pModo','tbAdd','tbDel','tbRegra','tbCopia','mDistribui','mTira','mBio']);
const fmtLoc=l=>l?`${l.lat.toFixed(5)}, ${l.lon.toFixed(5)} (±${l.prec} m)`:'—';
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
/* app público: sem dados de nenhuma fazenda. Se o app de Povoamento já foi usado neste navegador, aproveita os viveiros e o login de lá. */
const PV=ls.get('mp_povoa_cfg_v1',{})||{};
let cfg=Object.assign({viv:[],fazendas:[],vivUpd:'',mp:{},clientes:[],equipe:[],cxKg:'25',sobre:'',sobreTipo:'g',cam:{fil:'10',col:'4',alt:'5'},loteMin:800,loteMax:1500,tolGram:3,mare:{}},ls.get(KC,{}));
cfg.mare=Object.assign({nome:'Canavieiras (BA) — barra',lat:-15.68,lon:-38.9,atraso:0},cfg.mare||{});cfg.cam=Object.assign({fil:'10',col:'4',alt:'5'},cfg.cam||{});
if(!Array.isArray(cfg.viv))cfg.viv=[];if(!cfg.viv.length&&Array.isArray(PV.viv)&&PV.viv.length){cfg.viv=JSON.parse(JSON.stringify(PV.viv));cfg.fazendas=PV.fazendas||[];cfg.vivUpd=PV.vivUpd||''}
if(!cfg.mp||!cfg.mp.token){cfg.mp=PV.mp&&PV.mp.token?JSON.parse(JSON.stringify(PV.mp)):(cfg.mp||{})}
['clientes','equipe','fazendas'].forEach(k=>{if(!Array.isArray(cfg[k]))cfg[k]=[]});
let lista=ls.get(KL,[]);if(!Array.isArray(lista))lista=[];
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const agoraDT=()=>{const d=new Date();return hoje()+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function novo(){return{id:uid('d'),tipo:'despesca',criado:iso(),status:'rascunho',data:hoje(),hora:'',fazenda:'',cliente:'',destino:'',placa:'',motorista:'',resp:'',
 gramNeg:'',prevKg:'',cxKg:nstr(cfg.cxKg),sobre:nstr(cfg.sobre),sobreTipo:cfg.sobreTipo||'g',cxPrev:'',cxVieram:'',meta:'',metaObs:'',modoBio:'',
 viv:[],bio:[],cx:[],cam:{fil:String(cfg.cam.fil),col:String(cfg.cam.col),alt:String(cfg.cam.alt)},eq:(cfg.equipe||[]).map(e=>({id:uid('e'),nome:e.nome||'',func:e.func||'',qtd:'1',valor:e.valor||''})),
 sepMode:'viv',seps:[],ui:{viv:'',bio:'',sep:''},mareTxt:'',obs:'',lixo:[]}}
const sobG=(v,t,cx)=>{const pn=x=>parseFloat(String(x==null?'':x).trim().replace(',','.'));const n=pn(v);if(t==='g'||!(n>0))return v;if(t==='kg')return String(Math.round(n*1000));const c=pn(cx);return c>0?String(Math.round(c*n*10)):null};
function sobMig(o,cx){if(o.sobreTipo==='g')return;const g=sobG(o.sobre,o.sobreTipo,cx);if(g===null)return;o.sobre=g;o.sobreTipo='g'}
sobMig(cfg,cfg.cxKg);
function norm(p){sobMig(p,p.cxKg);const b=novo();for(const k in b)if(p[k]==null)p[k]=b[k];['viv','bio','cx','eq','lixo'].forEach(k=>{if(!Array.isArray(p[k]))p[k]=[]});
 p.cam=Object.assign({fil:'10',col:'4',alt:'5'},p.cam);p.ui=Object.assign({viv:'',bio:'',sep:''},p.ui);if(!Array.isArray(p.seps))p.seps=[];p.seps=p.seps.map(String);p.status=p.status||'rascunho';p.tipo='despesca';
 p.viv=p.viv.filter(v=>v&&typeof v==='object'&&v.viv!=null&&String(v.viv).trim());p.viv.forEach(v=>{v.viv=String(v.viv)});p.bio=p.bio.filter(x=>x&&typeof x==='object');p.bio.forEach(x=>{if(!Array.isArray(x.fotos))x.fotos=[];x.fotos=x.fotos.map(String);if(!x.id)x.id=uid('b');x.viv=String(x.viv||'')});
 p.cx=p.cx.filter(x=>x&&typeof x==='object'&&x.viv!=null);p.cx.forEach(x=>{if(!x.id)x.id=uid('c');x.viv=String(x.viv);x.n=String(x.n??'');x.pos=String(x.pos||'');x.bio=String(x.bio||'')});p.eq=p.eq.filter(x=>x&&typeof x==='object');p.eq.forEach(x=>{if(!x.id)x.id=uid('e')});p.lixo=p.lixo.filter(x=>x&&x.item&&x.tipo);return p}
lista=lista.filter(p=>p&&p.id);lista.forEach(norm);
/* 'alt' (versão) só avança quando o conteúdo muda — abrir o app num aparelho desatualizado nunca passa por cima do que os outros lançaram */
const SIG={},sig=p=>JSON.stringify(p,(k,v)=>k==='alt'||k==='preco'||k==='devs'||k==='ui'||k==='criadoPor'?undefined:v);lista.forEach(p=>SIG[p.id]=sig(p));
const altN=a=>new Date(Math.max(Date.now(),(Date.parse(a)||0)+1)).toISOString();
let S=null;
function carregar(id){S=lista.find(p=>p.id===id&&!p.excluido)||lista.find(p=>!p.excluido)||null;if(!S){S=novo();lista.unshift(S)}ls.set(KA,S.id)}
carregar(ls.get(KA,''));
let tS=null;const salvar=()=>{clearTimeout(tS);tS=setTimeout(salvarJa,200)};
function salvarJa(){clearTimeout(tS);const mud=sig(S)!==SIG[S.id];if(mud){S.alt=altN(S.alt);SIG[S.id]=sig(S);S.devs=S.devs||[];if(!S.devs.some(d=>d.id===DEV.id))S.devs.push({id:DEV.id,email:DEV.email||'',modelo:DEV.modelo,desde:S.alt});if(!S.criadoPor)S.criadoPor=DEV.id}
 const i=lista.findIndex(p=>p.id===S.id);if(i<0)lista.unshift(S);else lista[i]=S;
 {const disco=ls.get(KL,[]);(Array.isArray(disco)?disco:[]).forEach(q=>{if(!q||!q.id)return;const k=lista.findIndex(x=>x.id===q.id);if(k<0){const n=norm(q);lista.push(n);SIG[n.id]=sig(n)}else if(q.id!==S.id&&(q.alt||'')>(lista[k].alt||'')){lista[k]=norm(q);SIG[q.id]=sig(lista[k])}})} /* nunca perde despesca gravada por outra janela */
 const ok1=ls.set(KL,lista),ok2=ls.set(KC,cfg);document.body.classList.toggle('semSalvar',!(ok1&&ok2));if(mud)syMarca(S.id);cab()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)salvarJa()});
addEventListener('storage',e=>{if(e.key!==KL&&e.key!==KC)return;const ae=document.activeElement;if(ae&&ae.blur)ae.blur();lista=ls.get(KL,[]);lista.forEach(norm);lista.forEach(p=>SIG[p.id]=sig(p));Object.assign(cfg,ls.get(KC,{}));S=lista.find(p=>p.id===S.id)||lista[0]||S;if(!lista.includes(S))lista.unshift(S);render()});addEventListener('pagehide',salvarJa);

/* ===== fotos: ficam no aparelho (IndexedDB) e vão para o banco quando houver internet. Nunca são apagadas do banco. ===== */
const FOTO=new Map();let _db=null;const fotoOk=d=>typeof d==='string'&&d.length<3e6&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d);
function fdb(){return _db||(_db=new Promise((res,rej)=>{try{const r=indexedDB.open('mp_desp_fotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}))}
async function fTx(modo,fn){const db=await fdb();return new Promise((res,rej)=>{const tx=db.transaction('f',modo);const rq=fn(tx.objectStore('f'));tx.oncomplete=()=>res(rq&&rq.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})}
const fotoPut=o=>fTx('readwrite',s=>s.put(o));
const fotoGetRec=id=>fTx('readonly',s=>s.get(id));
const fotoAll=()=>fTx('readonly',s=>s.getAll());
async function fotoGet(id){if(FOTO.has(id))return FOTO.get(id);let r=null;try{r=await fotoGetRec(id)}catch(e){}
 if(!r&&SY.cod&&DEV.email&&navigator.onLine){try{const x=await rpc('desp_foto_obter',{p_codigo:SY.cod,p_email:DEV.email,p_id:id});if(x&&fotoOk(x.dados)){r={id,d:x.dados,desp:x.desp||'',up:1,t:iso()};try{await fotoPut(r)}catch(e){}}}catch(e){}}
 if(r&&fotoOk(r.d)){FOTO.set(id,r.d);return r.d}return null}
function reduzFoto(file,max=1280,q=.62){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{try{const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))}catch(e){rej(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('foto'))};im.src=u})}
function hidrataFotos(raiz){(raiz||document).querySelectorAll('img[data-foto]').forEach(async im=>{if(im.dataset.ok)return;const d=await fotoGet(im.dataset.foto);if(d){im.src=d;im.dataset.ok='1'}else im.alt='sem foto neste aparelho'})}

/* ===== banco online (Supabase) — mesmo projeto do app de Povoamento, tabelas próprias da Despesca ===== */
const SB={u:'https://qdyapwteqgbpvmawmxry.supabase.co/rest/v1/rpc/',k:'sb_publishable_mquPmxRNnfd2bZJAjtv9wQ_ZLWrC-bB'};
const KSY='mp_desp_sync_v1';let SY=Object.assign({cod:'',pend:[],ult:'',desde:null,erro:'',ok:false},ls.get(KSY,{}));if(!Array.isArray(SY.pend))SY.pend=[];
function syMarca(id){if(id&&SY.cod&&!SY.pend.includes(id)){SY.pend.push(id);ls.set(KSY,SY)}if(SY.cod)syAgenda(5000)}
const AC_APP='desp';
//@@ACESSO@@
let syBusy=false,tSy=null;function syAgenda(ms=4000){clearTimeout(tSy);tSy=setTimeout(()=>sincronizar(false),ms)}
const vazio=p=>!p.cliente&&!p.fazenda&&!(p.viv||[]).length&&!(p.cx||[]).length&&!(p.bio||[]).some(b=>b.g||b.n||(b.fotos||[]).length);
/* Mescla duas versões da mesma despesca (este aparelho × banco): campos simples = vence a mais nova; caixas, biometrias, equipe e viveiros = união por id.
   Um item só some se foi apagado de propósito (está nos 'itens apagados' de alguma das versões, depois da última vez que foi restaurado). */
function mescla(a,b){const novoR=(b.alt||'')>(a.alt||''),n=JSON.parse(JSON.stringify(novoR?b:a)),v=novoR?a:b;
 let lixo=JSON.parse(JSON.stringify(a.lixo||[]));(b.lixo||[]).forEach(x=>{const y=lixo.find(z=>z.quando===x.quando&&z.tipo===x.tipo);if(!y)lixo.push(JSON.parse(JSON.stringify(x)));else if(x.volta&&!y.volta)y.volta=x.volta});lixo.sort((x,y)=>(x.quando||'').localeCompare(y.quando||'')||x.tipo.localeCompare(y.tipo));
 const morto=(tipo,chave,x)=>lixo.some(e=>e.tipo===tipo&&e.item&&e.item[chave]===x[chave]&&(e.quando||'')>(x.rest||x.t||''));
 ['cx','bio','eq'].forEach(k=>{const L=a[k]||[],R=b[k]||[],out=[];L.forEach(x=>{if(morto(k,'id',x))return;const y=R.find(z=>z.id===x.id);out.push(y&&novoR?y:x)});R.forEach(y=>{if(!morto(k,'id',y)&&!L.some(x=>x.id===y.id))out.push(y)});out.sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);n[k]=JSON.parse(JSON.stringify(out))});
 const fm=id=>lixo.some(e=>e.tipo==='foto'&&e.item&&e.item.id===id&&!e.volta);
 n.bio.forEach(x=>{[a,b].forEach(d=>{const o=(d.bio||[]).find(z=>z.id===x.id);if(o)(o.fotos||[]).forEach(id=>{if(!x.fotos.includes(id)&&x.fotos.length<3)x.fotos.push(id)})});x.fotos=x.fotos.filter(id=>!fm(id))});
 const N=novoR?b:a,vv=[];(N.viv||[]).forEach(x=>{if(morto('viv','viv',x))return;const o=(v.viv||[]).find(z=>z.viv===x.viv),c=JSON.parse(JSON.stringify(x));if(o)['ini','fim','prevKg','area'].forEach(f=>{if((c[f]==null||c[f]==='')&&o[f]!=null&&o[f]!=='')c[f]=o[f]});vv.push(c)});
 (v.viv||[]).forEach(x=>{if(!morto('viv','viv',x)&&!vv.some(z=>z.viv===x.viv))vv.push(JSON.parse(JSON.stringify(x)))});
 /* viveiro com caixa lançada nunca fica de fora */ n.cx.forEach(c=>{if(!vv.some(z=>z.viv===c.viv)){const o=[...(a.viv||[]),...(b.viv||[])].find(z=>z.viv===c.viv);vv.push(o?JSON.parse(JSON.stringify(o)):{viv:c.viv,prevKg:'',ini:'',fim:'',obs:'',area:''})}});n.viv=vv;
 n.lixo=(lixo.filter(e=>e.tipo==='foto'||!(e.tipo==='viv'?n.viv.some(z=>z.viv===e.item.viv):(n[e.tipo]||[]).some(z=>z.id===e.item.id))));
 const dv=(a.devs||[]).slice();(b.devs||[]).forEach(d=>{if(!dv.some(z=>z.id===d.id))dv.push(d)});n.devs=dv;n.ui=a.ui;n.criadoPor=a.criadoPor||b.criadoPor;return norm(n)}
function recebe(q){q=norm(q);const k=lista.findIndex(x=>x.id===q.id);if(k<0){lista.push(q);SIG[q.id]=sig(q);return 1}
 const loc=lista[k],sq=sig(q);if(sig(loc)===sq){if((q.alt||'')>(loc.alt||''))loc.alt=q.alt;return 0}
 const m=mescla(loc,q),sm=sig(m),sobe=sm!==sq;if(sobe&&!SY.pend.includes(q.id))SY.pend.push(q.id);
 if(sm===sig(loc)){if(sobe&&(q.alt||'')>=(loc.alt||''))loc.alt=altN(q.alt);return 0}
 if(loc.preco&&!m.preco)m.preco=loc.preco;
 m.alt=sobe?altN((q.alt||'')>(loc.alt||'')?q.alt:loc.alt):q.alt;lista[k]=m;SIG[m.id]=sm;if(S&&S.id===m.id)S=m;return 1}
async function sincronizar(manual){if(syBusy||!AC||!SY.cod)return;if(!DEV.email){if(manual)toast('Salve seu e-mail em Configurações primeiro');return}
 if(!navigator.onLine){if(manual)toast('Sem internet: fica guardado no celular e envia sozinho depois');return}
 syBusy=true;cab();try{clearTimeout(tS);if(tS)salvarJa();
  /* 1) puxa o que mudou no banco e mescla com o que está no aparelho */
  const r=await rpc('desp_listar',{p_codigo:SY.cod,p_email:DEV.email,p_desde:SY.desde,p_dev:DEV.id,p_info:{modelo:DEV.modelo,plat:PLAT,instalado:STANDALONE,ver:'despesca '+APP_VER,despescas:lista.filter(p=>!p.excluido).length}});let mud=0;const sAntes=S&&sig(S);
  const tinha=new Set(lista.map(p=>p.id));(r.itens||[]).forEach(q=>{if(q&&q.id&&q.tipo==='despesca')mud+=recebe(q)});const nvs=lista.filter(p=>!tinha.has(p.id)&&!p.excluido&&(p.status||'rascunho')==='rascunho');
  if(mud){ls.set(KL,lista);const ae=document.activeElement,dig=ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName);if(S&&sig(S)!==sAntes){if(dig){ae.blur();toast('Atualizado com lançamentos de outro aparelho',3000)}render()}else if(!dig)render();if($('#dlg').open&&$('#dNovo'))abrirLista(true);else if(nvs.length&&SY.desde)toast('Despesca em andamento em outro celular: '+dBR(nvs[0].data)+(nvs[0].cliente?' · '+nvs[0].cliente:'')+(nvs.length>1?' (+'+(nvs.length-1)+')':'')+'. Abra pela lista, no botão do topo.',6000)}
  /* 2) envia o que está pendente neste aparelho */
  SY.pend=SY.pend.filter(id=>{const p=lista.find(q=>q.id===id);return p&&!vazio(p)});const ids=SY.pend.slice();const itens=ids.map(id=>lista.find(p=>p.id===id));const snap={};itens.forEach(p=>snap[p.id]=p.alt||'');let rej=false;
  for(let i=0;i<itens.length;i+=10){const lote=itens.slice(i,i+10),x=await rpc('desp_salvar',{p_codigo:SY.cod,p_email:DEV.email,p_dev:DEV.id,p_itens:JSON.parse(JSON.stringify(lote))});if(x&&ok(+x.gravados)&&+x.gravados<lote.length)rej=true}
  SY.pend=SY.pend.filter(id=>lista.some(p=>p.id===id)&&(!(id in snap)||((lista.find(p=>p.id===id)||{}).alt||'')!==snap[id]));
  await valSync();
  SY.desde=rej?null:r.agora;SY.ult=iso();SY.erro='';SY.ok=true;ls.set(KSY,SY);if(rej)syAgenda(1500);
  /* 3) fotos pendentes: uma falha não trava as outras */
  let fp=[],falhas=0,env=0;try{fp=(await fotoAll()).filter(x=>x&&x.d&&!x.up)}catch(e){}
  for(const x of fp.slice(0,8)){try{await rpc('desp_foto_salvar',{p_codigo:SY.cod,p_email:DEV.email,p_id:x.id,p_desp:x.desp||'',p_dados:x.d},60000);x.up=1;await fotoPut(x);env++}catch(e){falhas++}}
  SY.fotosPend=Math.max(0,fp.length-env);ls.set(KSY,SY);if(SY.fotosPend&&!falhas)syAgenda(3000);
  if(manual)toast('Sincronizado com o banco ✓'+(mud?' · '+mud+' atualizada(s)':'')+(falhas?' · '+falhas+' foto(s) ficaram para depois':''),3000);
 }catch(e){SY.erro=e.name==='AbortError'?'internet lenta (tenta de novo sozinho)':String(e.message||e);SY.ok=false;ls.set(KSY,SY);if(manual)toast('Não sincronizou: '+SY.erro,3500)}
 finally{syBusy=false;cab();if(tab==='ajustes'&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))render()}}
/* ===== valores (preço / faturamento): guardados à parte da despesca. O banco só entrega para e-mail autorizado + senha de valores ===== */
const KF='mp_desp_val_v1';let FIN=Object.assign({ok:false,adm:false,chave:'',v:{},pend:[]},ls.get(KF,{}));if(!FIN.v||typeof FIN.v!=='object')FIN.v={};if(!Array.isArray(FIN.pend))FIN.pend=[];
const finZera=()=>{FIN={ok:false,adm:false,chave:'',v:{},pend:[]};ls.set(KF,FIN)};
const precoDe=p=>!FIN.ok?'':FIN.v[p.id]?FIN.v[p.id].preco||'':p.preco||'';
function setPreco(x){if(!FIN.ok)return;const a=FIN.v[S.id];FIN.v[S.id]={preco:String(x).trim(),alt:altN(a&&a.alt)};if(!FIN.pend.includes(S.id))FIN.pend.push(S.id);ls.set(KF,FIN);syAgenda(3000)}
/* o preço pode ser fixo por kg ou seguir uma TABELA por gramatura (cada viveiro sai com o preço da faixa da própria biometria). Fica tudo no mesmo texto, guardado à parte:
   "22,53" = fixo · "T|i|10:21,00|11:22,00" = tabela (gramatura quebrada: i = proporcional entre as faixas, b = faixa de baixo, a = arredonda para a mais próxima).
   Depois de ";" fica guardado o outro modo, para não se perder ao trocar. ("g+11", de uma versão anterior, é lido como tabela equivalente.) */
const TAB0='B|1,00|:',r2=x=>Math.round(x*100)/100;
/* TABELA DO 10 g — do jeito que se fala na venda: o preço combinado é o do camarão de 10 g ("tabela 21"); cada grama a mais ou a menos soma ou desconta o passo
   (R$ 1,00 por grama, se não disser outro), e a fração da gramatura entra na conta: 11,53 g na tabela 21 = 21 + 1,53 = R$ 22,53.
   Pode haver mais de uma tabela, cada uma valendo a partir de certa gramatura. Guardado como  B|passo|de:tabela|de:tabela…
   Formatos antigos (lista de preço por gramatura "T|…" e "g+11") são lidos como a tabela equivalente: tabela = preço − (gramatura − 10). */
const tabLe=x=>{const lin=r=>{const k=r.indexOf(':');return{g:k<0?r:r.slice(0,k),p:k<0?'':r.slice(k+1)}};
 if(/^B\|/.test(x)){const q=x.split('|'),R=q.slice(2).map(lin);return{passo:q[1]||'1,00',rows:R.length?R:[{g:'',p:''}]}}
 let R=[];if(/^g\+/i.test(x)){const ad=num(x.slice(2));if(ok(ad))R=[{g:0,t:10+ad}]}
 else{x.split('|').slice(2).map(lin).forEach(o=>{const g=num(o.g),p=num(o.p);if(ok(g)&&p>0)R.push({g,t:r2(p-(g-10))})});R.sort((a,b)=>a.g-b.g);R=R.filter((o,i)=>!i||Math.abs(o.t-R[i-1].t)>.004)}
 return{passo:'1,00',rows:R.length?R.map((o,i)=>({g:i?f(o.g,o.g%1?2:0):'',p:f(o.t,2)})):[{g:'',p:''}]}};
const tabTx=t=>{const lp=v=>String(v??'').replace(/[|:;]/g,'').trim();return'B|'+(lp(t.passo)||'1,00')+'|'+t.rows.map(r=>lp(r.g)+':'+lp(r.p)).join('|')};
const precoInfo=p=>{const[a,b='']=String(precoDe(p)||'').split(';').map(x=>x.trim()),eT=x=>/^[TB]\|/.test(x)||/^g\+/i.test(x);
 return eT(a)?{tab:true,...tabLe(a),outro:eT(b)?'':b}:{tab:false,txt:a,fixo:num(a),outro:eT(b)?b:''}};
/* tabelas válidas, da menor gramatura de início para a maior (início em branco = vale para qualquer gramatura) */
const tabOrd=R=>R.map(x=>({g:ok(num(x.g))?num(x.g):0,p:num(x.p)})).filter(x=>x.p>0).sort((x,y)=>x.g-y.g);
const tabPasso=t=>{const k=num(t.passo);return ok(k)&&k>=0?k:1};
/* preço por kg para uma gramatura (arredondada a 2 casas, como aparece na tela): tabela que vale para ela + (gramatura − 10) × passo */
function precoTab(t,g){const R=tabOrd(t.rows);if(!R.length||!ok(g))return{p:NaN};g=r2(g);let a=R[0];for(const x of R)if(x.g<=g)a=x;const k=tabPasso(t),p=r2(a.p+(g-10)*k);return{p:p>0?p:NaN,de:[a],base:a.p,passo:k,dg:r2(g-10)}}
const pTabDe=g=>{const i=precoInfo(S);return i.tab?precoTab(i,g).p:i.fixo};
function setPrecoNum(x){const i=precoInfo(S);if(i.tab)return;setPreco(String(x).trim().replace(/;/g,'')+(i.outro?';'+i.outro:''))}
function setTab(t){const i=precoInfo(S);setPreco(tabTx(t)+(i.tab?(i.outro?';'+i.outro:''):(i.txt?';'+i.txt:'')))}
function setPrecoModo(tab){const i=precoInfo(S);if(i.tab===!!tab)return;if(tab)setPreco((i.outro?tabTx(tabLe(i.outro)):TAB0)+(i.txt?';'+i.txt:''));else setPreco(i.outro+';'+tabTx(i))}
/* tabela da despesca mais recente que tenha uma, para copiar */
const tabAnt=()=>{if(!FIN.ok)return null;const L=lista.filter(q=>q!==S&&!q.excluido).sort((a,b)=>String(b.data||'').localeCompare(String(a.data||''))||String(b.alt||'').localeCompare(String(a.alt||'')));for(const q of L){const i=precoInfo(q);if(i.tab&&tabOrd(i.rows).length)return i}return null};
const finMsg=s=>({sem_acesso:'Este e-mail não está liberado para ver valores',errada:'Senha de valores incorreta',bloqueado:'Muitas tentativas — aguarde 15 minutos',curta:'Crie uma senha com pelo menos 6 caracteres',sem_senha:'Entre de novo e crie sua senha de valores'}[s]||'Não liberado');
/* para o administrador os valores abrem sozinhos no aparelho dele (sem senha), a não ser que ele tenha mandado esconder neste aparelho */
let finAutoBusy=false;async function finAuto(forca){if(finAutoBusy||!AC||!AC.adm||FIN.ok||(FIN.oculto&&!forca)||!SY.cod||!navigator.onLine)return false;finAutoBusy=true;
 try{const r=await rpc('desp_fin_entrar',{p_chave:''});if(!r||r.st!=='ok'||FIN.ok)return false;FIN={ok:true,adm:!!r.adm,chave:'',v:{},pend:[]};ls.set(KF,FIN);await valSync();const ae=document.activeElement;if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))upd();else render();return true}
 catch(e){return false}finally{finAutoBusy=false}}
let valBusy=false;
async function valSync(){if(!FIN.ok||!SY.cod||!DEV.email||!navigator.onLine||valBusy)return;valBusy=true;
 try{const env=FIN.pend.filter(id=>FIN.v[id]).slice(0,200).map(id=>({id,preco:FIN.v[id].preco,alt:FIN.v[id].alt}));
  const r=await rpc('desp_valores_sync',{p_codigo:SY.cod,p_email:DEV.email,p_chave:FIN.chave,p_itens:env});if(!FIN.ok)return;
  if(r.st==='bloqueado')return;if(r.st!=='ok'){finZera();toast(finMsg(r.st),4000);render();return}
  let mud=0;FIN.adm=!!r.adm;(r.itens||[]).forEach(x=>{const a=FIN.v[x.id];if(!a||(x.alt||'')>(a.alt||'')){if(!a||a.preco!==(x.preco||''))mud++;FIN.v[x.id]={preco:x.preco||'',alt:x.alt||''}}});
  lista.forEach(p=>{if(p.preco&&!FIN.v[p.id]){FIN.v[p.id]={preco:String(p.preco),alt:p.alt||iso()};FIN.pend.push(p.id);mud++}});
  FIN.pend=FIN.pend.filter(id=>{const e=env.find(x=>x.id===id);return !e||e.alt!==(FIN.v[id]||{}).alt});ls.set(KF,FIN);
  if(mud){const ae=document.activeElement;if(!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))render();else upd()}
 }catch(e){}finally{valBusy=false}}

/* ===== painel do Meu Pescado: biomassa e biometria atuais de cada viveiro (só leitura) ===== */
const nT=x=>String(x||'').replace(/\s+/g,'').toUpperCase();
const vivCad=n=>cfg.viv.find(v=>v.n===n)||cfg.viv.find(v=>nT(v.n)===nT(n));
const gTx=g=>f(g,g<0.1?3:2)+' g';
function painelTx(m,cur){if(!m)return'';const p=[];if(m.kg>0)p.push(f(m.kg,m.kg<10?1:0)+' kg');if(m.g>0)p.push(gTx(m.g)+(m.d&&!cur?' (biometria de '+dBR(m.d).slice(0,5)+')':''));if(m.pop>0&&!cur)p.push(f(m.pop)+' un');return p.join(' · ')}
/* troca atômica da lista + previsão. O número acompanha o painel até a despesca do viveiro começar; daí em diante fica congelado como a previsão daquele dia */
function aplicaPainel(d){if(!d||!Array.isArray(d.viv)||!d.viv.length||!d.t||(cfg.painel&&cfg.painel.t>=d.t))return false;
 const nv=d.viv.filter(t=>t&&t.n).map(t=>{const old=cfg.viv.find(v=>nT(v.n)===nT(t.n));return{n:old?old.n:String(t.n),fz:old&&old.fz?old.fz:String(t.fz||''),a:t.a||(old?old.a:''),prep:!!t.prep,kg:+t.kg||0,g:+t.g||0,pop:+t.pop||0,d:String(t.d||''),lote:String(t.lote||'')}});
 const cadNovo=cfg.cad&&cfg.cad.em&&cfg.cad.em>d.t&&Array.isArray(cfg.cad.n)?cfg.cad.n:[]; /* cadastro do banco mais novo que o painel: os viveiros dele ficam */
 const extra=cfg.viv.filter(v=>!nv.some(x=>nT(x.n)===nT(v.n))&&(cadNovo.includes(nT(v.n))||lista.some(q=>q.viv.some(p=>p.viv===v.n)))).map(v=>({n:v.n,fz:v.fz,a:v.a,prep:cadNovo.includes(nT(v.n))?!!v.prep:true}));
 cfg.viv=nv.concat(extra).sort((x,y)=>x.n.localeCompare(y.n,'pt',{numeric:true}));cfg.vivUpd=d.t;cfg.painel={t:d.t};
 fzCompleta();lista.forEach(p=>{if(puxaPrev(p)&&p!==S){p.alt=altN(p.alt);SIG[p.id]=sig(p);syMarca(p.id)}});salvarJa();return true}
function fzCompleta(){cfg.viv.forEach(v=>{if(v.fz)return;const pre=nT(v.n).replace(/[\d-].*$/,'');const s=new Set(cfg.viv.filter(x=>x.fz&&nT(x.n).replace(/[\d-].*$/,'')===pre).map(x=>x.fz));if(pre&&s.size===1)v.fz=[...s][0]})}
function puxaPrev(p){if(p.excluido||p.status!=='rascunho'||!cfg.painel)return false;let m=false;p.viv.forEach(v=>{if(v.ini||v.fim||p.cx.some(c=>c.viv===v.viv))return;if(v.mp&&(p.data<hoje()||v.mp.t>=cfg.painel.t))return;
  const c=vivCad(v.viv);if(!c||!(c.kg>0))return;if(v.mp&&v.mp.kg===c.kg&&v.mp.g===c.g&&v.mp.pop===c.pop&&v.mp.d===c.d)return;v.mp={kg:c.kg,g:c.g,pop:c.pop,d:c.d,lote:c.lote,t:cfg.painel.t};m=true});return m}
let pnBusy=false,pnUlt=0;
async function painelSync(){if(!AC||pnBusy||!navigator.onLine||Date.now()-pnUlt<6e4)return;pnBusy=true;pnUlt=Date.now();
 try{if(cfg.mp&&cfg.mp.token&&cfg.mp.exp>Date.now())await atualizarViv(null);
  if(SY.cod&&DEV.email){const env=cfg.painel&&cfg.painel.meu?{t:cfg.painel.t,viv:cfg.viv.filter(v=>v.kg!=null).map(v=>({n:v.n,fz:v.fz,a:v.a,prep:v.prep,kg:v.kg,g:v.g,pop:v.pop,d:v.d,lote:v.lote}))}:null;
   const r=await rpc('desp_painel_sync',{p_codigo:SY.cod,p_email:DEV.email,p_dados:env});if(env&&cfg.painel)cfg.painel.meu=false;if(aplicaPainel(r))rendSuave();else salvarJa()}
 }catch(e){}finally{pnBusy=false}}
function rendSuave(){const ae=document.activeElement;if($('#app').contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))upd();else render()}
const syStatus=()=>!SY.cod?'':syBusy?'☁ …':SY.pend.length?'☁ '+SY.pend.length:SY.ok?'☁ ✓':'☁ !';

/* ============ util ============ */
//@@UTIL@@
const hBR=s=>s?(String(s).split('T')[1]||String(s)).slice(0,5):'';
const dtBR=s=>s?dBR(String(s).split('T')[0])+' '+hBR(s):'—';
const fzSel=()=>String(S.fazenda||'').split(' + ').map(x=>x.trim()).filter(Boolean);
const fzList=()=>{const l=(cfg.fazendas&&cfg.fazendas.length?cfg.fazendas.slice():[...new Set(cfg.viv.map(v=>v.fz).filter(Boolean))]);fzSel().forEach(f=>{if(!l.includes(f))l.push(f)});return l};
const vivNaFz=v=>{const s=fzSel();return !s.length||!v.fz||s.includes(v.fz)};function togFz(v){const l=fzSel();const i=l.indexOf(v);if(i>=0)l.splice(i,1);else l.push(v);const ord=fzList();l.sort((x,y)=>ord.indexOf(x)-ord.indexOf(y));S.fazenda=l.join(' + ')}const fzBtn=()=>{const s=fzSel();return `<button type="button" class="dd ${s.length?'':'vz'}" data-a="fzDD" aria-haspopup="dialog"><span>${s.length?esc((s.length>1?s.length+' fazendas: ':'')+s.join(' + ')):'Escolher fazenda'}</span></button>`};function fzPick(){const L=fzList(),d=$('#dlg');const nrm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();$('#dlgB').innerHTML=`<h2 style="margin:0">Fazenda</h2><p class="mut" style="margin:2px 0 0">Toque para marcar. Pode marcar mais de uma.</p>${L.length>7?'<input id="fzQ" type="search" placeholder="Buscar fazenda" autocomplete="off" style="margin-top:10px">':''}<div class="ddl" id="fzL"></div><p class="mut" id="fzN" style="margin:0 0 10px"></p><button class="btn w" id="fzOk">Concluir</button>`;const des=()=>{const s=fzSel(),q=nrm(($('#fzQ')||{}).value||'');const m=L.filter(f=>!q||nrm(f).includes(q));$('#fzL').innerHTML=m.length?m.map(f=>`<button type="button" class="ddi ${s.includes(f)?'on':''}" role="checkbox" aria-checked="${s.includes(f)}" data-v="${esc(f)}"><i></i><span>${esc(f)}</span></button>`).join(''):'<p class="mut" style="margin:0">Nenhuma fazenda com esse nome.</p>';$('#fzN').textContent=s.length?s.length+' marcada'+(s.length>1?'s':'')+' de '+L.length:'Nenhuma marcada · '+L.length+' fazenda'+(L.length>1?'s':'')};des();if($('#fzQ'))$('#fzQ').oninput=des;$('#fzL').onclick=e=>{const b=e.target.closest('.ddi');if(!b)return;const y=$('#fzL').scrollTop;togFz(b.dataset.v);salvar();des();$('#fzL').scrollTop=y};$('#fzOk').onclick=()=>d.close();d.addEventListener('close',()=>render(),{once:true});if(!d.open)d.showModal()}
function area(n){const v=cfg.viv.find(x=>x.n===n);if(v&&ok(num(v.a)))return num(v.a);const q=(S&&S.viv||[]).find(x=>x.viv===n);return q?num(q.area):NaN}
const CORES=['#00759C','#FF6D00','#11845b','#7a4fd0','#c0322b','#b26f00','#0A2340','#d14a9a','#3f7d20','#5b6b7a'];
const corViv=n=>{const i=S.viv.findIndex(v=>v.viv===n);return CORES[(i<0?9:i)%CORES.length]};
/* biometria de um lançamento: a marcada nele, desde que seja do MESMO viveiro (marca de biometria de outro viveiro não vale); sem marca válida, se o viveiro só tem uma biometria registrada, é ela */
const bioDe=c=>{const m=c.bio&&S.bio.find(b=>b.id===c.bio);if(m&&(!m.viv||m.viv===c.viv))return m.id;const L=S.bio.filter(b=>b.viv===c.viv);return L.length===1?L[0].id:''};
const bioNome=id=>{const i=S.bio.findIndex(b=>b.id===id);return i<0?'':'B'+(i+1)};
/* biometria anda dentro do viveiro: primeiro o viveiro, depois (só se ele tiver mais de uma) a biometria */
const biosViv=v=>S.bio.filter(b=>b.viv===v);
const vivDiv=v=>S.modoBio==='porbio'&&biosViv(v).length>1;
const bioTx=b=>{const g=num(b.g),n=num(b.n);return bioNome(b.id)+(b.hora?' · '+b.hora:'')+(g>0&&n>0?' · '+f(g/n,2)+' g':'')};
/* biometria que vale para o que está subindo agora no viveiro escolhido: a marcada, senão a mais recente dele */
const bioSel=(v=S.ui.viv)=>{if(S.modoBio!=='porbio')return'';const L=biosViv(v);return!L.length?'':L.some(b=>b.id===S.ui.bio)?S.ui.bio:L[L.length-1].id};

/* ============ maré: baixa a série do modelo (Open-Meteo), ajusta as componentes harmônicas no próprio aparelho e passa a prever offline ============ */
const MK={M2:28.9841042,S2:30,N2:28.4397295,L2:29.5284789,K1:15.0410686,O1:13.9430356,Q1:13.3986609,M4:57.9682084,MS4:58.9841042,MN4:57.4238337};
function mareFit(ts,hs){const nm=Object.keys(MK),n=1+2*nm.length,A=Array.from({length:n},()=>new Float64Array(n+1)),x=new Float64Array(n);
 for(let s=0;s<ts.length;s++){x[0]=1;nm.forEach((k,i)=>{const a=MK[k]*Math.PI/180*ts[s];x[1+2*i]=Math.cos(a);x[2+2*i]=Math.sin(a)});for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=x[i]*x[j];A[i][n]+=x[i]*hs[s]}}
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-9)return null;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<n;r++){if(r===c)continue;const m=A[r][c]/A[c][c];if(m)for(let j=c;j<=n;j++)A[r][j]-=m*A[c][j]}}
 const sol=A.map((r,i)=>r[n]/r[i]);const k=nm.map((nome,i)=>[nome,+sol[1+2*i].toFixed(4),+sol[2+2*i].toFixed(4)]);
 let e=0;for(let s=0;s<ts.length;s++){let h=sol[0];nm.forEach((nome,i)=>{const a=MK[nome]*Math.PI/180*ts[s];h+=sol[1+2*i]*Math.cos(a)+sol[2+2*i]*Math.sin(a)});e+=(h-hs[s])**2}
 const amp=q=>{const c=k.find(z=>z[0]===q);return c?Math.hypot(c[1],c[2]):0};
 return{z0:+sol[0].toFixed(4),k,rms:+Math.sqrt(e/ts.length).toFixed(3),nr:+(amp('M2')+amp('S2')+amp('N2')+amp('K1')+amp('O1')).toFixed(3)}}
function mareHarm(M,tms){const t=(tms-M.t0)/36e5;let h=M.z0;for(const c of M.k){const a=MK[c[0]]*Math.PI/180*t;h+=c[1]*Math.cos(a)+c[2]*Math.sin(a)}return h}
function mareRaw(R,tms){const x=(tms-R.t0)/36e5,i=Math.floor(x),h=R.h;if(i<1||i+2>=h.length)return NaN;const p0=h[i-1],p1=h[i],p2=h[i+1],p3=h[i+2];if([p0,p1,p2,p3].some(v=>v==null))return NaN;const u=x-i;
 return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u)}
/* altura na fazenda (m acima do nível de redução estimado); fonte: 'prev' (previsão do modelo) ou 'harm' (componentes ajustadas) */
function mareAlt(tms,soHarm){const M=cfg.mare;if(!M||!M.fit)return{h:NaN};const t=tms-(num(M.atraso)||0)*6e4;let h=NaN,fonte='harm';if(M.raw&&!soHarm){h=mareRaw(M.raw,t);if(ok(h))fonte='prev'}if(!ok(h))h=mareHarm(M.fit,t);return{h:h-M.fit.z0+M.fit.nr,fonte}}
function mareDia(data){const M=cfg.mare;if(!M||!M.fit||!data)return null;const t0=new Date(data+'T00:00:00').getTime();if(!ok(t0))return null;const P=[],dt=6*6e4;let fonte='prev';
 for(let t=t0-2*dt;t<=t0+864e5+2*dt;t+=dt){const a=mareAlt(t);if(a.fonte!=='prev')fonte='harm';P.push([t,a.h])}
 if(fonte==='harm'){P.length=0;for(let t=t0-2*dt;t<=t0+864e5+2*dt;t+=dt)P.push([t,mareAlt(t,true).h])}
 const ex=[];for(let i=1;i<P.length-1;i++){const a=P[i-1][1],b=P[i][1],c=P[i+1][1];if((b>a&&b>=c)||(b<a&&b<=c)){const d=a-2*b+c,o=d?0.5*(a-c)/d:0;const t=P[i][0]+o*dt;if(t>=t0&&t<t0+864e5)ex.push({t,h:b-0.25*(a-c)*o,tipo:b>a?'PM':'BM'})}}
 return{P:P.filter(p=>p[0]>=t0&&p[0]<=t0+864e5),ex,fonte,t0}}
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function mareH(){const M=cfg.mare,d=mareDia(S.data);
 if(!d)return`<p class="mut">Tábua de maré de <b>${esc(M.nome||'local cadastrado')}</b> ainda não baixada neste aparelho. Com internet, toque em atualizar — depois funciona offline para qualquer data.</p><button class="btn lt w" data-a="mareUpd">Baixar maré do local</button>
  <label style="margin-top:10px">Maré (anotação manual)<input data-k="mareTxt" value="${esc(S.mareTxt||'')}" placeholder="ex.: BM 05:10 0,3 m · PM 11:25 2,0 m" inputmode="text"></label>`;
 const hs=d.P.map(p=>p[1]),mn=Math.min(...hs),mx=Math.max(...hs),W=340,H=120,pl=6,pb=18,pt=16;const X=t=>pl+(t-d.t0)/864e5*(W-2*pl),Y=h=>pt+(1-(h-mn)/((mx-mn)||1))*(H-pt-pb);
 const path=d.P.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
 const marcas=[];if(S.hora)marcas.push([S.hora,'início']);S.viv.forEach(v=>{if(v.ini&&String(v.ini).startsWith(S.data))marcas.push([hBR(v.ini),v.viv.trim()])});
 const mk=marcas.map(m=>{const t=new Date(S.data+'T'+m[0]+':00').getTime();if(!ok(t))return'';const x=X(t).toFixed(1);return`<line x1="${x}" x2="${x}" y1="${pt-6}" y2="${H-pb}" stroke="#FF6D00" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="${x}" cy="${Y(mareAlt(t,d.fonte==='harm').h).toFixed(1)}" r="3.5" fill="#FF6D00"/>`}).join('');
 return`<div class="mare"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de maré do dia"><path d="${path} L${X(d.t0+864e5)} ${H-pb} L${X(d.t0)} ${H-pb} Z" fill="#E3F2F7"/><path d="${path}" fill="none" stroke="#00759C" stroke-width="2.2"/>
 ${[0,6,12,18,24].map(h=>`<text x="${X(d.t0+h*36e5)}" y="${H-4}" font-size="10" fill="#51617A" text-anchor="${h===0?'start':h===24?'end':'middle'}">${h}h</text>`).join('')}
 ${d.ex.map(e=>`<circle cx="${X(e.t).toFixed(1)}" cy="${Y(e.h).toFixed(1)}" r="3" fill="#0A2340"/>`).join('')}${mk}</svg></div>
 <div class="mx">${d.ex.map(e=>`<div class="${e.tipo==='BM'?'bm':''}"><b>${hm(e.t)}</b><span>${e.tipo==='PM'?'Preamar':'Baixa-mar'}<br>${f(e.h,2)} m</span></div>`).join('')}</div>
 <p class="mut" style="margin-top:8px">${esc(M.nome||'')} · ${d.fonte==='prev'?'previsão do modelo oceânico':'estimativa pelas componentes da maré (data fora da janela de previsão — a precisão cai quanto mais longe da última atualização; atualize perto do dia)'}${num(M.atraso)?` · atraso na fazenda ${f(num(M.atraso))} min`:''}${S.hora?` · no início previsto (${esc(S.hora)}): <b>${f(mareAlt(new Date(S.data+'T'+S.hora+':00').getTime(),d.fonte==='harm').h,2)} m</b>`:''}. Alturas acima do nível de redução estimado; confira com a tábua da Marinha em manobras críticas.${M.fit.lat!=null&&(M.fit.lat!==+M.lat||M.fit.lon!==+M.lon)?' <b>Esta maré ainda é do ponto anterior — atualize com internet.</b>':''}</p>`}
let mareBusy=false;
async function mareBaixar(manual){if(mareBusy)return;const M=cfg.mare;if(!ok(+M.lat)||!ok(+M.lon)){if(manual)toast('Informe latitude e longitude do local da maré');return}if(!navigator.onLine){if(manual)toast('Sem internet agora — a maré já baixada continua valendo');return}
 mareBusy=true;if(manual)toast('Baixando maré…',15000);const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),30000);
 try{const base=`https://marine-api.open-meteo.com/v1/marine?latitude=${(+M.lat).toFixed(4)}&longitude=${(+M.lon).toFixed(4)}&hourly=sea_level_height_msl&timezone=GMT`;let j=null,T,Hh,erro='sem resposta';
  /* o serviço aceita janelas diferentes conforme a versão; tenta da maior para a menor */
  for(const q of['&past_days=92&forecast_days=16&cell_selection=sea','&past_days=92&forecast_days=8&cell_selection=sea','&past_days=92&forecast_days=8','&past_days=61&forecast_days=7']){const r=await fetch(base+q,{signal:ctl.signal,cache:'no-store'});if(!r.ok){erro='serviço de maré respondeu '+r.status;continue}
   const x=await r.json();T=x.hourly&&x.hourly.time;Hh=x.hourly&&x.hourly.sea_level_height_msl;if(Array.isArray(T)&&Array.isArray(Hh)&&T.length>=48&&Hh.filter(v=>v!=null).length>=24*20){j=x;break}erro='sem dados de maré para este ponto — use um ponto mais para o mar'}
  if(!j)throw new Error(erro);
  const t0=Date.parse(T[0]+':00Z');const ts=[],hs=[];for(let i=0;i<T.length;i++)if(Hh[i]!=null&&ok(+Hh[i])){ts.push(i);hs.push(+Hh[i])}
  if(hs.length<24*20)throw new Error('série curta demais ('+hs.length+' h) — tente um ponto mais para o mar');
  const fit=mareFit(ts,hs);if(!fit)throw new Error('não deu para ajustar a maré deste ponto');fit.t0=t0;fit.n=hs.length;fit.lat=+M.lat;fit.lon=+M.lon;
  const agora=Date.now(),i0=Math.max(0,Math.floor((agora-t0)/36e5)-48);M.raw={t0:t0+i0*36e5,h:Hh.slice(i0).map(v=>v==null?null:+(+v).toFixed(3))};M.fit=fit;M.em=iso();M.pt={lat:j.latitude,lon:j.longitude};
  ls.set(KC,cfg);if(manual)toast(`Maré atualizada ✓ (${Math.round(hs.length/24)} dias de série, ajuste ±${f(fit.rms*100,0)} cm)`,3500);if(tab==='plano'||tab==='ajustes'){const ae=document.activeElement;if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))upd();else render()}}
 catch(e){if(manual)toast('Maré não atualizada: '+(e.name==='AbortError'?'internet lenta':e.message||e),4500)}finally{clearTimeout(to);mareBusy=false}}

/* ============ cálculos ============ */
function C(){const r={al:[]},cxKg=num(S.cxKg),sob=num(S.sobre);r.cxKg=cxKg;r.sobKg=ok(sob)&&sob>0&&ok(cxKg)?(S.sobreTipo==='g'?sob/1000:S.sobreTipo==='kg'?sob:cxKg*sob/100):0;r.bruCx=ok(cxKg)?cxKg+r.sobKg:NaN;
 r.modo=S.modoBio==='porbio'?'porbio':'media';
 r.cx=S.cx.map((c,i)=>({...c,i,nn:num(c.n)>0?num(c.n):0,be:bioDe(c)}));r.cheias=r.cx.reduce((s,c)=>s+c.nn,0);
 const vi=num(S.cxVieram),pr=num(S.cxPrev);r.alvo=vi>0?vi:pr>0?pr:NaN;r.alvoFonte=vi>0?'vieram':pr>0?'previstas':'';r.faltam=ok(r.alvo)?r.alvo-r.cheias:NaN;
 r.kgLiq=ok(cxKg)?r.cheias*cxKg:NaN;r.kgBru=ok(cxKg)?r.cheias*r.bruCx:NaN;
 r.bio=S.bio.map((b,i)=>{const g=num(b.g),n=num(b.n),gr=g>0&&n>0?g/n:NaN;const cxs=r.cx.filter(c=>c.be===b.id).reduce((s,c)=>s+c.nn,0);return{...b,i,nome:'B'+(i+1),gr,pk:ok(gr)?1000/gr:NaN,cxs,kg:ok(cxKg)?cxs*cxKg:NaN}});
 const val=r.bio.filter(b=>ok(b.gr));
 const media=L=>{if(!L.length)return NaN;if(r.modo==='porbio'){const comKg=L.filter(b=>b.kg>0);if(comKg.length){const k=comKg.reduce((s,b)=>s+b.kg,0);return comKg.reduce((s,b)=>s+b.gr*b.kg,0)/k}}return L.reduce((s,b)=>s+b.gr,0)/L.length};
 r.gram=media(val);r.gramSimples=val.length?val.reduce((s,b)=>s+b.gr,0)/val.length:NaN;r.pk=ok(r.gram)?1000/r.gram:NaN;r.nBio=val.length;
 r.gramNeg=num(S.gramNeg);r.difGram=ok(r.gram)&&r.gramNeg>0?(r.gram/r.gramNeg-1)*100:NaN;
 r.viv=S.viv.map((v,i)=>{const cxs=r.cx.filter(c=>c.viv===v.viv).reduce((s,c)=>s+c.nn,0);const kg=ok(cxKg)?cxs*cxKg:NaN,man=num(v.prevKg)>0,prev=man?num(v.prevKg):v.mp&&v.mp.kg>0?v.mp.kg:NaN;const a=v.ini?new Date(v.ini).getTime():NaN,b=v.fim?new Date(v.fim).getTime():NaN;const dur=ok(a)&&ok(b)&&b>a?(b-a)/36e5:NaN;
  const bs=val.filter(x=>x.viv===v.viv);const kgB=ok(cxKg)?cxs*r.bruCx:NaN;return{...v,i,cxs,kg,kgBru:kgB,prev,man,pct:prev>0&&ok(kgB)?kgB/prev*100:NaN,dur,kgh:ok(dur)&&ok(kg)?kg/dur:NaN,gram:media(bs),nBio:bs.length,area:area(v.viv),est:v.fim?'fim':v.ini?'run':'esp'}});
 const sp=r.viv.reduce((s,v)=>s+(v.prev>0?v.prev:0),0);r.prevTot=num(S.prevKg)>0?num(S.prevKg):sp>0?sp:NaN;r.prevFonte=num(S.prevKg)>0?'informada':r.viv.some(v=>v.prev>0&&!v.man)?(r.viv.some(v=>v.man)?'painel + digitada':'painel Meu Pescado'):'soma dos viveiros';
 {const L=r.viv.filter(v=>v.mp&&v.mp.g>0&&v.prev>0),k=L.reduce((s,v)=>s+v.prev,0);r.gramPn=k>0?L.reduce((s,v)=>s+v.prev,0)/L.reduce((s,v)=>s+v.prev/v.mp.g,0):NaN}
 r.cxNec=ok(r.prevTot)&&r.bruCx>0?Math.ceil(r.prevTot/r.bruCx-1e-9):NaN;r.pctPrev=ok(r.prevTot)&&r.prevTot>0&&ok(r.kgBru)?r.kgBru/r.prevTot*100:NaN;
 /* valor: cada caixa vale kg × preço. Com tabela, o preço vem da gramatura do lote (carga separada por biometria) ou, sem lote, da gramatura do viveiro */
 {const pi=precoInfo(S),pq=g=>pi.tab?precoTab(pi,g):{p:pi.fixo},pDe=g=>pq(g).p;r.pTab=pi.tab;r.pPasso=pi.tab?tabPasso(pi):NaN;r.pRows=pi.tab?tabOrd(pi.rows):[];
  const gCx=c=>{if(r.modo==='porbio'&&c.be){const b=r.bio.find(x=>x.id===c.be);if(b&&ok(b.gr))return b.gr}const v=r.viv.find(x=>x.viv===c.viv);return v&&ok(v.gram)?v.gram:r.gram};
  const lotes=L=>{const m=new Map();L.forEach(c=>{if(!(c.nn>0))return;const g=gCx(c),k=ok(g)?g.toFixed(2):'x',o=m.get(k)||{g,cxs:0};o.cxs+=c.nn;m.set(k,o)});return[...m.values()].map(o=>{const kg=ok(cxKg)?o.cxs*cxKg:NaN,q=pq(o.g);return{...o,kg,preco:q.p,de:q.de||null,base:q.base,passo:q.passo,dg:q.dg,valor:ok(q.p)&&ok(kg)?kg*q.p:NaN}})};
  const soma=L=>{const pg=L.filter(o=>ok(o.valor)),kp=pg.reduce((s,o)=>s+o.kg,0);return{valor:pg.length?pg.reduce((s,o)=>s+o.valor,0):NaN,kp,sem:L.filter(o=>!ok(o.valor)).reduce((s,o)=>s+o.cxs,0)}};
  r.viv.forEach(v=>{v.lotes=lotes(r.cx.filter(c=>c.viv===v.viv));const t=soma(v.lotes);v.valor=t.valor;v.semPreco=t.sem;v.preco=t.kp>0?t.valor/t.kp:pDe(v.gram)});
  const t=soma(lotes(r.cx)),g0=r.gramNeg>0?r.gramNeg:ok(r.gram)?r.gram:r.gramPn;r.valor=t.valor;r.semPreco=t.sem;r.preco=t.kp>0?t.valor/t.kp:pDe(g0);r.pNeg=r.gramNeg>0?pDe(r.gramNeg):NaN;r.valPrev=ok(pDe(g0))&&ok(r.prevTot)?r.prevTot*pDe(g0):NaN}
 r.pecas=ok(r.gram)&&ok(r.kgLiq)?r.kgLiq*1000/r.gram:NaN;
 r.eq=S.eq.map((e,i)=>{const q=num(e.qtd),v=num(e.valor);return{...e,i,tot:(ok(q)?q:1)*(ok(v)?v:0)}}).filter(e=>e.nome||e.tot>0||e.func);r.eqTot=r.eq.reduce((s,e)=>s+e.tot,0);r.eqN=r.eq.reduce((s,e)=>s+(ok(num(e.qtd))?num(e.qtd):1),0);r.eqKg=r.kgLiq>0&&r.eqTot>0?r.eqTot/r.kgLiq:NaN;
 const ini=r.viv.map(v=>v.ini?new Date(v.ini).getTime():NaN).filter(ok),fim=r.viv.map(v=>v.fim?new Date(v.fim).getTime():NaN).filter(ok);r.ini=ini.length?Math.min(...ini):NaN;r.fim=fim.length&&fim.length===r.viv.length?Math.max(...fim):NaN;r.durTot=ok(r.ini)&&ok(r.fim)?(r.fim-r.ini)/36e5:NaN;
 const fil=num(S.cam.fil),col=num(S.cam.col),alt=num(S.cam.alt);r.fil=fil>0?Math.min(Math.round(fil),40):0;r.col=col>0?Math.min(Math.round(col),8):0;r.alt=alt>0?Math.round(alt):0;r.cap=r.fil*r.col*r.alt;r.noMapa=r.cx.filter(c=>c.pos).reduce((s,c)=>s+c.nn,0);
 const A=(t,m,k)=>r.al.push([t,m,k]);
 if(ok(r.cxNec)&&vi>0&&vi<r.cxNec)A('w',`Vieram ${f(vi)} caixas, mas a previsão de ${f(r.prevTot)} kg precisa de ${f(r.cxNec)} (faltam ${f(r.cxNec-vi)})`,'cg');
 if(vi>0&&r.cheias>vi)A('b',`${f(r.cheias)} caixas cheias lançadas, mas só vieram ${f(vi)}`,'cg');
 if(r.cap>0&&ok(r.alvo)&&r.cap<r.alvo)A('w',`O mapa do caminhão comporta ${f(r.cap)} caixas e a carga é de ${f(r.alvo)}`,'mp');
 if(ok(r.difGram)&&r.difGram<-(num(cfg.tolGram)||0))A('b',`Gramatura ${f(r.gram,2)} g está ${f(-r.difGram,1)}% abaixo da negociada (${f(r.gramNeg,2)} g)`,'bio');
 if(r.modo==='porbio'){const sem=r.cx.filter(c=>!c.be).reduce((s,c)=>s+c.nn,0);if(sem>0)A('w',`${f(sem)} caixas lançadas sem biometria vinculada`,'bio');
  r.bio.forEach(b=>{if(b.kg>num(cfg.loteMax))A('w',`${b.nome}: ${f(b.kg)} kg num único lote — acima de ${f(num(cfg.loteMax))} kg, faça nova biometria`,'bio');if(b.cxs>0&&!ok(b.gr))A('w',`${b.nome} tem caixas vinculadas, mas falta peso ou contagem`,'bio')})}
 if(!r.nBio&&ok(r.gramPn)&&r.gramNeg>0&&r.gramPn<r.gramNeg*(1-(num(cfg.tolGram)||0)/100))A('w',`Pelo painel, a carga daria ${f(r.gramPn,2)} g — abaixo da negociada (${f(r.gramNeg,2)} g)`,'pl');
 if(r.cheias>0&&!r.nBio)A('w','Já há caixas cheias e nenhuma biometria registrada','bio');
 if(r.cheias>0&&!S.meta)A('w','Informe se a carga usa metabissulfito','pl');
 if(ok(r.pctPrev)&&r.viv.length&&r.viv.every(v=>v.fim)&&Math.abs(r.pctPrev-100)>10)A('w',`Saíram ${f(r.kgBru)} kg dos viveiros = ${f(r.pctPrev,0)}% da previsão (${f(r.prevTot)} kg)`,'cg');
 return r}
