/* ============ telas ============ */
const IC={plano:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6"/>',carga:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',mapa:'<path d="M3 16V7h11v9M14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',bio:'<path d="M4 7h16M6 7l-3 7a3.5 3.5 0 0 0 6 0zM18 7l-3 7a3.5 3.5 0 0 0 6 0zM12 4v16M8 20h8"/>',equipe:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',resumo:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'};
const TABS=[['plano','Plano'],['carga','Carga'],['mapa','Mapa'],['bio','Biometria'],['equipe','Equipe'],['resumo','Resumo']];
let tab=location.hash.slice(1);if(!TABS.some(t=>t[0]===tab)&&tab!=='ajustes')tab='plano';
const seg=(p,opts)=>`<div class="seg">${opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return`<button data-a="seg" data-p="${p}" data-v="${esc(v)}" class="${get(p)===v?'on':''}">${esc(l)}</button>`}).join('')}</div>`;
const vivChips=()=>`<div class="hs" style="margin-top:4px">${S.viv.map((v,i)=>`<button class="vc ${S.ui.viv===v.viv?'on':''}" data-a="selViv" data-v="${esc(v.viv)}"><b>${i+1}. ${esc(v.viv.trim())}</b><span data-o="vc_${i}"></span></button>`).join('')}</div>`;
const bioOpt=sel=>`<option value="">— sem biometria —</option>`+S.bio.map((b,i)=>`<option value="${esc(b.id)}" ${sel===b.id?'selected':''}>B${i+1}${b.viv?' · '+esc(b.viv.trim()):''}${b.hora?' · '+esc(b.hora):''}</option>`).join('');

const V={
plano:()=>{const fora=cfg.viv.filter(v=>vivNaFz(v)&&!S.viv.some(x=>x.viv===v.n));const oc=fora.filter(v=>!v.prep),pp=fora.filter(v=>v.prep);
 return`${instalarH()}<div class="card"><h2>Programação</h2><p class="mut">Quando, de onde e para quem</p><div class="st">
 <div class="g2">${IN('data','Dia da despesca',{t:'date'})}${IN('hora','Início previsto',{t:'time'})}</div>
 ${fzList().length?`<div><label>Fazenda${fzList().length>1?' (pode marcar mais de uma)':''}</label><div class="row" style="flex-wrap:wrap;margin-top:4px">${fzList().map(z=>`<button class="chip ${fzSel().includes(z)?'on':''}" style="flex:1 1 40%" data-a="togFz" data-v="${esc(z)}"><b>${esc(z)}</b></button>`).join('')}</div></div>`:TX('fazenda','Fazenda')}
 <label>Para quem vai (cliente / comprador)<input data-k="cliente" value="${esc(S.cliente)}" list="dlCli" autocapitalize="words" enterkeyhint="next"><datalist id="dlCli">${cfg.clientes.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
 <div class="g2">${TX('destino','Destino (cidade/planta)')}${TX('resp','Responsável na fazenda')}</div>
 <div class="g2">${TX('placa','Placa do caminhão')}${TX('motorista','Motorista')}</div></div></div>
 <div class="card"><h2>Negociação e carga</h2><p class="mut">O que foi combinado com o comprador</p><div class="st">
 <div class="g2">${IN('gramNeg','Gramatura negociada (g)')}${IN('preco','Preço (R$/kg)')}</div>
 <div class="g2">${IN('cxKg','Kg de camarão por caixa')}${IN('cxPrev','Caixas previstas')}</div>
 <div><label>Sobrepeso por caixa</label><div class="g2" style="margin-top:4px"><input data-k="sobre" inputmode="decimal" value="${esc(S.sobre)}" placeholder="0 = sem sobrepeso" aria-label="Sobrepeso">${seg('sobreTipo',[['%','% do peso'],['kg','kg por caixa']])}</div><p class="mut" style="margin:6px 0 0" data-o="sobTxt"></p></div>
 <div><label>Metabissulfito</label>${seg('meta',['Sim','Não'])}</div>
 ${S.meta==='Sim'?TX('metaObs','Dose / tempo de imersão','ex.: 5% por 10 min'):''}</div></div>
 <div class="card"><h2>Viveiros e ordem</h2><p class="mut">Ordem estimada de despesca e previsão de cada um</p>
 ${S.viv.map((v,i)=>`<div class="it"><div class="ord"><span class="nn">${i+1}</span><b style="font-size:17px">${esc(v.viv.trim())} <span class="mut">${ok(area(v.viv))?f(area(v.viv),2)+' ha':''}</span></b><span class="row" style="gap:6px"><button class="mv" data-a="mvViv" data-i="${i}" data-d="-1" ${i?'':'disabled'} aria-label="Subir na ordem">↑</button><button class="mv" data-a="mvViv" data-i="${i}" data-d="1" ${i<S.viv.length-1?'':'disabled'} aria-label="Descer na ordem">↓</button></span></div>
  <div class="g2" style="margin-top:8px;align-items:end"><label>Previsão (kg no viveiro)<input data-k="viv.${i}.prevKg" inputmode="decimal" value="${esc(v.prevKg||'')}"></label><button class="x" data-a="rmViv" data-i="${i}" style="min-height:48px">Remover</button></div></div>`).join('')||'<p class="mut">Nenhum viveiro escolhido ainda.</p>'}
 ${oc.length?`<p class="mut" style="margin:10px 0 6px">Toque para adicionar na ordem:</p><div class="row" style="flex-wrap:wrap">${oc.map(v=>`<button class="chip" style="flex:0 1 31%;padding:9px 8px" data-a="addViv" data-v="${esc(v.n)}"><b>${esc(v.n.trim())}</b><span>${esc(v.a||'?')} ha</span></button>`).join('')}</div>`:''}
 ${pp.length?`<details style="margin-top:8px"><summary class="sum" style="font-size:15px">Viveiros em preparação <span class="mut" style="margin-left:auto;margin-right:8px">${pp.length}</span></summary><div class="row" style="flex-wrap:wrap">${pp.map(v=>`<button class="chip" style="flex:0 1 31%;padding:9px 8px" data-a="addViv" data-v="${esc(v.n)}"><b>${esc(v.n.trim())}</b><span>${esc(v.a||'?')} ha</span></button>`).join('')}</div></details>`:''}
 <div class="row" style="margin-top:10px;align-items:end"><label>Outro viveiro (digitar)<input id="vivNovo" autocapitalize="characters" placeholder="nome do viveiro"></label><button class="btn lt" style="flex:none" data-a="addVivTxt">Adicionar</button></div>
 ${cfg.viv.length?'':`<p class="mut" style="margin-top:8px">Para escolher da lista, conecte ao Meu Pescado em <button class="btn lt" style="min-height:44px;padding:4px 12px;font-size:15px" data-a="goCfg">Configurações</button> (só consulta) ou importe o cadastro.</p>`}
 <div class="st" style="margin-top:12px"><label>Previsão total da despesca (kg) — em branco usa a soma dos viveiros<input data-k="prevKg" inputmode="decimal" value="${esc(S.prevKg)}"></label></div>
 <div class="kp"><div><b data-o="prevTot">—</b><span data-o="prevLbl">previsão total</span></div><div><b data-o="cxNec">—</b><span>caixas necessárias</span></div><div><b data-o="pecasPrev">—</b><span>camarões por kg (negociado)</span></div><div><b data-o="valPrev">—</b><span>valor previsto</span></div></div><div data-o="al_pl"></div></div>
 <div class="card"><h2>Maré do dia</h2><div data-o="mare"></div></div>
 <div class="card"><h2>Observações</h2><textarea data-k="obs" placeholder="Combinações, gelo, logística…">${esc(S.obs)}</textarea></div>`},

carga:()=>`<div class="hero"><div data-o="heroCg"></div></div>
 <div class="card"><h2>Caixas no caminhão</h2><div class="g2">${IN('cxVieram','Caixas que vieram de fato',{im:'numeric'})}${IN('cxPrev','Previstas',{im:'numeric'})}</div><div data-o="al_cg"></div></div>
 ${S.viv.length?`<div class="card"><h2>Lançar caixas cheias</h2><p class="mut">Escolha o viveiro que está sendo despescado</p>${vivChips()}
  <div data-o="vivAtual" style="margin-top:10px"></div>
  ${S.modoBio==='porbio'?`<label style="margin-top:10px">Biometria deste lote<select data-u="bio">${bioOpt(S.ui.bio)}</select></label>`:''}
  <div class="gin c3"><input id="gIn" inputmode="numeric" placeholder="nº de caixas" aria-label="Número de caixas cheias" enterkeyhint="done" style="border:1px solid #C9D6E4"><button class="btn or" id="bLanc" data-a="lancar">Lançar cheias</button></div>
  <div data-o="mine"></div></div>`:`<div class="card"><p class="mut">Escolha os viveiros em <b>Plano</b> para começar a lançar as caixas.</p><button class="btn w" data-a="goPlano">Ir para o Plano</button></div>`}
 <details class="card"><summary class="sum">Todos os lançamentos <span class="mut" style="margin-left:auto;margin-right:8px" data-o="nCx"></span></summary><div data-o="todas" style="margin-top:8px"></div></details>
 ${S.lixo.some(x=>!x.volta)?`<details class="card"><summary class="sum">Itens apagados <span class="mut" style="margin-left:auto;margin-right:8px">${S.lixo.filter(x=>!x.volta).length}</span></summary>${S.lixo.map((x,i)=>x.volta?'':`<div class="row" style="border-bottom:1px solid var(--line);padding:8px 0"><span>${esc(lixoTxt(x))}</span><button class="btn lt" style="flex:none;min-height:44px" data-a="restItem" data-i="${i}">Restaurar</button></div>`).join('')}</details>`:''}`,

mapa:()=>`<div class="card"><h2>Mapa de carga</h2><p class="mut">Visto de cima. Toque numa posição vazia para carregar uma pilha do viveiro selecionado; toque numa cheia para ajustar.</p>
 <div class="g3">${IN('cam.fil','Fileiras (compr.)',{im:'numeric'})}${IN('cam.col','Pilhas por fileira',{im:'numeric'})}${IN('cam.alt','Caixas por pilha',{im:'numeric'})}</div>
 <p class="mut" style="margin:8px 0" data-o="mapTxt"></p>
 ${S.viv.length?vivChips():''}${S.modoBio==='porbio'?`<label style="margin-top:8px">Biometria do lote que está subindo<select data-u="bio">${bioOpt(S.ui.bio)}</select></label>`:''}
 <div style="margin-top:12px" data-o="mapa"></div><div data-o="al_mp"></div></div>`,

bio:()=>`<div class="card"><h2>Como a gramatura será apurada</h2>${seg('modoBio',[['media','Média simples das biometrias'],['porbio','Carga separada por biometria']])}
 <p class="mut" style="margin:8px 0 0">${S.modoBio==='porbio'?`Cada biometria vale para o lote pesado em seguida (referência: ${f(num(cfg.loteMin))}–${f(num(cfg.loteMax))} kg). A gramatura final é ponderada pelos kg de cada lote — não é média simples.`:S.modoBio==='media'?'Uma ou mais biometrias; a gramatura final é a média simples entre elas.':'Escolha antes de começar: uma média para a carga toda ou uma biometria para cada lote pesado.'}</p>
 <div class="kp"><div><b data-o="gram">—</b><span data-o="gramLbl">gramatura apurada</span></div><div><b data-o="difGram">—</b><span>vs negociada (<span data-o="gramNeg"></span>)</span></div><div><b data-o="pk">—</b><span>camarões por kg</span></div><div><b data-o="nBio">0</b><span>biometrias válidas</span></div></div><div data-o="al_bio"></div></div>
 ${S.bio.map((b,i)=>`<div class="card"><div class="ith"><b style="font-family:Archivo,sans-serif;font-size:18px;color:var(--navy)">Biometria B${i+1}</b><span class="badge" data-o="bg_${i}">—</span></div>
  <div class="st"><div class="g2"><label>Viveiro<select data-k="bio.${i}.viv"><option value="">—</option>${S.viv.map(v=>`<option value="${esc(v.viv)}" ${b.viv===v.viv?'selected':''}>${esc(v.viv.trim())}</option>`).join('')}</select></label><label>Hora<input data-k="bio.${i}.hora" type="time" value="${esc(b.hora||'')}"></label></div>
  <div class="g2"><label>Peso da amostra (g)<input data-k="bio.${i}.g" inputmode="decimal" value="${esc(b.g||'')}"></label><label>Nº de camarões<input data-k="bio.${i}.n" inputmode="numeric" value="${esc(b.n||'')}"></label></div>
  <p class="mut" style="margin:0" data-o="bk_${i}"></p>
  <div><label>Fotos da biometria (até 3)</label><div class="fts">${(b.fotos||[]).map(id=>`<button class="ft1" data-a="verFoto" data-i="${i}" data-v="${esc(id)}" aria-label="Ver foto"><img data-foto="${esc(id)}" alt="foto da biometria"></button>`).join('')}${(b.fotos||[]).length<3?`<label class="ftadd">+ Foto<input type="file" accept="image/*" data-foto-add="${i}"></label>`:''}</div></div>
  <label>Observação<input data-k="bio.${i}.obs" value="${esc(b.obs||'')}" placeholder="mole, casca, necrose…" inputmode="text" autocapitalize="sentences"></label>
  <button class="x" data-a="del" data-l="bio" data-i="${i}" style="justify-self:end">Remover</button></div></div>`).join('')}
 <button class="btn or w" data-a="addBio" style="margin-bottom:12px">+ Nova biometria</button>`,

equipe:()=>`<div class="card"><h2>Equipe da despesca</h2><p class="mut">Nome, quantidade (diárias ou pessoas) e valor — pode mudar o valor de qualquer um só nesta despesca</p>
 ${S.eq.map((e,i)=>`<div class="it" style="padding:10px"><div class="eqr"><label>Nome<input data-k="eq.${i}.nome" value="${esc(e.nome||'')}" inputmode="text" autocapitalize="words"></label><label>Qtd<input data-k="eq.${i}.qtd" inputmode="decimal" value="${esc(e.qtd||'')}"></label><label>Valor (R$)<input data-k="eq.${i}.valor" inputmode="decimal" value="${esc(e.valor||'')}"></label><button class="x" data-a="del" data-l="eq" data-i="${i}" aria-label="Remover">✕</button></div>
  <label style="margin-top:6px">Função<input data-k="eq.${i}.func" value="${esc(e.func||'')}" inputmode="text" placeholder="rede, caixa, balança, gelo…"></label></div>`).join('')||'<p class="mut">Ninguém na equipe ainda.</p>'}
 <div class="g2"><button class="btn lt" data-a="addEq">+ Pessoa</button><button class="btn lt" data-a="eqPad">Carregar equipe padrão</button></div>
 <button class="btn lt w" style="margin-top:8px" data-a="eqSalvar">Salvar esta equipe como padrão</button>
 <div class="kp"><div><b data-o="eqTot">—</b><span>custo da equipe</span></div><div><b data-o="eqN">—</b><span>pessoas / diárias</span></div><div><b data-o="eqKg">—</b><span>R$ por kg despescado</span></div><div><b data-o="eqCx">—</b><span>R$ por caixa</span></div></div></div>`,

resumo:()=>`<div class="hero"><div class="mut">Despesca ${esc(dBR(S.data))}${S.cliente?' · '+esc(S.cliente):''}</div><div class="big" data-o="kgLiq">—</div><div class="sub" data-o="resSub"></div><div class="bar"><i data-o="barTot" style="width:0;background:#FF6D00"></i></div><div class="mut" data-o="resSub2"></div></div>
 <div class="card"><h2>Alertas</h2><div data-o="alAll"></div></div>
 <div class="card"><h2>Por viveiro</h2><div data-o="resViv"></div></div>
 <div class="card"><h2>Fechamento</h2><dl class="kv" data-o="conc"></dl></div>
 <div class="card"><h2>Local da despesca</h2><p class="mut" data-o="locTxt"></p><button class="btn lt w" data-a="regLocal">Registrar local agora (GPS)</button></div>
 <div class="card"><h2>Finalizar e enviar</h2><p class="mut" data-o="stTxt"></p><div class="st">
 <button class="btn or w" data-a="finalizar">${travado()?'Reabrir para edição':'Finalizar despesca'}</button>
 <button class="btn nv w" data-a="relatorio">Relatório em PDF</button>
 <div class="g2"><button class="btn lt" data-a="share">Enviar resumo</button><button class="btn lt" data-a="copiar">Copiar resumo</button></div>
 <div class="g2"><button class="btn lt" data-a="json">Pacote .json</button><button class="btn lt" data-a="csv">Planilha .csv</button></div>
 <label class="btn lt w" style="display:grid;place-items:center;cursor:pointer">Importar pacote ou cadastro (.json)<input type="file" id="fImp" accept=".json,application/json" hidden></label>
 <p class="mut" style="margin:0">Nada é lançado no Meu Pescado por aqui — por enquanto o app só consulta os viveiros de lá.</p></div></div>`,

ajustes:()=>{const m=cfg.mp||{};const con=m.token&&m.exp>Date.now();const M=cfg.mare;
 return`<div class="card"><h2>Meu Pescado (só consulta)</h2><p class="mut">${con?`Conectado como ${esc(m.email)} · válido até ${new Date(m.exp).toLocaleDateString('pt-BR')}`:'Conecte uma vez com seu login para buscar os viveiros. A senha não fica salva, só o token de acesso. Este app não grava nada no Meu Pescado.'}</p>
  ${con?'':`<div class="st"><label>E-mail<input id="mpE" type="email" autocomplete="username" value="${esc(m.email||'')}" autocapitalize="off"></label><label>Senha<input id="mpS" type="password" autocomplete="current-password"></label><button class="btn w" data-a="login">Conectar</button></div>`}
  ${con?`<div class="st"><button class="btn or w" data-a="atualizar">Atualizar viveiros ocupados</button><button class="btn lt w" data-a="logout">Desconectar</button></div>`:''}
  <p class="mut" style="margin-top:10px">Lista atual: ${cfg.viv.length} viveiros${cfg.vivUpd?' · atualizada em '+esc(new Date(cfg.vivUpd).toLocaleString('pt-BR')):''}. Se a internet falhar no meio, nada é alterado.</p></div>
 <div class="card"><h2>Maré — local cadastrado</h2><p class="mut">${M.fit?`Maré baixada em ${esc(new Date(M.em).toLocaleString('pt-BR'))} · ${Math.round(M.fit.n/24)} dias de série · ajuste ±${f(M.fit.rms*100,0)} cm${M.pt?` · ponto do modelo ${f(M.pt.lat,2)}, ${f(M.pt.lon,2)}`:''}`:'Ainda não baixada neste aparelho.'}</p><div class="st">
  <label>Nome do local<input data-m="nome" value="${esc(M.nome||'')}" inputmode="text"></label>
  <div class="g3"><label>Latitude<input data-m="lat" inputmode="text" value="${esc(nstr(M.lat))}"></label><label>Longitude<input data-m="lon" inputmode="text" value="${esc(nstr(M.lon))}"></label><label>Atraso (min)<input data-m="atraso" inputmode="text" value="${esc(nstr(M.atraso))}"></label></div>
  <div class="g2"><button class="btn w" data-a="mareUpd">Atualizar maré</button><button class="btn lt w" data-a="mareAqui">Usar onde estou</button></div>
  <p class="mut" style="margin:0">Use um ponto no mar em frente à barra mais próxima da fazenda. "Atraso" é quanto tempo depois do mar a maré vira no canal da fazenda (ajuste observando uma vez). Fonte: modelo oceânico Open-Meteo; o app aprende as componentes da maré desse ponto e passa a prever offline.</p></div></div>
 <div class="card"><h2>Padrões da despesca</h2><p class="mut">Usados em novas despescas e nos alertas</p><div class="st">
  <div class="g2"><label>Kg por caixa<input data-c="cxKg" inputmode="decimal" value="${esc(nstr(cfg.cxKg))}"></label><label>Sobrepeso padrão (%)<input data-c="sobre" inputmode="decimal" value="${esc(nstr(cfg.sobre))}"></label></div>
  <div class="g3"><label>Fileiras<input data-cc="fil" inputmode="numeric" value="${esc(cfg.cam.fil)}"></label><label>Pilhas/fileira<input data-cc="col" inputmode="numeric" value="${esc(cfg.cam.col)}"></label><label>Caixas/pilha<input data-cc="alt" inputmode="numeric" value="${esc(cfg.cam.alt)}"></label></div>
  <div class="g3"><label>Lote mín (kg)<input data-c="loteMin" inputmode="decimal" value="${esc(nstr(cfg.loteMin))}"></label><label>Lote máx (kg)<input data-c="loteMax" inputmode="decimal" value="${esc(nstr(cfg.loteMax))}"></label><label>Tol. gram. (%)<input data-c="tolGram" inputmode="decimal" value="${esc(nstr(cfg.tolGram))}"></label></div>
  <label>Clientes / compradores (um por linha)<textarea data-c="cliTxt">${esc(cfg.clientes.join('\n'))}</textarea></label>
  <label>Fazendas (uma por linha)<textarea data-c="fazTxt">${esc(fzList().join('\n'))}</textarea></label></div></div>
 <div class="card"><h2>Equipe padrão</h2><p class="mut">Entra automaticamente em cada nova despesca</p>
  ${cfg.equipe.map((e,i)=>`<div class="it" style="padding:10px"><div class="eqr" style="grid-template-columns:1.4fr 1fr 1fr auto"><label>Nome<input data-ce="${i}.nome" value="${esc(e.nome||'')}" inputmode="text"></label><label>Função<input data-ce="${i}.func" value="${esc(e.func||'')}" inputmode="text"></label><label>Valor (R$)<input data-ce="${i}.valor" inputmode="decimal" value="${esc(e.valor||'')}"></label><button class="x" data-a="rmEqPad" data-i="${i}" aria-label="Remover">✕</button></div></div>`).join('')}
  <button class="btn lt w" data-a="addEqPad">+ Pessoa na equipe padrão</button></div>
 <div class="card"><h2>Viveiros</h2><p class="mut">Área em hectares, como no Meu Pescado</p>
  ${cfg.viv.map((v,i)=>`<div class="it" style="padding:10px"><div class="g3" style="grid-template-columns:1.2fr 1fr auto;align-items:end"><label>Nome<input data-cv="${i}.n" value="${esc(v.n)}"></label><label>Área (ha)<input data-cv="${i}.a" inputmode="decimal" value="${esc(v.a)}"></label><button class="chip ${v.prep?'':'on'}" style="width:auto;min-height:48px;padding:6px 10px" data-a="togPrep" data-i="${i}"><span>${v.prep?'Em prep.':'Ocupado'}</span></button></div></div>`).join('')}
  <button class="btn lt w" data-a="addVivCfg">+ Viveiro</button></div>
 <div class="card"><h2>Este aparelho</h2><p class="mut">ID <b>${esc(DEV.id)}</b> · ${esc(DEV.modelo)} · ${STANDALONE?'instalado':'navegador'}</p>
 <label>Quem usa este aparelho (e-mail)<input id="devEmail" type="email" autocapitalize="off" value="${esc(DEV.email||'')}" placeholder="seu@email.com"></label><button class="btn w" style="margin-top:8px" data-a="salvaEmail">Salvar identificação</button></div>
 <div class="card"><h2>Banco online</h2><p class="mut">${SY.cod?(SY.ok?'<b>Ligado ✓</b>':'<b>Ligado, com erro:</b> '+esc(SY.erro||'ainda não sincronizou')):'<b>Desligado</b> — as despescas ficam só neste aparelho'}${SY.ult?' · última sincronização '+esc(new Date(SY.ult).toLocaleString('pt-BR')):''}${SY.cod?' · '+SY.pend.length+' pendente(s) de envio':''}${SY.fotosPend?' · '+SY.fotosPend+' foto(s) na fila':''}</p>
 <p class="mut">Mesmo banco do app de Povoamento, com tabelas próprias da Despesca. Tudo salva no celular primeiro (funciona sem internet) e sobe sozinho quando tiver sinal. Cada salvamento e cada foto ficam guardados no histórico do banco.</p>
 <label>Código da fazenda<input id="syCod" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(SY.cod)}" placeholder="XXXX-XXXX-XXXX"></label>
 <div class="row" style="gap:8px;margin-top:8px"><button class="btn w" data-a="syLigar">${SY.cod?'Atualizar código':'Ligar banco'}</button>${SY.cod?'<button class="btn lt w" data-a="sySync">Sincronizar agora</button>':''}</div>
 <p class="mut" style="margin-top:6px">Usa o e-mail salvo acima; só e-mails autorizados entram.</p></div>
 <div class="card"><h2>Versão do app</h2><p class="mut">Despesca ${APP_VER} · ${PLAT_NOME}${STANDALONE?' · instalado':' · navegador'}</p><p class="mut">Dados neste aparelho: <b>${lista.filter(p=>!p.excluido).length}</b> despesca(s) ativas, ${lista.filter(p=>p.excluido).length} em Excluídas</p>
 <div class="st"><button class="btn lt w" data-a="backupTudo">Backup completo (.json com fotos)</button><button class="btn lt w" data-a="forcar">Forçar atualização</button></div></div>`}
};
const lixoTxt=x=>x.tipo==='cx'?`${x.item.n} caixas · ${x.item.viv}`:x.tipo==='bio'?`Biometria ${x.item.viv||''} ${x.item.g||'?'} g / ${x.item.n||'?'}`:x.tipo==='eq'?`Equipe: ${x.item.nome||'—'}`:x.tipo==='viv'?`Viveiro ${x.item.viv}`:x.tipo==='foto'?'Foto de biometria':x.tipo;

/* ============ saídas ============ */
function upd(){const r=C(),o={},H={};
 o.sobTxt=r.sobKg>0?`Cada caixa sai com ${f(r.bruCx,2)} kg (${f(r.cxKg,2)} kg faturados + ${f(r.sobKg,2)} kg de sobrepeso)`:'Sem sobrepeso: a caixa sai com o peso faturado.';
 o.prevTot=ok(r.prevTot)?f(r.prevTot)+' kg':'—';o.prevLbl='previsão total ('+r.prevFonte+')';o.cxNec=ok(r.cxNec)?f(r.cxNec):'—';o.pecasPrev=r.gramNeg>0?f(1000/r.gramNeg,0):'—';o.valPrev=ok(r.prevTot)&&ok(r.preco)?brl(r.prevTot*r.preco):'—';
 r.viv.forEach(v=>{o['vc_'+v.i]=(v.est==='fim'?'encerrado ✓ · ':v.est==='run'?'em andamento · ':'')+f(v.cxs)+' cx'});
 o.nCx=r.cx.length;o.gram=ok(r.gram)?f(r.gram,2)+' g':'—';o.gramLbl=r.modo==='porbio'?'gramatura ponderada por kg':'gramatura (média simples)';o.difGram=ok(r.difGram)?(r.difGram>=0?'+':'')+pct(r.difGram):'—';o.gramNeg=r.gramNeg>0?f(r.gramNeg,2)+' g':'não informada';o.pk=ok(r.pk)?f(r.pk,0):'—';o.nBio=r.nBio;
 r.bio.forEach(b=>{o['bg_'+b.i]=ok(b.gr)?f(b.gr,2)+' g':'—';o['bk_'+b.i]=(ok(b.gr)?`${f(b.pk,0)} camarões/kg`:'Informe peso e contagem')+(r.modo==='porbio'?` · lote com ${f(b.cxs)} caixas = ${f(b.kg)} kg`:'')});
 o.eqTot=brl(r.eqTot);o.eqN=f(r.eqN,r.eqN%1?1:0);o.eqKg=ok(r.eqKg)?brl(r.eqKg):'—';o.eqCx=r.cheias>0&&r.eqTot>0?brl(r.eqTot/r.cheias):'—';
 o.mapTxt=r.cap?`Capacidade ${f(r.cap)} caixas (${r.fil} × ${r.col} × ${r.alt}) · ${f(r.noMapa)} no mapa de ${f(r.cheias)} cheias${r.cheias>r.noMapa?' · '+f(r.cheias-r.noMapa)+' lançadas sem posição':''}`:'Informe as medidas da carga para desenhar o mapa.';
 o.kgLiq=ok(r.kgLiq)?f(r.kgLiq)+' kg':'—';o.resSub=`${f(r.cheias)} caixas${ok(r.alvo)?' de '+f(r.alvo):''} · ${ok(r.gram)?f(r.gram,2)+' g':'sem biometria'}${ok(r.valor)?' · '+brl(r.valor):''}`;
 o.resSub2=ok(r.pctPrev)?`${f(r.kgBru)} kg saíram dos viveiros = ${f(r.pctPrev,0)}% da previsão de ${f(r.prevTot)} kg`:'Sem previsão informada';
 o.locTxt=S.local?`${fmtLoc(S.local)} · ${new Date(S.local.t).toLocaleString('pt-BR')} · ${S.local.motivo||''}`:'Ainda não registrado — é gravado sozinho no 1º lançamento ou ao finalizar.';
 o.stTxt=S.status==='rascunho'?'Em andamento — ainda em edição.':'Finalizada — somente leitura até reabrir.';
 const alH=l=>l.map(a=>`<div class="al ${a[0]}">${esc(a[1])}</div>`).join('');['pl','cg','mp','bio'].forEach(k=>H['al_'+k]=alH(r.al.filter(a=>a[2]===k)));
 H.mare=mareH();H.heroCg=heroCg(r);H.vivAtual=vivAtualH(r);H.mine=mineH(r);H.todas=todasH(r);H.mapa=mapaH(r);H.alAll=r.al.length?alH(r.al):'<div class="al k">Sem alertas.</div>';H.resViv=resVivH(r);H.conc=concL(r).map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('');
 for(const k in o)document.querySelectorAll(`[data-o="${CSS.escape(k)}"]`).forEach(e=>{if(e.textContent!==String(o[k]))e.textContent=o[k]});
 for(const k in H)document.querySelectorAll(`[data-o="${k}"]`).forEach(e=>{const ae=document.activeElement;if(ae&&e.contains(ae)&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName))return;if(e.innerHTML!==H[k])e.innerHTML=H[k]});
 document.querySelectorAll('.vc').forEach(e=>{const v=r.viv.find(x=>x.viv===e.dataset.v);e.classList.toggle('done',!!v&&v.est==='fim')});
 {const bt=document.querySelector('[data-o="barTot"]');if(bt)bt.style.width=(ok(r.pctPrev)?Math.min(r.pctPrev,100):ok(r.alvo)&&r.alvo>0?Math.min(r.cheias/r.alvo*100,100):0)+'%'}
 const dot=new Set(r.al.map(a=>({pl:'plano',cg:'carga',mp:'mapa',bio:'bio'})[a[2]]));document.querySelectorAll('#nav button').forEach(b=>{const i=b.querySelector('i');if(i)i.hidden=!dot.has(b.dataset.t)});return r}
