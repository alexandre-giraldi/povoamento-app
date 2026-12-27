/* ============ render/eventos ============ */
function cab(){if(!AC)return;$('#ttl').innerHTML=esc('Despesca '+dBR(S.data))+`<span class="pill ${S.status==='finalizado'?'fin':''}">${S.status==='rascunho'?'em andamento':'finalizada'}</span>`;
 $('#sub').textContent=[S.cliente,S.viv.map(v=>v.viv.trim()).join(' → ')].filter(Boolean).join(' · ')||'salva no aparelho';if(syStatus())$('#sub').textContent+='  '+syStatus();$('#net').className=navigator.onLine?'':'off'}
function aplicaTrava(){if(!travado())return;document.querySelectorAll('#app [data-k],#app [data-p],#app [data-u],#app #gIn,#app #vivNovo,#app [data-foto-add]').forEach(e=>{e.disabled=true});document.querySelectorAll('#app [data-a]').forEach(b=>{if(MUT.has(b.dataset.a)||b.dataset.a==='addVivTxt')b.disabled=true})}
const travaH=()=>travado()?`<div class="card" style="border:2px solid var(--or);background:var(--orl)"><h2>Despesca finalizada — somente leitura</h2><p class="mut" style="margin:4px 0 10px">Para alterar qualquer dado, reabra para edição.</p><button class="btn or w" data-a="reabrir">Reabrir para edição</button></div>`:'';
function render(){if(!AC)return;$('#nav').innerHTML=TABS.map(t=>`<button data-t="${t[0]}" class="${t[0]===tab?'on':''}"><i hidden></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[t[0]]}</svg>${t[1]}</button>`).join('');
 if(S.ui.viv&&!S.viv.some(v=>v.viv===S.ui.viv))S.ui.viv='';if(!S.ui.viv&&S.viv.length)S.ui.viv=(S.viv.find(v=>!v.fim)||S.viv[0]).viv;if(S.ui.bio&&!S.bio.some(b=>b.id===S.ui.bio))S.ui.bio='';
 const chave=d=>{const s=d.querySelector('summary');return s&&s.firstChild?s.firstChild.textContent.trim():''},ab=render._t===tab?[...document.querySelectorAll('#app details[open]')].map(chave):[];render._t=tab;
 $('#app').innerHTML=(tab!=='ajustes'?travaH():'')+V[tab]();if(tab==='ajustes')acLista();if(ab.length)document.querySelectorAll('#app details').forEach(d=>{if(ab.includes(chave(d)))d.open=true});upd();cab();aplicaTrava();hidrataFotos();document.querySelectorAll('.hs').forEach(p=>{const v=p.querySelector('.vc.on');if(v)p.scrollLeft+=v.getBoundingClientRect().left-p.getBoundingClientRect().left-60})}
function ir(t){tab=t;MS.on=false;MS.s.clear();try{history.replaceState(null,'','#'+t)}catch(e){}render();scrollTo(0,0)}
addEventListener('online',()=>{cab();syAgenda(1500)});document.addEventListener('visibilitychange',()=>{if(!document.hidden)syAgenda(1500)});setInterval(()=>{if(!document.hidden)syAgenda(100)},20000);setTimeout(()=>syAgenda(100),2500);addEventListener('offline',cab);
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)ir(b.dataset.t)});
$('#bCfg').onclick=()=>ir(tab==='ajustes'?'plano':'ajustes');
const A=$('#app');
A.addEventListener('input',e=>{const el=e.target;if(el.type==='file')return;if(travado()&&(el.dataset.k||el.dataset.p||el.dataset.u||el.dataset.tb))return;
 if(el.dataset.p){setPrecoNum(el.value);return upd()}
 if(el.dataset.tb){const[i,k]=el.dataset.tb.split('.'),t=precoInfo(S);if(t.tab&&t.rows[+i]){t.rows[+i][k]=el.value;setTab(t)}return upd()}
 if(el.dataset.k){setp(el.dataset.k,el.value);salvar();upd()}
 else if(el.id==='mAlt'){MS.n=el.value.trim()}
 else if(el.dataset.u){S.ui[el.dataset.u]=el.value;salvar()}
 else if(el.dataset.c){const c=el.dataset.c;if(c==='fazTxt'){cfg.fazendas=el.value.split('\n').map(s=>s.trim()).filter(Boolean);cadMudou('@fz')}else if(c==='cliTxt')cfg.clientes=el.value.split('\n').map(s=>s.trim()).filter(Boolean);else if(c==='cxKg'||c==='sobre')cfg[c]=el.value.trim();else{const n=num(el.value);if(ok(n))cfg[c]=n}salvar()}
 else if(el.dataset.cc){cfg.cam[el.dataset.cc]=el.value.trim();salvar()}
 else if(el.dataset.m){const k=el.dataset.m;if(k==='nome')cfg.mare.nome=el.value;else{const n=num(el.value);if(ok(n))cfg.mare[k]=n}salvar()}
 else if(el.dataset.ce){const[i,k]=el.dataset.ce.split('.');cfg.equipe[i][k]=el.value;salvar()}
 else if(el.dataset.cv){const[i,k]=el.dataset.cv.split('.');if(k!=='n'){cfg.viv[i][k]=el.value;cadMudou(cfg.viv[i].n);salvar()}}});
A.addEventListener('change',async e=>{const el=e.target;
 if(el.dataset.k&&/^(cx|bio)\.\d+\.(viv|bio)$/.test(el.dataset.k)){salvarJa();upd()}
 if(el.dataset.u==='bio'){salvarJa();upd()}
 if(el.dataset.cv&&el.dataset.cv.endsWith('.n')){const i=+el.dataset.cv.split('.')[0],o=cfg.viv[i].n,n=el.value.trim();if(!n||cfg.viv.some((v,j)=>j!==i&&v.n.trim()===n)){el.value=o;return toast('Nome inválido ou repetido')}
  if(n!==o){cfg.viv[i].n=n;lista.forEach(q=>{if(q.status!=='rascunho'||q.excluido)return;let m=0;q.viv.forEach(p=>{if(p.viv===o){p.viv=n;m++}});q.cx.forEach(p=>{if(p.viv===o){p.viv=n;m++}});q.bio.forEach(p=>{if(p.viv===o){p.viv=n;m++}});if(q.ui&&q.ui.viv===o)q.ui.viv=n;if(m&&q!==S){q.alt=altN(q.alt);SIG[q.id]=sig(q);syMarca(q.id)}});cadMudou();salvarJa()}}
 if(el.dataset.fotoAdd!=null&&el.files&&el.files[0]){if(travado())return;const b0=S.bio[+el.dataset.fotoAdd];if(!b0)return;if((b0.fotos||[]).length>=3)return toast('Máximo de 3 fotos por biometria');const despId=S.id,bioId=b0.id,arq=el.files[0];
  try{toast('Guardando foto…',6000);const d=await reduzFoto(arq);if(!fotoOk(d))throw new Error('foto');const id=uid('f');await fotoPut({id,desp:despId,bio:bioId,d,t:iso(),up:0});FOTO.set(id,d);
   const dp=lista.find(p=>p.id===despId),bb=dp&&dp.bio.find(x=>x.id===bioId);if(!dp||!bb||dp.status!=='rascunho'||bb.fotos.length>=3){toast('A foto ficou guardada no aparelho, mas a biometria mudou — adicione de novo',4500)}
   else{bb.fotos.push(id);if(dp===S)salvarJa();else{dp.alt=altN(dp.alt);SIG[dp.id]=sig(dp);ls.set(KL,lista);syMarca(dp.id)}toast('Foto guardada ✓')}render()}
  catch(err){toast('Não deu para guardar a foto neste aparelho — tente de novo',4000)}el.value='';return}
 if(el.id==='fImp'&&el.files[0]){const rd=new FileReader();rd.onload=async()=>{let arr,fotos={};try{let d=JSON.parse(rd.result);
   if(d&&d.tipo==='cadastro-fazenda'&&Array.isArray(d.viv)){const usados=new Set();lista.forEach(q=>(q.viv||[]).forEach(p=>usados.add(p.viv)));const extra=cfg.viv.filter(v=>usados.has(v.n)&&!d.viv.some(x=>x.n===v.n));cfg.viv=d.viv.map(v=>({n:String(v.n),fz:String(v.fz||''),a:String(v.a||''),prep:!!v.prep})).concat(extra);if(Array.isArray(d.fazendas))cfg.fazendas=d.fazendas.map(String);cfg.vivUpd=d.vivUpd||d.exportado||'';cadMudou();salvarJa();el.value='';toast(`Cadastro importado: ${cfg.viv.length} viveiros`);return render()}
   if(d&&d.fotos&&typeof d.fotos==='object')fotos=d.fotos;if(d&&d.despesca)d=d.despesca;else if(d&&Array.isArray(d.despescas))d=d.despescas;
   arr=(Array.isArray(d)?d:[d]).filter(p=>p&&typeof p==='object'&&p.id&&p.tipo==='despesca').map(p=>norm(JSON.parse(JSON.stringify(p))));const t0=S;try{arr.forEach(p=>{S=p;C()})}finally{S=t0}if(!arr.length)throw 0}catch(err){el.value='';return toast('Arquivo inválido — nada foi importado')}
  for(const id in fotos){try{if(fotoOk(fotos[id])&&!(await fotoGetRec(id)))await fotoPut({id,d:fotos[id],desp:'',t:iso(),up:0})}catch(e){}}
  arr.forEach(p=>{const i=lista.findIndex(x=>x.id===p.id);if(i<0){lista.unshift(p);SIG[p.id]=sig(p)}else if(sig(lista[i])!==sig(p)){const m=mescla(lista[i],p);m.alt=altN((lista[i].alt||'')>(p.alt||'')?lista[i].alt:p.alt);if(S&&S.id===m.id)S=m;lista[i]=m;SIG[m.id]=sig(m)}if(SY.cod&&!SY.pend.includes(p.id))SY.pend.push(p.id)});ls.set(KSY,SY);ls.set(KL,lista);carregar(arr[0].id);salvarJa();if(SY.cod)syAgenda(1500);el.value='';ir('resumo');toast('Importado: '+arr.length+' (nada do que já estava aqui foi apagado)',3500)};rd.readAsText(el.files[0])}});