function heroCg(r){const pc=ok(r.alvo)&&r.alvo>0?Math.min(r.cheias/r.alvo*100,100):0;
 if(!ok(r.alvo))return`<div class="mut">Caixas cheias</div><div class="big">${f(r.cheias)}</div><div class="sub">${ok(r.kgLiq)?f(r.kgLiq)+' kg':'informe os kg por caixa'} · informe quantas caixas vieram para ver quanto falta</div>`;
 const head=r.faltam>0?`<div class="mut">Faltam para fechar a carga</div><div class="big">${f(r.faltam)} caixas</div><div class="sub">${ok(r.cxKg)?f(r.faltam*r.cxKg)+' kg · ':''}${f(r.cheias)} cheias de ${f(r.alvo)} (${r.alvoFonte})</div>`:
  `<div class="mut">Carga</div><div class="big" style="color:#5fe0a5">Fechada ✓</div><div class="sub">${f(r.cheias)} caixas cheias de ${f(r.alvo)}${r.faltam<0?' · '+f(-r.faltam)+' a mais':''}</div>`;
 return`${head}<div class="bar"><i style="width:${pc}%;background:${r.faltam>0?'#FF6D00':'#38c98b'}"></i></div><div class="mut">${ok(r.kgLiq)?f(r.kgLiq)+' kg faturados':''}${r.sobKg>0?' · '+f(r.kgBru)+' kg saindo do viveiro':''}${ok(r.pctPrev)?' · '+f(r.pctPrev,0)+'% da previsão':''}</div>`}
function vivAtualH(r){const v=r.viv.find(x=>x.viv===S.ui.viv);if(!v)return'<p class="mut">Toque num viveiro acima.</p>';
 return`<div class="it" style="margin:0"><div class="ith"><b>${esc(v.viv.trim())}</b><span class="badge">${f(v.cxs)} cx · ${f(v.kg)} kg${v.prev>0?' · '+f(v.pct,0)+'%':''}</span></div>
 <div class="st"><label>Início<input type="datetime-local" data-k="viv.${v.i}.ini" value="${esc(v.ini||'')}"></label><label>Fim<input type="datetime-local" data-k="viv.${v.i}.fim" value="${esc(v.fim||'')}"></label></div>
 <div class="g2" style="margin-top:8px"><button class="btn ${v.ini?'lt':''}" data-a="iniV" data-i="${v.i}">${v.ini?'Início: '+esc(hBR(v.ini)):'Iniciar agora'}</button><button class="btn ${v.fim?'lt':'nv'}" data-a="fimV" data-i="${v.i}">${v.fim?'Fim: '+esc(hBR(v.fim)):'Encerrar agora'}</button></div>
 ${ok(v.dur)?`<p class="mut" style="margin:8px 0 0">Duração ${f(v.dur,1)} h${ok(v.kgh)?' · '+f(v.kgh)+' kg/h':''}${ok(v.gram)?' · '+f(v.gram,2)+' g':''}</p>`:''}</div>`}