A.addEventListener('keydown',e=>{if(e.target.id==='gIn'&&e.key==='Enter'){e.preventDefault();lancar()}});
/* ===== caixas lançadas na aba Carga (sem posição) → mapa =====
   O lançamento original é aposentado (fica guardado em S.lixo, marcado "div") e vira pilhas com os mesmos dados: o total de caixas não muda
   e a junção entre celulares nunca duplica. Devolve quantas caixas colocou e quantas posições usou */
const semLugar=viv=>S.cx.filter(c=>!c.pos&&num(c.n)>0&&(viv==null||c.viv===viv)),nSemLugar=viv=>semLugar(viv).reduce((s,c)=>s+Math.round(num(c.n)),0);
let seqC=0;function colocaNoMapa(viv,pos,alt,prefBio){const F=semLugar(viv).sort((a,b)=>(prefBio?(b.bio===prefBio)-(a.bio===prefBio):0)||String(a.t||'').localeCompare(String(b.t||'')));let pi=0,cab=alt,tot=0;
 const novo=(c,k,p)=>({id:uid('c')+(seqC++).toString(36),viv:c.viv,bio:c.bio||'',sep:c.sep||'',n:String(k),pos:p,t:c.t||iso(),dev:c.dev||DEV.id,orig:c.orig||c.id});
 for(const c of F){if(pi>=pos.length)break;let tem=Math.round(num(c.n)),usou=0;const L=[];
  while(tem>0&&pi<pos.length){const k=Math.min(tem,cab);L.push(novo(c,k,pos[pi]));tem-=k;usou+=k;cab-=k;if(cab<=0){pi++;cab=alt}}
  if(!usou)continue;S.cx.splice(S.cx.indexOf(c),1);S.lixo.push({tipo:'cx',item:c,quando:quandoU(),div:1});if(tem>0)L.push(novo(c,tem,''));S.cx.push(...L);tot+=usou}
 return{tot,usadas:pi+(cab<alt?1:0)}}
let lancOk='';function lancar(){if(travado())return toast('Despesca finalizada — reabra para editar');const gi=$('#gIn');const n=num(gi.value);if(!(n>0))return toast('Digite o número de caixas cheias');if(!S.ui.viv)return toast('Escolha o viveiro');
 {const r0=C(),lim=Math.max(150,ok(r0.faltam)&&r0.faltam>0?r0.faltam*1.5:0);if(n>lim&&lancOk!==String(n)){lancOk=String(n);return toast(`${f(n)} caixas de uma vez? Toque em Lançar de novo para confirmar`,4000)}lancOk=''}
 if(S.modoBio==='porbio'&&!S.ui.bio)toast('Lançado sem biometria — vincule depois em Todos os lançamentos',3500);
 const v=S.viv.find(x=>x.viv===S.ui.viv);if(v&&!v.ini)v.ini=agoraDT();
 S.cx.push({id:uid('c'),viv:S.ui.viv,bio:bioSel(),sep:S.sepMode==='man'?S.ui.sep||'':'',n:String(n),pos:'',t:iso(),dev:DEV.id});if(!S.local)marcaLocal('primeiro lançamento',true);gi.value='';salvarJa();const r=upd();
 if(!(S.modoBio==='porbio'&&!S.ui.bio))toast(`+${f(n)} caixas do ${S.ui.viv.trim()}`+(ok(r.faltam)?(r.faltam>0?` — faltam ${f(r.faltam)}`:' — carga fechada ✓'):''));gi.focus()}
A.addEventListener('pointerdown',e=>{if(e.target.closest('#bLanc,[data-a=addVivTxt]'))e.preventDefault()});
function dlgCel(p){const cs=S.cx.map((c,i)=>({c,i})).filter(x=>x.c.pos===p);const x=cs[0];if(!x)return;
 $('#dlgB').innerHTML=`<h2 style="margin:0 0 8px;color:var(--navy);font-family:Archivo,sans-serif">${esc(posTxt(p))}</h2><p class="mut">${esc(x.c.viv.trim())}${bioDe(x.c)?' · '+esc(bioNome(bioDe(x.c))):''}${x.c.t?' · '+esc(new Date(x.c.t).toLocaleTimeString('pt-BR').slice(0,5)):''}</p>
 <label>Altura da pilha (caixas)</label><div class="mal" style="grid-template-columns:64px 1fr 64px"><button class="mv" id="celMe" aria-label="Menos uma">−</button><input id="celN" inputmode="numeric" aria-label="Altura da pilha" style="text-align:center;font-size:24px;font-weight:800" value="${esc(x.c.n)}"><button class="mv" id="celMa" aria-label="Mais uma">+</button></div>${S.sepMode==='man'&&gLista().length?`<label style="margin-top:10px">Separação<select id="celS"><option value="">— sem separação —</option>${gLista().map(n=>`<option ${x.c.sep===n?'selected':''} value="${esc(n)}">${esc(n)}</option>`).join('')}</select></label>`:''}${vivDiv(x.c.viv)?`<label style="margin-top:10px">Biometria deste lote<select id="celB">${bioOpt(bioDe(x.c),x.c.viv)}</select></label>`:''}
 <div class="g2" style="margin-top:12px"><button class="btn rd" id="celRm">Esvaziar</button><button class="btn" id="celOk">Salvar</button></div><button class="btn lt w" style="margin-top:8px" id="celX">Fechar</button>`;
 if(!$('#dlg').open)$('#dlg').showModal();$('#celX').onclick=()=>$('#dlg').close();
 {const ps=d=>{const n=num($('#celN').value);$('#celN').value=String(Math.max(1,(n>0?Math.round(n):0)+d))};$('#celMe').onclick=()=>ps(-1);$('#celMa').onclick=()=>ps(1)}
 if(travado()){['#celMe','#celMa','#celS','#celB'].forEach(q=>{if($(q))$(q).disabled=true});$('#celN').disabled=true;$('#celRm').disabled=true;$('#celOk').disabled=true;return}
 $('#celOk').onclick=()=>{const n=num($('#celN').value);if(!(n>0))return toast('Número de caixas inválido');x.c.n=String(Math.round(n));if($('#celS'))x.c.sep=$('#celS').value;if($('#celB')){const bv=$('#celB').value;cs.forEach(y=>{if(y.c.viv===x.c.viv)y.c.bio=bv})}salvarJa();$('#dlg').close();upd()};
 $('#celRm').onclick=()=>{const it=S.cx.splice(x.i,1)[0];S.lixo.push({tipo:'cx',item:it,quando:iso()});salvarJa();$('#dlg').close();render();toast('Pilha removida — dá para restaurar em Carga › Itens apagados')}}