function mineH(r){const mine=r.cx.filter(x=>x.viv===S.ui.viv);if(!mine.length)return'';
 return`<div style="margin-top:12px">${mine.slice().reverse().map(x=>`<div class="row" style="border-bottom:1px solid var(--line);padding:8px 0"><span><b>${f(x.nn)} caixas</b> <span class="mut">${x.t?esc(hm(x.t)):''}${x.bio?' · '+esc(bioNome(x.bio)):''}${x.pos?' · no mapa':''}</span></span><button class="x" data-a="del" data-l="cx" data-i="${x.i}" style="flex:none">Apagar</button></div>`).join('')}</div>`}
function todasH(r){if(!r.cx.length)return'<p class="mut">Nenhum lançamento ainda.</p>';
 return r.cx.map(c=>`<div class="it" style="padding:10px"><div class="g3" style="grid-template-columns:1.2fr .8fr 1fr;align-items:end"><label>Viveiro<select data-k="cx.${c.i}.viv">${S.viv.map(v=>`<option value="${esc(v.viv)}" ${c.viv===v.viv?'selected':''}>${esc(v.viv.trim())}</option>`).join('')}${S.viv.some(v=>v.viv===c.viv)?'':`<option selected value="${esc(c.viv)}">${esc(c.viv)}</option>`}</select></label><label>Caixas<input data-k="cx.${c.i}.n" inputmode="numeric" value="${esc(S.cx[c.i].n)}"></label><label>Biometria<select data-k="cx.${c.i}.bio">${bioOpt(c.bio)}</select></label></div>
 <div class="row" style="margin-top:6px;justify-content:space-between"><span class="mut">${c.t?esc(new Date(c.t).toLocaleString('pt-BR')):''}${c.pos?' · posição '+esc(posTxt(c.pos)):''}</span><button class="x" data-a="del" data-l="cx" data-i="${c.i}" style="flex:none">Apagar</button></div></div>`).join('')}