async function verFoto(i,id){const d=await fotoGet(id);$('#dlgB').innerHTML=`<div id="fv">${d?`<img src="${esc(d)}" alt="Foto da biometria">`:'<p class="mut">Esta foto não está neste aparelho. Com internet e o banco ligado ela é baixada sozinha.</p>'}</div><div class="g2" style="margin-top:12px"><button class="btn rd" id="fvRm" ${travado()?'disabled':''}>Tirar da biometria</button><button class="btn lt" id="fvX">Fechar</button></div>`;
 if(!$('#dlg').open)$('#dlg').showModal();$('#fvX').onclick=()=>$('#dlg').close();
 $('#fvRm').onclick=()=>{const b=S.bio[i];if(!b)return;if($('#fvRm').dataset.sure!=='1'){$('#fvRm').dataset.sure='1';$('#fvRm').textContent='Toque de novo';return}b.fotos=b.fotos.filter(x=>x!==id);S.lixo.push({tipo:'foto',item:{id,bio:b.id},quando:iso()});salvarJa();$('#dlg').close();render();toast('Foto retirada (continua guardada no aparelho e no banco)')}}
A.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
 if(travado()&&(MUT.has(a)||a==='addVivTxt'))return toast('Despesca finalizada — reabra para editar');
 if(a==='reabrir'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Toque de novo para reabrir';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='Reabrir para edição'}},4000);return}S.status='rascunho';S.reaberto=(S.reaberto||[]).concat({t:iso(),dev:DEV.id});salvarJa();toast('Reaberta para edição');return render()}
 const re=()=>{salvar();render()};
 if(a==='fzDD')return fzPick();
 if(a==='pModo'){setPrecoModo(v==='tab');return render()}
 if(a==='tbAdd'||a==='tbDel'||a==='tbRegra'||a==='tbCopia'){let t=precoInfo(S);if(!t.tab)return;const ord=()=>t.rows.sort((x,y)=>(ok(num(x.g))?num(x.g):1e9)-(ok(num(y.g))?num(y.g):1e9));
  if(a==='tbAdd'){ord();const u=t.rows.length?num(t.rows[t.rows.length-1].g):NaN;t.rows.push({g:ok(u)?gF(u+1):'',p:''})}
  else if(a==='tbDel'){t.rows.splice(+b.dataset.i,1);ord()}
  else if(a==='tbRegra')t.regra=v;
  else{const o=tabAnt();if(!o)return;if(tabOrd(t.rows).length&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Toque de novo: troca a tabela';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='Copiar da última'}},4000);return}t.rows=o.rows.map(x=>({g:x.g,p:x.p}));t.regra=o.regra}
  setTab(t);return render()}
 if(a==='seg'){const p=b.dataset.p;setp(p,p==='meta'&&get(p)===v?'':v);return re()}
 if(a==='addViv'||a==='addVivTxt'){const n=a==='addViv'?v:($('#vivNovo').value||'').trim();if(!n)return toast('Digite o nome do viveiro');if(S.viv.some(x=>x.viv.trim()===n.trim()))return toast('Este viveiro já está na ordem');S.lixo=S.lixo.filter(x=>!(x.tipo==='viv'&&x.item.viv===n));S.viv.push({viv:n,prevKg:'',ini:'',fim:'',obs:'',area:ok(area(n))?area(n):'',t:iso()});puxaPrev(S);if(!S.ui.viv)S.ui.viv=n;return re()}
 if(a==='rmViv'){const i=+b.dataset.i,x=S.viv[i];if(!x)return;if(S.cx.some(c=>c.viv===x.viv))return toast('Este viveiro já tem caixas lançadas — apague-as antes');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmar';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='Remover'}},3000);return}S.viv.splice(i,1);S.lixo.push({tipo:'viv',item:x,quando:iso()});return re()}
 if(a==='mvViv'){const i=+b.dataset.i,j=i+ +b.dataset.d;if(j<0||j>=S.viv.length)return;[S.viv[i],S.viv[j]]=[S.viv[j],S.viv[i]];return re()}
 if(a==='selViv'){S.ui.viv=v;return re()}
 if(a==='pdfFt'){PDFF=v==='1';return re()}
 if(a==='selBio'){if(travado())return;S.ui.bio=v;salvar();return re()}
 if(a==='iniV'||a==='fimV'){const x=S.viv[+b.dataset.i];if(!x)return;const k=a==='iniV'?'ini':'fim';if(x[k]){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Toque de novo para marcar agora';setTimeout(()=>{if(b.isConnected)upd()},3000);return}}x[k]=agoraDT();if(k==='fim'&&!x.ini)x.ini=x.fim;salvarJa();if(!S.local)marcaLocal(k==='ini'?'início':'fim',true);return render()}
 if(a==='lancar')return lancar();
 if(a==='cel'){const cs=S.cx.filter(c=>c.pos===v);if(cs.length)return dlgCel(v);if(travado())return;if(!S.ui.viv)return toast('Escolha o viveiro acima');const r=C();let n=r.alt||1;
  {const sl=nSemLugar(S.ui.viv);if(sl>0){const q=colocaNoMapa(S.ui.viv,[v],n,bioSel());salvarJa();upd();return toast(`${f(q.tot)} caixas do ${S.ui.viv.trim()} no lugar`+(sl-q.tot>0?` — ${f(sl-q.tot)} ainda sem lugar`:' — todas no mapa ✓'))}}
  if(ok(r.faltam)&&r.faltam>0&&r.faltam<n)n=r.faltam;
  const vv=S.viv.find(x=>x.viv===S.ui.viv);if(vv&&!vv.ini)vv.ini=agoraDT();S.cx.push({id:uid('c'),viv:S.ui.viv,bio:bioSel(),sep:S.sepMode==='man'?S.ui.sep||'':'',n:String(n),pos:v,t:iso(),dev:DEV.id});if(!S.local)marcaLocal('primeiro lançamento',true);salvarJa();const r2=upd();toast(`+${f(n)} caixas do ${S.ui.viv.trim()}`+(ok(r2.faltam)?(r2.faltam>0?` — faltam ${f(r2.faltam)}`:' — carga fechada ✓'):''));return}
 if(a==='mDistribui'){const r=C();if(!r.cap)return toast('Informe as medidas do caminhão');const liv=[];for(let i=0;i<r.fil;i++)for(let j=0;j<r.col;j++){const p=i+','+j;if(!S.cx.some(c=>c.pos===p))liv.push(p)}
  let k=0,tot=0;const ordem=[...S.viv.map(x=>x.viv),...semLugar().map(c=>c.viv)].filter((x,i,A)=>A.indexOf(x)===i);for(const viv of ordem){if(k>=liv.length)break;const q=colocaNoMapa(viv,liv.slice(k),r.alt||1,'');k+=q.usadas;tot+=q.tot}
  const falta=nSemLugar();salvarJa();render();return toast(tot?`${f(tot)} caixas distribuídas no mapa`+(falta?` — faltou lugar para ${f(falta)}: aumente as medidas do caminhão`:' ✓'):'Não há caixa sem lugar',4500)}
 if(a==='mSel'){MS.on=!MS.on;MS.s.clear();MS.n='';return render()}
 if(a==='mCel'){MS.s.has(v)?MS.s.delete(v):MS.s.add(v);return upd()}
 if(a==='mLin'||a==='mCol'||a==='mTudo'){const r=C(),L=[];for(let i=0;i<r.fil;i++)for(let j=0;j<r.col;j++){const p=i+','+j;if(a==='mLin'?i===+v:a==='mCol'?j===+v:S.cx.some(c=>c.pos===p))L.push(p)}const t=L.length&&L.every(p=>MS.s.has(p));L.forEach(p=>t?MS.s.delete(p):MS.s.add(p));return upd()}
 if(a==='mPasso'||a==='mIgual'||a==='mCarga'||a==='mSepara'||a==='mVazia'||a==='mTira'||a==='mBio'){const ps=[...MS.s];if(!ps.length)return;const de=p=>S.cx.filter(c=>c.pos===p),nn=c=>num(c.n)>0?num(c.n):0,tira=c=>{S.cx.splice(S.cx.indexOf(c),1);S.lixo.push({tipo:'cx',item:c,quando:quandoU()})};
  if(a==='mTira'){let q=0;ps.forEach(p=>de(p).forEach(c=>{q+=nn(c);c.pos=''}));MS.s.clear();salvarJa();render();return toast(q?`${f(q)} caixas fora do mapa — continuam contando na carga`:'Marque pilhas cheias',3500)}
  /* acerta o total da posição mexendo primeiro no último lançamento dela */
  const alt=(p,n)=>{const L=de(p);let d=n-L.reduce((s,c)=>s+nn(c),0);for(let k=L.length-1;k>=0&&d;k--){const c=L[k],x=nn(c)+d;if(x>=1){c.n=String(x);d=0}else{d=x;tira(c)}}};
  if(a==='mVazia'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmar';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='Esvaziar'}},3000);return}ps.forEach(p=>de(p).forEach(tira));MS.s.clear();salvarJa();render();return toast('Pilhas esvaziadas — dá para restaurar em Carga › Itens apagados',3500)}
  if(a==='mPasso'){const d=+b.dataset.d;let m=0;ps.forEach(p=>{const L=de(p);if(!L.length)return;const n=L.reduce((s,c)=>s+nn(c),0)+d;if(n>=1)alt(p,n);else m++});if(m)toast('Pilha com 1 caixa não diminui — use Esvaziar')}
  if(a==='mSepara'){const x=$('#mSep').value,k=sepM()==='man'?'sep':'viv';ps.forEach(p=>de(p).forEach(c=>{if(k==='viv'&&c.viv!==x&&c.bio&&!biosViv(x).some(b=>b.id===c.bio))c.bio='';c[k]=x}));toast('Pilhas em '+(k==='sep'?x||'sem separação':x.trim()))}
  if(a==='mBio'){const x=$('#mBioSel')?$('#mBioSel').value:'',bb=S.bio.find(y=>y.id===x);if(!bb)return;let q=0;ps.forEach(p=>de(p).forEach(c=>{if(c.viv===bb.viv){c.bio=x;q+=nn(c)}}));toast(q?`${f(q)} caixas na ${bioNome(x)} do ${bb.viv.trim()}`:'Marque pilhas cheias')}
  if(a==='mIgual'||a==='mCarga'){const n=Math.round(num($('#mAlt').value));if(!(n>0)||n>50)return toast('Digite a altura (1 a 50 caixas)');const vz=a==='mCarga'?ps.filter(p=>!de(p).length):[],ch=a==='mIgual'?ps.filter(p=>de(p).length):[];if(vz.length&&!S.ui.viv)return toast('Escolha o viveiro para carregar as posições vazias');
   ch.forEach(p=>alt(p,n));let jaLanc=0;if(vz.length&&nSemLugar(S.ui.viv)>0){const q=colocaNoMapa(S.ui.viv,vz,n,bioSel());jaLanc=q.tot;vz.splice(0,q.usadas)}
   if(vz.length){const vv=S.viv.find(x=>x.viv===S.ui.viv);if(vv&&!vv.ini)vv.ini=agoraDT();vz.forEach(p=>S.cx.push({id:uid('c'),viv:S.ui.viv,bio:bioSel(),sep:S.sepMode==='man'?S.ui.sep||'':'',n:String(n),pos:p,t:iso(),dev:DEV.id}));if(!S.local)marcaLocal('primeiro lançamento',true)}
   if(document.activeElement)document.activeElement.blur();toast(jaLanc?`${f(jaLanc)} caixas já lançadas do ${S.ui.viv.trim()} no lugar`+(vz.length?` + ${vz.length} pilha(s) nova(s) de ${n}`:''):vz.length?`${vz.length} pilha(s) de ${n} do ${S.ui.viv.trim()} carregadas`:`${ch.length} pilha(s) com ${n} caixas`,3500)}
  salvarJa();return upd()}
 if(a==='mNova'){const n=($('#sepNova').value||'').trim();if(!n)return toast('Digite um nome para a separação');if(gLista().some(x=>x.toLowerCase()===n.toLowerCase()))return toast('Já existe uma separação com esse nome');S.seps.push(n);S.ui.sep=n;if(document.activeElement)document.activeElement.blur();return re()}
 if(a==='mRen'){$('#dlgB').innerHTML=`<h2 style="margin:0 0 8px">Renomear separação</h2><label>Nome<input id="rnN" maxlength="24" value="${esc(v)}"></label><div class="g2" style="margin-top:12px"><button class="btn rd" id="rnX">Remover</button><button class="btn" id="rnOk">Salvar</button></div><button class="btn lt w" style="margin-top:8px" id="rnF">Fechar</button>`;$('#dlg').showModal();$('#rnF').onclick=()=>$('#dlg').close();
  const troca=n=>{S.seps=gLista().map(x=>x===v?n:x).filter(Boolean);S.cx.forEach(c=>{if(c.sep===v)c.sep=n});if(S.ui.sep===v)S.ui.sep=n;$('#dlg').close();re()};
  $('#rnOk').onclick=()=>{const n=$('#rnN').value.trim();if(!n)return toast('Digite um nome');if(n!==v&&gLista().some(x=>x.toLowerCase()===n.toLowerCase()&&x!==v))return toast('Já existe uma separação com esse nome');troca(n)};
  $('#rnX').onclick=()=>{const q=$('#rnX');if(q.dataset.sure!=='1'){q.dataset.sure='1';q.textContent='Confirmar';return}troca('');toast('Separação removida — as caixas continuam no mapa')};return}
 if(a==='addBio'){const id=uid('b');S.bio.push({id,viv:S.ui.viv||'',hora:agoraDT().slice(11),g:'',n:'',fotos:[],obs:''});S.ui.bio=id;if(!S.modoBio)S.modoBio='media';return re()}
 if(a==='verFoto')return verFoto(+b.dataset.i,v);
 if(a==='addEq'){S.eq.push({id:uid('e'),nome:'',func:'',qtd:'1',valor:''});return re()}
 if(a==='eqPad'){if(!cfg.equipe.length)return toast('Cadastre a equipe padrão em Configurações');cfg.equipe.forEach(p=>{if(!S.eq.some(x=>x.nome.trim().toLowerCase()===String(p.nome||'').trim().toLowerCase()))S.eq.push({id:uid('e'),nome:p.nome||'',func:p.func||'',qtd:'1',valor:p.valor||''})});toast('Equipe padrão carregada');return re()}
 if(a==='eqSalvar'){cfg.equipe=S.eq.filter(x=>x.nome).map(x=>({nome:x.nome,func:x.func||'',valor:x.valor||''}));salvarJa();return toast('Equipe padrão atualizada ('+cfg.equipe.length+')')}
 if(a==='addEqPad'){cfg.equipe.push({nome:'',func:'',valor:''});return re()}
 if(a==='rmEqPad'){cfg.equipe.splice(+b.dataset.i,1);return re()}
 if(a==='del'){const l=b.dataset.l,i=+b.dataset.i;if(l==='bio'&&S.cx.some(c=>c.bio===S.bio[i].id))return toast('Há caixas vinculadas a esta biometria — troque o vínculo antes');
  if(b.dataset.sure!=='1'){const tx=b.textContent;b.dataset.sure='1';b.textContent='Confirmar';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent=tx}},3000);return}
  const it=S[l].splice(i,1)[0];S.lixo.push({tipo:l,item:it,quando:iso()});toast('Apagado — dá para restaurar em Carga › Itens apagados');return re()}
 if(a==='restItem'){const ix=+b.dataset.i,x=S.lixo[ix];if(!x)return;const agora=iso();
  if(x.tipo==='foto'){const bb=S.bio.find(q=>q.id===x.item.bio);if(!bb||bb.fotos.length>=3)return toast('Não há espaço na biometria para restaurar a foto');x.volta=agora;if(!bb.fotos.includes(x.item.id))bb.fotos.push(x.item.id)}
  else{S.lixo.splice(ix,1);x.item.rest=agora;if(x.tipo==='viv'){if(!S.viv.some(q=>q.viv===x.item.viv))S.viv.push(x.item)}else{if(x.tipo==='cx'&&x.item.pos&&S.cx.some(c=>c.pos===x.item.pos))x.item.pos='';if(!S[x.tipo].some(q=>q.id===x.item.id))S[x.tipo].push(x.item)}}
  toast('Restaurado');return re()}
 if(a==='regLocal'){marcaLocal('manual');return}
 if(a==='goPlano')return ir('plano');if(a==='goCfg')return ir('ajustes');
 if(a==='mareUpd'){b.disabled=true;await mareBaixar(true);b.disabled=false;return}
 if(a==='mareAqui'){toast('Buscando sua localização…',8000);const loc=await pegaLocal();if(!loc)return toast('Localização não disponível');cfg.mare.lat=+loc.lat.toFixed(3);cfg.mare.lon=+loc.lon.toFixed(3);salvarJa();render();return mareBaixar(true)}
 if(a==='sySync'){cadSync(true);await sincronizar(true);render();return}
 if(a==='finEntrar'){if(!navigator.onLine)return toast('Precisa de internet para liberar');b.disabled=true;const ok1=await finAuto(true);b.disabled=false;if(ok1)toast('Valores liberados ✓',3000);else if(!FIN.ok)toast('Não liberou: este acesso não é o do administrador, ou o banco não respondeu',4000);return}
 if(a==='finSair'){await valSync();if(FIN.pend.length)return toast('Há preço ainda não enviado ao banco — sincronize com internet antes',4000);finZera();FIN.oculto=1;ls.set(KF,FIN);toast('Valores escondidos neste aparelho');return render()}
 const pr=b.dataset.pr==='1';if((a==='relatorio'||a==='copiar'||a==='share')&&!falaPreco(pr))return;
 if(a==='relatorio')return imprimir(pr);
 if(a==='backupTudo'){salvarJa();const fotos={};try{(await fotoAll()).forEach(x=>{if(x&&x.d)fotos[x.id]=x.d})}catch(err){}const txt=JSON.stringify({app:'despesca-offline',tipo:'backup-completo',exportado:iso(),aparelho:DEV,despescas:lista,fotos},(k,v)=>k==='preco'?undefined:v);const nome=`backup_despescas_${hoje()}.json`;if(await compartilhar(nome,txt,'application/json'))return;baixar(nome,txt,'application/json');return}
 if(a==='instOk'){ls.set('mp_inst_ok',1);return render()}
 if(a==='instalar'){if(instEvt){instEvt.prompt();instEvt.userChoice.finally(()=>{instEvt=null;render()})}return}
 if(a==='finalizar'){if(travado()){b.dataset.a='reabrir';return b.click()}S.status='finalizado';S.finalizado={t:iso(),dev:DEV.id,mare:mareTxt()};salvarJa();if(!S.local)marcaLocal('finalizada',true);toast('Despesca finalizada.');return render()}
 if(a==='copiar'){const t=textoResumo(pr);try{await navigator.clipboard.writeText(t);toast('Resumo copiado')}catch(err){mostra('<pre>'+esc(t)+'</pre>')}return}
 if(a==='share'){const t=textoResumo(pr);if(navigator.share){try{await navigator.share({title:'Despesca '+dBR(S.data),text:t})}catch(err){}}else mostra('<pre>'+esc(t)+'</pre>');return}
 if(a==='json'){salvarJa();const nome=`despesca_${S.data}_${(S.cliente||'carga').replace(/[^\w-]+/g,'_').slice(0,30)}.json`,txt=JSON.stringify(await pacote());if(await compartilhar(nome,txt,'application/json'))return;baixar(nome,txt,'application/json');return}
 if(a==='csv'){const r=C();const L=[['data','ordem','viveiro','caixas','kg_por_caixa','kg','biometria','gramatura_g','hora','posicao','separacao']];r.cx.forEach(c=>{const bb=r.bio.find(x=>x.id===c.bio);L.push([S.data,S.viv.findIndex(x=>x.viv===c.viv)+1,c.viv,c.nn,r.cxKg,c.nn*r.cxKg,bb?bb.nome:'',bb&&ok(bb.gr)?bb.gr:'',c.t?hm(c.t):'',c.pos?posTxt(c.pos):'',c.sep||''])});
  const nome=`despesca_${S.data}.csv`,txt='\ufeff'+L.map(l=>l.map(x=>typeof x==='number'?(ok(x)?String(+x.toFixed(3)).replace('.',','):''):'"'+String(x??'').replace(/"/g,'""')+'"').join(';')).join('\n');if(await compartilhar(nome,txt,'text/csv'))return;baixar(nome,txt,'text/csv');return}
 if(a==='login'){if(b.disabled)return;b.disabled=true;try{await login()}finally{b.disabled=false}return}
 if(a==='logout'){cfg.mp={email:cfg.mp.email};return re()}
 if(a==='atualizar')return atualizarViv(b);
 if(a==='forcar'){if(!navigator.onLine)return toast('Sem internet agora');salvarJa();b.disabled=true;b.textContent='Atualizando…';try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.filter(r=>/\/despesca\//.test(r.scope)).map(r=>r.unregister()));const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('desp-')).map(k=>caches.delete(k)))}catch(err){}location.replace(location.pathname+'?v='+Date.now()+'#ajustes');return}
 if(a==='togPrep'){cfg.viv[+b.dataset.i].prep=!cfg.viv[+b.dataset.i].prep;cadMudou(cfg.viv[+b.dataset.i].n);return re()}
 if(a==='addVivCfg'){cfg.viv.push({n:'Novo',fz:'',a:'',prep:false});return re()}
});
async function compartilhar(nome,txt,tipo){try{const file=new File([txt],nome,{type:tipo});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:nome});return true}}catch(err){if(err&&err.name==='AbortError')return true}return false}

/* ============ relatório PDF ============ */
/* documento para o COMPRADOR: sem equipe, previsão, alertas, GPS, maré ou observações internas */
async function relatorioH(pr,ft){pr=!!pr&&FIN.ok;const r=C(),e=esc;const kv=L=>`<div class="kv">${L.map(x=>`<div><span>${e(x[0])}</span><b>${e(x[1])}</b></div>`).join('')}</div>`;
 const hd=x=>String(x).startsWith(S.data)?hBR(x):dBR(String(x).split('T')[0]).slice(0,5)+' '+hBR(x);const logo=document.querySelector('header .logo').outerHTML.replace('class="logo"','class="rlogo"').replace(/clip0_7529_2532/g,'clipR').replace(/fill="(white|#fff|#FFF|#ffffff|#FFFFFF)"/g,'fill="#0A2340"');
 const fotos={};if(ft)for(const b of S.bio)for(const id of b.fotos||[])fotos[id]=await fotoGet(id);
 let mapa='';if(r.cap&&r.noMapa>0){const sw=c=>`<i style="display:inline-block;width:9px;height:9px;border-radius:2px;vertical-align:-1px;${/^background:/.test(c)?c:'background:'+c}"></i>`,cp=v=>e(v.trim().replace(/\s*-\s*/g,'-'));
  mapa=`<section><h2>Mapa de carga — visto de cima</h2><div class="mpw" style="max-width:${Math.min(r.fil*48+12,718)}px"><div class="mpc"><span>◀ CABINE</span><span>PORTA ▶</span></div><div class="mapa" style="grid-template-columns:repeat(${r.fil},minmax(0,1fr));font-size:${r.fil<=14?9:r.fil<=24?7.6:r.fil<=32?6.6:5.8}px">`;
  for(let j=r.col-1;j>=0;j--)for(let i=0;i<r.fil;i++){const cs=r.cx.filter(c=>c.pos===i+','+j),n=cs.reduce((t,c)=>t+c.nn,0);mapa+=cs.length?`<div style="color:#fff;border-color:transparent;${gFundo(gKey(cs[0]))}"><b>${f(n)}</b><span>${cp(cs[0].viv)}</span>${vivDiv(cs[0].viv)?`<span>${e(cs[0].be?bioNome(cs[0].be):'?')}</span>`:''}</div>`:'<div></div>'}
  mapa+=`</div><div class="mpn" style="grid-template-columns:repeat(${r.fil},minmax(0,1fr))">${Array.from({length:r.fil},(_,i)=>`<span>${i+1}</span>`).join('')}</div></div><div class="rs" style="margin-top:4px">${sepM()==='man'?'<b>Separação:</b> '+gSoma(r.cx.filter(c=>c.pos),gKey).map(([k,q])=>`${sw(gFundo(k))} ${e(gNome(k))} ${f(q)} cx`).join(' · ')+' &nbsp; ':''}<b>Por viveiro:</b> ${gSoma(r.cx.filter(c=>c.pos),c=>c.viv).map(([k,q])=>(sepM()==='man'?'':sw(corViv(k))+' ')+e(k.trim())+' '+f(q)+' cx').join(' · ')}${(L=>L.length?' &nbsp; <b>Por biometria:</b> '+L.map(([k,q])=>`${sw(gFundo(k))} ${e(gNome(k))} ${f(q)} cx`).join(' · '):'')(sepM()==='man'?[]:gSoma(r.cx.filter(c=>c.pos&&vivDiv(c.viv)),gKey))} &nbsp; Fileiras numeradas a partir da cabine.${r.cheias>r.noMapa?` <b>${f(r.cheias-r.noMapa)} caixas lançadas ainda sem posição no mapa.</b>`:''}</div></section>`}
 return`<div class="rh"><div>${logo}<h1><span>Relatório</span> <span>de</span> <span>despesca</span></h1><div class="rs">${e([S.fazenda,dBR(S.data)+(S.hora?' '+S.hora:''),S.cliente].filter(Boolean).join(' · '))}</div></div><div class="rs" style="text-align:right">Status: <b>${S.status==='rascunho'?'parcial (em andamento)':'finalizada'}</b><br>Responsável: ${e(S.resp||'—')}</div></div>
 <section><div class="kpis"><div><b>${ok(r.kgLiq)?f(r.kgLiq)+' kg':'—'}</b><span>kg faturados</span></div><div><b>${f(r.cheias)}</b><span>caixas</span></div><div><b>${ok(r.gram)?f(r.gram,2)+' g':'—'}</b><span>gramatura (${r.modo==='porbio'?'ponderada':'média simples'})</span></div><div><b>${ok(r.pk)?f(r.pk,0):'—'}</b><span>camarões por kg</span></div></div>
 ${pr?`<div class="kpis" style="grid-template-columns:1fr 1fr;margin-top:5px"><div><b>${brl(r.preco)}</b><span>${r.pTab?'preço médio por kg (tabela por gramatura)':'preço por kg'}</span></div><div><b>${brl(r.valor)}</b><span>valor da carga</span></div></div>${r.pTab&&r.pRows.length?`<div class="rs" style="margin-top:4px"><b>Tabela de preço:</b> ${r.pRows.map(x=>gF(x.g)+' g '+brl(x.p)).join(' · ')}${r.pRegra==='i'?' · gramatura quebrada: proporcional entre as faixas':r.pRegra==='b'?' · gramatura quebrada: vale a faixa de baixo':' · gramatura quebrada: arredonda para a faixa mais próxima'}</div>`:''}`:''}</section>
 <section><h2>Carga</h2>${kv([['Cliente',S.cliente||'—'],['Destino',S.destino||'—'],['Caminhão',[S.placa,S.motorista].filter(Boolean).join(' · ')||'—'],['Gramatura negociada',r.gramNeg>0?f(r.gramNeg,2)+' g':'—'],['Gramatura apurada',ok(r.gram)?f(r.gram,2)+' g':'—'],['Metabissulfito',S.meta?(S.meta+(S.metaObs?' · '+S.metaObs:'')):'—'],['Kg por caixa',f(r.cxKg,2)],['Sobrepeso',r.sobKg>0?f(r.sobKg*1000)+' g/cx':'sem'],['Camarões (est.)',ok(r.pecas)?f(r.pecas):'—']])}</section>
 <section><h2>Viveiros</h2><table><thead><tr><th>#</th><th>Viveiro</th><th class="n">Caixas</th><th class="n">Kg</th><th class="n">Gramatura (g)</th>${pr?'<th class="n">R$/kg</th><th class="n">Valor</th>':''}<th>Início</th><th>Fim</th></tr></thead><tbody>
 ${r.viv.map(v=>`<tr><td>${v.i+1}</td><td><b>${e(v.viv.trim())}</b></td><td class="n">${f(v.cxs)}</td><td class="n"><b>${f(v.kg)}</b></td><td class="n">${f(v.gram,2)}</td>${pr?`<td class="n">${v.cxs>0?brl(v.preco):'—'}</td><td class="n"><b>${v.cxs>0?brl(v.valor):'—'}</b></td>`:''}<td>${v.ini?e(hd(v.ini)):'—'}</td><td>${v.fim?e(hd(v.fim)):'—'}</td></tr>`).join('')}
 <tr class="tot"><td colspan="2">Total</td><td class="n">${f(r.cheias)}</td><td class="n">${f(r.kgLiq)}</td><td class="n">${f(r.gram,2)}</td>${pr?`<td class="n">${brl(r.preco)}</td><td class="n">${brl(r.valor)}</td>`:''}<td colspan="2"></td></tr></tbody></table></section>
 <section><h2>Biometrias — ${r.modo==='porbio'?'carga separada por biometria (ponderada pelos kg de cada lote)':'média simples'}</h2><table><thead><tr><th>#</th><th>Viveiro</th><th>Hora</th><th class="n">Amostra (g)</th><th class="n">Camarões</th><th class="n">Gramatura (g)</th><th class="n">Camarões/kg</th>${r.modo==='porbio'?'<th class="n">Caixas do lote</th><th class="n">Kg do lote</th>':''}<th>Obs.</th></tr></thead><tbody>
 ${r.bio.map(b=>`<tr><td>${b.nome}</td><td>${e((b.viv||'—').trim())}</td><td>${e(b.hora||'—')}</td><td class="n">${f(num(b.g),1)}</td><td class="n">${f(num(b.n))}</td><td class="n"><b>${f(b.gr,2)}</b></td><td class="n">${f(b.pk,0)}</td>${r.modo==='porbio'?`<td class="n">${f(b.cxs)}</td><td class="n">${f(b.kg)}</td>`:''}<td>${e(b.obs||'')}</td></tr>`).join('')||'<tr><td colspan="10">Nenhuma biometria registrada.</td></tr>'}
 <tr class="tot"><td colspan="5">Gramatura apurada</td><td class="n">${f(r.gram,2)}</td><td class="n">${f(r.pk,0)}</td>${r.modo==='porbio'?'<td></td><td></td>':''}<td>negociada ${r.gramNeg>0?f(r.gramNeg,2)+' g':'—'}</td></tr></tbody></table>
</section>
 ${mapa}
 ${ft&&r.bio.some(b=>(b.fotos||[]).some(id=>fotos[id]))?`<section><h2>Fotos das biometrias</h2><div class="fotos">${r.bio.map(b=>(b.fotos||[]).filter(id=>fotos[id]).map(id=>`<figure><img src="${esc(fotos[id])}" alt=""><figcaption><b>${b.nome}</b> ${e((b.viv||'').trim())}${ok(b.gr)?' · '+f(b.gr,2)+' g':''}</figcaption></figure>`).join('')).join('')}</div></section>`:''}
 <div class="ass"><div>Responsável pela despesca${S.resp?' — '+e(S.resp):''}</div><div>Comprador / motorista</div></div>
 <div class="ft">Meu Pescado · Gerado em ${e(new Date().toLocaleString('pt-BR'))}</div>`}
const carrega=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('lib'));document.head.appendChild(s)});
let pdfFile=null,gerando=false;
async function imprimir(pr){if(gerando)return;gerando=true;salvarJa();toast('Gerando PDF…',8000);const rel=$('#rel');
 try{await carrega('html2canvas.min.js');await carrega('jspdf.min.js');
  rel.innerHTML=await relatorioH(pr,PDFF);rel.classList.add('cap');await Promise.all([...rel.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})));await new Promise(r=>setTimeout(r,60));
  const cv=await html2canvas(rel,{scale:2,backgroundColor:'#ffffff',logging:false,windowWidth:900});rel.classList.remove('cap');
  /* sempre UMA página: A4 quando cabe; um pouco maior, encolhe para caber no A4; muito maior (muitas fotos), a página cresce no comprimento — nunca corta no meio */
  const W=210,H=297,h=cv.height*W/cv.width,img=cv.toDataURL('image/jpeg',0.9);let pdf;
  if(h<=H*1.25){pdf=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true});const k=Math.min(1,H/h);pdf.addImage(img,'JPEG',(W-W*k)/2,0,W*k,h*k)}
  else{pdf=new jspdf.jsPDF({unit:'mm',format:[W,Math.ceil(h)],orientation:'portrait',compress:true});pdf.addImage(img,'JPEG',0,0,W,h)}
  const nome=`Despesca_${S.data}_${(S.cliente||'carga').replace(/[^\w-]+/g,'_').slice(0,30)}_${pr?'com':'sem'}_preco.pdf`;
  pdfFile=new File([pdf.output('blob')],nome,{type:'application/pdf'});
  $('#pvIm').innerHTML='';const im=new Image();im.src=img;im.alt='Prévia do relatório';$('#pvIm').appendChild(im);$('#pv').classList.add('on');$('#toast').hidden=true}
 catch(err){rel.classList.remove('cap');toast(err.message==='lib'?'Abra o app uma vez com internet para baixar o gerador de PDF':'Erro ao gerar PDF: '+err.message,5000)}
 finally{gerando=false}}
$('#pvX').onclick=()=>$('#pv').classList.remove('on');
$('#pvS').onclick=()=>{if(!pdfFile)return;try{if(navigator.canShare&&navigator.canShare({files:[pdfFile]})){navigator.share({files:[pdfFile],title:pdfFile.name}).catch(()=>{});return}}catch(e){}
 const u=URL.createObjectURL(pdfFile);const a=document.createElement('a');a.href=u;a.download=pdfFile.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)};
function baixar(nome,c,tipo){try{const u=URL.createObjectURL(new Blob([c],{type:tipo}));const a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}catch(e){mostra('<pre>'+esc(c)+'</pre>')}}
function mostra(html){$('#dlgB').innerHTML=html+'<button class="btn w" style="margin-top:12px" id="dOk">Fechar</button>';$('#dlg').showModal();$('#dOk').onclick=()=>$('#dlg').close()}

/* ============ Meu Pescado — SOMENTE CONSULTA (GET de viveiros). Este app não cria, altera nem apaga nada lá. ============ */
const API='https://app.meupescado.com.br/api/1.1/';
async function req(url,opt={},ms=15000){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{...opt,signal:c.signal});const j=await r.json().catch(()=>({}));return{r,j}}finally{clearTimeout(t)}}
async function login(){const em=$('#mpE').value.trim(),se=$('#mpS').value;if(!em||!se)return toast('Informe e-mail e senha');if(!navigator.onLine)return toast('Sem internet agora — tente quando tiver sinal');
 toast('Conectando…',15000);try{const{r,j}=await req(API+'wf/flutterflow_login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em,senha:se})});
  const x=j.response||{};if(!r.ok||!x.token)throw new Error(j.message||'Login recusado');cfg.mp={email:em,token:x.token,uid:x.user_id,exp:Date.now()+(+x.expires||86400)*1000};salvarJa();toast('Conectado');render();pnUlt=0;painelSync()}
 catch(err){toast(err.name==='AbortError'?'Internet lenta demais — nada foi alterado':err instanceof TypeError?'Sem conexão com o Meu Pescado — tente com sinal melhor':'Não conectou: '+err.message,4000)}}
async function mpTudo(tipo,cons,campos){let all=[],cur=0;for(let k=0;k<10;k++){const{r,j}=await req(`${API}obj/${tipo}?limit=100&cursor=${cur}&constraints=${encodeURIComponent(JSON.stringify(cons))}`,{headers:{Authorization:'Bearer '+cfg.mp.token}});
  if(r.status===401){cfg.mp={email:cfg.mp.email};salvarJa();throw new Error('Sessão expirou — conecte de novo')}if(!r.ok||!j.response||!Array.isArray(j.response.results))throw new Error('Resposta inválida do servidor');
  /* guarda só os campos usados: custos e preços do lote não entram no app */
  all=all.concat(j.response.results.map(x=>{const o={};campos.forEach(c=>o[c]=x[c]);return o}));if(!j.response.remaining)return all;cur+=j.response.results.length}throw new Error('Lista grande demais')}
async function atualizarViv(b){const quieto=!b;if(!navigator.onLine)return quieto||toast('Sem internet — os dados atuais continuam valendo');if(b){b.disabled=true;b.textContent='Buscando…'}
 try{const tq=(await mpTudo('tanque',[{key:'os_status',constraint_type:'in',value:['Em preparação','Ocupado']}],['nome_tanque','tamanho_m²','os_status','fk_lote_atual'])).filter(t=>String(t.nome_tanque||'').trim());if(!tq.length)throw new Error('Nenhum viveiro retornado');
  const ids=tq.filter(t=>t.os_status==='Ocupado'&&t.fk_lote_atual).map(t=>t.fk_lote_atual);let lt=[];for(let i=0;i<ids.length;i+=40)lt=lt.concat(await mpTudo('lote',[{key:'_id',constraint_type:'in',value:ids.slice(i,i+40)}],['_id','nome_lote','biomassa','biometria','populacao_atual','data_ultima_biometria']));
  if(ids.length&&!lt.length)throw new Error('O Meu Pescado não devolveu os lotes');
  const viv=tq.map(t=>{const l=t.os_status==='Ocupado'&&lt.find(x=>x._id===t.fk_lote_atual)||{},m2=+t['tamanho_m²'];let d='';if(l.data_ultima_biometria){const q=new Date(l.data_ultima_biometria);if(ok(q.getTime()))d=q.getFullYear()+'-'+String(q.getMonth()+1).padStart(2,'0')+'-'+String(q.getDate()).padStart(2,'0')}
   return{n:String(t.nome_tanque).trim(),a:m2>0?String(+(m2/1e4).toFixed(4)).replace('.',','):'',prep:t.os_status==='Em preparação',kg:+l.biomassa||0,g:+l.biometria||0,pop:+l.populacao_atual||0,d,lote:l.nome_lote||''}});
  const t=altN(cfg.painel&&cfg.painel.t);if(aplicaPainel({t,viv})){cfg.painel.meu=true;cadMudou();salvarJa()}
  if(b){toast(`${viv.filter(v=>!v.prep).length} ocupados · biomassa e biometria atualizadas`,3500);render();pnUlt=0;painelSync()}else rendSuave()}
 catch(err){if(quieto)return;toast(err.name==='AbortError'?'Internet lenta demais — dados anteriores mantidos':err instanceof TypeError?'Sem conexão com o Meu Pescado — dados anteriores mantidos':err.message+' — dados anteriores mantidos',4500);render()}}

/* ============ agenda de despescas ============ */
const haQ=t=>{const m=Math.round((Date.now()-Date.parse(t))/6e4);return !ok(m)?'':m<1?'agora':m<60?'há '+m+' min':m<1440?'há '+Math.round(m/60)+' h':'em '+dBR(String(t).slice(0,10))};
function abrirLista(semSync){salvarJa();if(!semSync&&SY.cod&&DEV.email&&navigator.onLine)sincronizar(false);const ord=(a,b)=>(b.data||'').localeCompare(a.data||'')||(b.criado||'').localeCompare(a.criado||'');const ativos=lista.filter(p=>!p.excluido).sort(ord),exc=lista.filter(p=>p.excluido).sort(ord);
 const nCx=p=>(p.cx||[]).reduce((s,c)=>s+(num(c.n)>0?num(c.n):0),0);
 const item=p=>`<button class="chip ${p.id===S.id?'on':''}" data-open="${esc(p.id)}" style="flex:1"><b>${esc(dBR(p.data))}${p.hora?' '+esc(p.hora):''} · ${esc(p.cliente||'sem cliente')} <span class="mut">${p.status==='finalizado'?'finalizada':'em andamento'}</span></b><span>${esc((p.viv||[]).map(v=>v.viv.trim()).join(' → ')||'sem viveiros')} · ${f(nCx(p))} caixas</span>${p.alt?`<span style="display:block">${p.criadoPor&&p.criadoPor!==DEV.id?'de outro celular · ':''}${(p.devs||[]).length>1?(p.devs||[]).length+' celulares · ':''}última alteração ${haQ(p.alt)}</span>`:''}</button>`;
 $('#dlgB').innerHTML=`<h2 style="margin:0 0 12px;color:var(--navy);font-family:Archivo,sans-serif">Despescas</h2><button class="btn or w" id="dNovo">+ Nova despesca</button><div style="margin-top:12px">
 ${ativos.map(p=>`<div class="row" style="border-bottom:1px solid var(--line);padding:8px 0">${item(p)}${(p.status||'rascunho')==='rascunho'?`<button class="x" data-rm="${esc(p.id)}" style="flex:none">Excluir</button>`:`<button class="x" data-lock="1" style="flex:none;opacity:.6">Fechada</button>`}</div>`).join('')||'<p class="mut">Nenhuma despesca ativa.</p>'}</div>
 ${exc.length?`<details style="margin-top:12px"><summary class="sum" style="font-size:16px">Excluídas <span class="mut" style="margin-left:auto;margin-right:8px">${exc.length}</span></summary><p class="mut">Ficam guardadas e podem ser restauradas.</p>${exc.map(p=>`<div class="row" style="border-bottom:1px solid var(--line);padding:8px 0;opacity:.85">${item(p).replace('data-open','data-ver')}<button class="btn lt" data-rest="${esc(p.id)}" style="flex:none;min-height:44px">Restaurar</button></div>`).join('')}</details>`:''}
 <button class="btn lt w" style="margin-top:12px" id="dF">Fechar</button>`;if(!$('#dlg').open)$('#dlg').showModal();
 $('#dF').onclick=()=>$('#dlg').close();$('#dNovo').onclick=()=>{S=novo();lista.unshift(S);ls.set(KA,S.id);salvarJa();$('#dlg').close();ir('plano')};
 $('#dlgB').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{carregar(b.dataset.open);$('#dlg').close();render()});
 $('#dlgB').querySelectorAll('[data-ver]').forEach(b=>b.onclick=()=>toast('Restaure para abrir esta despesca'));
 $('#dlgB').querySelectorAll('[data-rest]').forEach(b=>b.onclick=()=>{const p=lista.find(x=>x.id===b.dataset.rest);if(p){delete p.excluido;p.alt=altN(p.alt);SIG[p.id]=sig(p);ls.set(KL,lista);syMarca(p.id);toast('Despesca restaurada')}abrirLista()});
 $('#dlgB').querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>confirmaExcluir(b.dataset.rm));
 $('#dlgB').querySelectorAll('[data-lock]').forEach(b=>b.onclick=()=>toast('Despesca finalizada — abra e reabra para edição antes de excluir'))}