const posTxt=p=>{const[a,b]=String(p).split(',').map(Number);return`fileira ${a+1}, pilha ${b+1}`};
function mapaH(r){if(!r.cap)return'';let h=`<div class="cam"><div class="lb">▲ CABINE</div><div class="gr" style="grid-template-columns:repeat(${r.col},1fr)">`;
 for(let i=0;i<r.fil;i++)for(let j=0;j<r.col;j++){const p=i+','+j,cs=r.cx.filter(c=>c.pos===p);const n=cs.reduce((s,c)=>s+c.nn,0);
  h+=cs.length?`<button class="cel f" style="background:${corViv(cs[0].viv)}" data-a="cel" data-v="${p}" aria-label="${esc(posTxt(p))}: ${n} caixas ${esc(cs[0].viv)}"><span>${esc(cs[0].viv.trim())}</span><small>${f(n)} cx${cs[0].bio?' · '+esc(bioNome(cs[0].bio)):''}</small></button>`:`<button class="cel" data-a="cel" data-v="${p}" aria-label="${esc(posTxt(p))} vazia">${i+1}.${j+1}</button>`}
 h+=`</div><div class="lb" style="padding:6px 0 2px">▼ PORTA</div></div><div class="lg">${r.viv.filter(v=>r.cx.some(c=>c.pos&&c.viv===v.viv)).map(v=>`<span><i style="background:${corViv(v.viv)}"></i>${esc(v.viv.trim())} · ${f(r.cx.filter(c=>c.pos&&c.viv===v.viv).reduce((s,c)=>s+c.nn,0))} cx</span>`).join('')}</div>`;
 const fora=r.cx.filter(c=>c.pos&&(()=>{const[a,b]=c.pos.split(',').map(Number);return a>=r.fil||b>=r.col})());if(fora.length)h+=`<div class="al w">${f(fora.reduce((s,c)=>s+c.nn,0))} caixas estão em posições fora do mapa atual (as medidas foram reduzidas).</div>`;return h}