function confirmaExcluir(id){const p=lista.find(x=>x.id===id);if(!p)return;if((p.status||'rascunho')!=='rascunho')return toast('Despesca finalizada — reabra antes de excluir');
 $('#dlgB').innerHTML=`<h2 style="margin:0 0 8px;color:var(--bad);font-family:Archivo,sans-serif">Excluir despesca?</h2>
 <p><b>${esc(dBR(p.data))}</b> · ${esc(p.cliente||'sem cliente')} · ${esc((p.viv||[]).map(v=>v.viv.trim()).join(' → ')||'sem viveiros')}</p>
 <p class="mut">Ela sai da lista e vai para <b>Excluídas</b> — dá para restaurar depois. No banco, o histórico nunca é apagado.</p>
 <label>Para confirmar, digite <b>EXCLUIR</b><input id="cfTxt" autocapitalize="characters" autocomplete="off" placeholder="EXCLUIR"></label>
 <div class="g2" style="margin-top:12px"><button class="btn lt" id="cfNo">Cancelar</button><button class="btn rd" id="cfOk" disabled>Excluir</button></div>`;
 const t=$('#cfTxt'),okb=$('#cfOk');let arm=false;
 t.oninput=()=>{okb.disabled=t.value.trim().toUpperCase()!=='EXCLUIR';okb.textContent='Excluir';arm=false};
 $('#cfNo').onclick=()=>abrirLista();
 okb.onclick=()=>{if(okb.disabled)return;if(!arm){arm=true;okb.textContent='Toque de novo para excluir';return}
  p.excluido=iso();p.alt=altN(p.alt);SIG[p.id]=sig(p);syMarca(p.id);if(S.id===p.id){const prox=lista.find(x=>!x.excluido);if(prox)carregar(prox.id);else{S=novo();lista.unshift(S);ls.set(KA,S.id)}}salvarJa();ls.set(KL,lista);toast('Movida para Excluídas');render();abrirLista()}}