function resVivH(r){if(!r.viv.length)return'<p class="mut">Nenhum viveiro no plano.</p>';
 return r.viv.map(v=>`<div class="it"><div class="ith"><b>${v.i+1}. ${esc(v.viv.trim())}</b><span class="badge">${f(v.kg)} kg</span></div><dl class="kv">${[['Caixas',f(v.cxs)],['Previsão',v.prev>0?f(v.prev)+' kg (saiu '+f(v.pct,0)+'%)':'—'],['Gramatura',ok(v.gram)?f(v.gram,2)+' g ('+v.nBio+' biom.)':'—'],['Início',v.ini?dtBR(v.ini):'—'],['Fim',v.fim?dtBR(v.fim):'—'],['Duração',ok(v.dur)?f(v.dur,1)+' h'+(ok(v.kgh)?' · '+f(v.kgh)+' kg/h':''):'—'],['Produtividade',ok(v.area)&&v.area>0&&ok(v.kgBru)&&v.cxs>0?f(v.kgBru/v.area)+' kg/ha':'—']].map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></div>`).join('')}
function concL(r){return[['Cliente',S.cliente||'—'],['Destino',S.destino||'—'],['Caminhão',[S.placa,S.motorista].filter(Boolean).join(' · ')||'—'],['Caixas previstas / vieram',`${S.cxPrev||'—'} / ${S.cxVieram||'—'}`],['Caixas cheias',f(r.cheias)],['Faltam',ok(r.faltam)?(r.faltam>0?f(r.faltam):'carga fechada'):'—'],['Kg por caixa',f(r.cxKg,2)+(r.sobKg>0?' + '+f(r.sobKg,2)+' sobrepeso':'')],
 ['Kg faturados',ok(r.kgLiq)?f(r.kgLiq):'—'],['Kg saindo do viveiro',ok(r.kgBru)?f(r.kgBru):'—'],['Previsão',ok(r.prevTot)?f(r.prevTot)+' kg':'—'],['Saiu do viveiro vs previsão',ok(r.pctPrev)?pct(r.pctPrev,0):'—'],
 ['Gramatura negociada',r.gramNeg>0?f(r.gramNeg,2)+' g':'—'],['Gramatura apurada',ok(r.gram)?f(r.gram,2)+' g ('+(r.modo==='porbio'?'ponderada':'média simples')+', '+r.nBio+' biom.)':'—'],['Diferença',ok(r.difGram)?(r.difGram>=0?'+':'')+pct(r.difGram):'—'],['Camarões/kg',ok(r.pk)?f(r.pk,0):'—'],['Nº estimado de camarões',ok(r.pecas)?f(r.pecas):'—'],
 ['Metabissulfito',S.meta?(S.meta+(S.metaObs?' · '+S.metaObs:'')):'—'],['Preço',ok(r.preco)?brl(r.preco)+'/kg':'—'],['Valor da carga',brl(r.valor)],['Equipe',r.eqTot>0?`${brl(r.eqTot)} (${f(r.eqN,r.eqN%1?1:0)})`:'—'],['Equipe por kg',ok(r.eqKg)?brl(r.eqKg):'—'],
 ['Início / fim',ok(r.ini)?hm(r.ini)+(ok(r.fim)?' – '+hm(r.fim)+' ('+f(r.durTot,1)+' h)':' – em andamento'):'—'],['Local',S.local?fmtLoc(S.local):'—']]}
function mareTxt(){const d=mareDia(S.data);return d?d.ex.map(e=>`${e.tipo} ${hm(e.t)} ${f(e.h,2)} m`).join(' · '):(S.mareTxt||'')}
function textoResumo(){const r=C();let t=`*Despesca ${dBR(S.data)}${S.hora?' '+S.hora:''}*\n${[S.fazenda,S.cliente,S.destino].filter(Boolean).join(' · ')}\n\n`;
 t+=`Caixas: ${f(r.cheias)} cheias${ok(r.alvo)?' de '+f(r.alvo):''} × ${f(r.cxKg,2)} kg = *${f(r.kgLiq)} kg*${r.sobKg>0?' (+'+f(r.sobKg,2)+' kg/cx de sobrepeso)':''}\nGramatura: ${ok(r.gram)?f(r.gram,2)+' g':'—'} (negociada ${r.gramNeg>0?f(r.gramNeg,2)+' g':'—'}) · ${ok(r.pk)?f(r.pk,0)+'/kg':''}\nMetabissulfito: ${S.meta||'—'}\n\n`;
 r.viv.forEach(v=>{t+=`${v.i+1}. *${v.viv.trim()}*: ${f(v.cxs)} cx = ${f(v.kg)} kg${v.prev>0?' ('+f(v.pct,0)+'% da previsão)':''}${v.ini?' · '+hBR(v.ini)+(v.fim?'–'+hBR(v.fim):''):''}${ok(v.gram)?' · '+f(v.gram,2)+' g':''}\n`});
 const m=mareTxt();if(m)t+=`\nMaré: ${m}`;if(r.eqTot>0)t+=`\nEquipe: ${brl(r.eqTot)}`;if(ok(r.valor))t+=`\nValor: ${brl(r.valor)}`;if(r.al.length)t+='\n\nAlertas:\n'+r.al.map(a=>'• '+a[1]).join('\n');return t}
async function fotosDe(p){const o={};for(const b of p.bio||[])for(const id of b.fotos||[]){const d=await fotoGet(id);if(d)o[id]=d}return o}
async function pacote(){const r=C();return{app:'despesca-offline',versao:1,exportado:iso(),aparelho:DEV,despesca:S,fotos:await fotosDe(S),
 resumo:{caixas:r.cheias,kgFaturados:r.kgLiq,kgBruto:r.kgBru,gramatura:ok(r.gram)?+r.gram.toFixed(3):null,modoBiometria:r.modo,valor:ok(r.valor)?+r.valor.toFixed(2):null,equipe:+r.eqTot.toFixed(2),viveiros:r.viv.map(v=>({viveiro:v.viv,ordem:v.i+1,caixas:v.cxs,kg:v.kg,previsaoKg:v.prev||null,inicio:v.ini||null,fim:v.fim||null,gramatura:ok(v.gram)?+v.gram.toFixed(3):null}))}}}