$('#bList').onclick=abrirLista;

if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){navigator.serviceWorker.register('sw.js').then(reg=>{
 const mostraU=w=>{$('#upd').classList.add('on');$('#bUpd').onclick=()=>{salvarJa();w.postMessage('skip')}};
 if(reg.waiting&&navigator.serviceWorker.controller)mostraU(reg.waiting);
 reg.addEventListener('updatefound',()=>{const w=reg.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)mostraU(w)})});
 const chk=()=>{if(navigator.onLine)reg.update().catch(()=>{})};chk();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});addEventListener('online',chk);setInterval(chk,10*60*1000)}).catch(()=>{});
 const hadCtrl=!!navigator.serviceWorker.controller&&/\/despesca\//.test((navigator.serviceWorker.controller||{}).scriptURL||'');let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl||!hadCtrl)return;const ae=document.activeElement;if(ae&&ae.matches&&ae.matches('input,textarea,select')&&ae.value){$('#upd').classList.add('on');$('#bUpd').onclick=()=>{salvarJa();location.reload()};return}rl=true;salvarJa();location.reload()})}
function acPronto(novo){if(novo)tab='plano';render();salvarJa();if(novo)syAgenda(300);setTimeout(finAuto,600);if(acPronto.f)return;acPronto.f=1;registraAcesso();addEventListener('online',()=>setTimeout(finAuto,1200));setTimeout(painelSync,1200);addEventListener('online',()=>setTimeout(painelSync,1500));document.addEventListener('visibilitychange',()=>{if(!document.hidden)painelSync()});setInterval(()=>{if(!document.hidden)painelSync()},5*6e4);
{const M=cfg.mare;if(navigator.onLine&&(!M.fit||!M.em||Date.now()-new Date(M.em).getTime()>3*864e5))setTimeout(()=>mareBaixar(false),3500)}}
acInicio();
}
