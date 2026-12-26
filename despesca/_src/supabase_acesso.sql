-- Acesso por código de uso único preso ao celular e ao e-mail (Povoamento e Despesca)
-- O celular guarda uma chave que não pode ser exportada; toda chamada vai assinada (HMAC) e só vale uma vez.
create table if not exists public.acessos(id uuid primary key default gen_random_uuid(), email text not null, nome text, adm boolean not null default false, apps text[] not null, codigo_hash text unique, codigo_ate timestamptz, criado_por text, criado_em timestamptz not null default now(), revogado_em timestamptz);
create table if not exists public.acesso_aparelhos(id uuid primary key default gen_random_uuid(), acesso uuid not null references public.acessos(id), app text not null, chave bytea not null, modelo text, tela text, ativado_em timestamptz not null default now(), ultimo_uso timestamptz, unique(acesso,app));
create table if not exists public.acesso_nonces(aparelho uuid not null, nonce text not null, em timestamptz not null default now(), primary key(aparelho,nonce));
create index if not exists acesso_nonces_em on public.acesso_nonces(em);
create table if not exists public.acesso_log(seq bigserial primary key, em timestamptz not null default now(), evento text not null, email text, app text, aparelho uuid, det text);
alter table public.acessos enable row level security;
alter table public.acesso_aparelhos enable row level security;
alter table public.acesso_nonces enable row level security;
alter table public.acesso_log enable row level security;
revoke all on public.acessos, public.acesso_aparelhos, public.acesso_nonces, public.acesso_log from public, anon, authenticated;

create or replace function public._cod_norm(p text) returns text language sql immutable set search_path=public as $$ select regexp_replace(upper(coalesce(p,'')),'[^A-Z0-9]','','g') $$;
create or replace function public._cod_hash(p text) returns text language sql immutable set search_path=public,extensions as $$ select encode(digest('mp-acesso:'||_cod_norm(p),'sha256'),'hex') $$;

-- cria um acesso e devolve o código (só aparece esta vez; no banco fica apenas o hash). 12 letras/números = 60 bits. Não vence sozinho (pedido do Alexandre em 24/12/2026): vale até o administrador bloquear
create or replace function public._acesso_novo(p_email text, p_nome text, p_apps text[], p_adm boolean, p_por text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare b bytea:=gen_random_bytes(12); alf text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text:=''; i int;
begin
  for i in 0..11 loop c:=c||substr(alf,(get_byte(b,i)%32)+1,1); if i in (3,7) then c:=c||'-'; end if; end loop;
  insert into acessos(email,nome,adm,apps,codigo_hash,codigo_ate,criado_por) values (lower(trim(p_email)),left(trim(p_nome),60),p_adm,p_apps,_cod_hash(c),now()+interval '100 years',p_por);
  insert into acesso_log(evento,email,det) values ('codigo criado',lower(trim(p_email)),'por '||p_por);
  return c;
end $$;

-- ativa o aparelho: código + e-mail certos, dentro do prazo, uma única vez por app
create or replace function public.acesso_ativar(p_app text, p_codigo text, p_email text, p_chave text, p_modelo text, p_tela text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a acessos; ap uuid; o acesso_aparelhos;
begin
  if p_app not in ('pov','desp') or p_chave !~ '^[0-9a-f]{64}$' or length(coalesce(p_codigo,''))>40 or length(coalesce(p_email,''))>200 then return jsonb_build_object('erro','invalido'); end if;
  select * into a from acessos where codigo_hash=_cod_hash(p_codigo) for update;
  if not found or a.email<>lower(trim(p_email)) or a.revogado_em is not null or not (p_app=any(a.apps)) then
    if (select count(*) from acesso_log where evento='codigo recusado' and em>now()-interval '1 hour')<200 then
      insert into acesso_log(evento,email,app,det) values ('codigo recusado',left(lower(trim(p_email)),200),p_app,left(p_modelo,80)); end if;
    return jsonb_build_object('erro','invalido');
  end if;
  if exists(select 1 from acesso_aparelhos where acesso=a.id and app=p_app) then
    insert into acesso_log(evento,email,app,det) values ('codigo ja usado',a.email,p_app,left(p_modelo,80)); return jsonb_build_object('erro','usado'); end if;
  if a.codigo_ate<now() then return jsonb_build_object('erro','vencido'); end if;
  select * into o from acesso_aparelhos where acesso=a.id limit 1;
  if found and (split_part(coalesce(o.modelo,''),' ',1)<>split_part(coalesce(p_modelo,''),' ',1) or coalesce(o.tela,'')<>coalesce(p_tela,'')) then
    insert into acesso_log(evento,email,app,det) values ('outro aparelho',a.email,p_app,left(p_modelo,80)); return jsonb_build_object('erro','outro'); end if;
  insert into acesso_aparelhos(acesso,app,chave,modelo,tela,ultimo_uso) values (a.id,p_app,decode(p_chave,'hex'),left(p_modelo,80),left(p_tela,40),now()) returning id into ap;
  insert into acesso_log(evento,email,app,aparelho,det) values ('ativado',a.email,p_app,ap,left(p_modelo,80));
  return jsonb_build_object('ap',ap,'email',a.email,'nome',a.nome,'adm',a.adm);
end $$;

-- as funções antigas continuam conferindo o acesso, mas agora só aceitam quem passou pela porta única (api)
create or replace function public._sync_ok(p_codigo text, p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(current_setting('mp.acesso',true),'')<>'' and current_setting('mp.acesso',true)=lower(trim(p_email)) $$;

create or replace function public._acesso_adm(p_fn text, b jsonb, p_eu acessos) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c text; ps text[]; n int;
begin
  if not p_eu.adm then return jsonb_build_object('erro','negado'); end if;
  if p_fn='acesso_criar' then
    if coalesce(b->>'email','') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or length(b->>'email')>200 then return jsonb_build_object('erro','email'); end if;
    select array_agg(distinct x) into ps from jsonb_array_elements_text(b->'apps') x where x in ('pov','desp');
    if ps is null then return jsonb_build_object('erro','apps'); end if;
    c:=_acesso_novo(b->>'email',b->>'nome',ps,lower(trim(b->>'email'))=p_eu.email,p_eu.email);
    return jsonb_build_object('codigo',c,'email',lower(trim(b->>'email')),'horas',72);
  elsif p_fn='acesso_bloquear' then
    if (b->>'id')::uuid=p_eu.id then return jsonb_build_object('erro','proprio'); end if;
    update acessos set revogado_em=now() where id=(b->>'id')::uuid and revogado_em is null; get diagnostics n=row_count;
    if n>0 then insert into acesso_log(evento,email,det) select 'bloqueado',email,'por '||p_eu.email from acessos where id=(b->>'id')::uuid; end if;
    return jsonb_build_object('ok',n>0);
  end if;
  return jsonb_build_object('envio',exists(select 1 from app_segredos where k='mail_url' and v<>''),'itens',(select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'email',a.email,'nome',a.nome,'adm',a.adm,'apps',a.apps,'eu',a.id=p_eu.id,'bloqueado',a.revogado_em,'ate',a.codigo_ate,'criado',a.criado_em,
      'aparelhos',(select coalesce(jsonb_agg(jsonb_build_object('app',d.app,'modelo',d.modelo,'ativado',d.ativado_em,'uso',d.ultimo_uso)),'[]'::jsonb) from acesso_aparelhos d where d.acesso=a.id)) order by a.revogado_em is not null,a.criado_em desc),'[]'::jsonb) from acessos a),
    'log',(select coalesce(jsonb_agg(to_jsonb(l)),'[]'::jsonb) from (select em,evento,email,app,det from acesso_log order by seq desc limit 30) l));
end $$;

-- PORTA ÚNICA: assinatura do aparelho + hora + número de uso único. O e-mail vem do banco, nunca do que o celular diz
create or replace function public.api(p_ap uuid, p_ts bigint, p_nonce text, p_sig text, p_fn text, p_body text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare d acesso_aparelhos; a acessos; b jsonb; e text; r jsonb; ag bigint:=(extract(epoch from now())*1000)::bigint; esp bytea;
begin
  select * into d from acesso_aparelhos where id=p_ap;
  if not found or p_nonce is null or p_nonce !~ '^[0-9a-f]{32}$' or p_sig is null or p_sig !~ '^[0-9a-f]{64}$' then return jsonb_build_object('erro','negado'); end if;
  esp:=hmac(convert_to(p_ap::text||'|'||p_ts::text||'|'||p_nonce||'|'||p_fn||'|'||encode(digest(convert_to(p_body,'UTF8'),'sha256'),'hex'),'UTF8'),d.chave,'sha256');
  if esp is null or digest(esp,'sha256') is distinct from digest(decode(p_sig,'hex'),'sha256') then return jsonb_build_object('erro','negado'); end if;
  select * into a from acessos where id=d.acesso;
  if a.revogado_em is not null then return jsonb_build_object('erro','revogado'); end if;
  if abs(ag-p_ts)>300000 then return jsonb_build_object('erro','relogio','agora',ag); end if;
  delete from acesso_nonces where em<now()-interval '20 minutes';
  insert into acesso_nonces(aparelho,nonce) values (p_ap,p_nonce) on conflict do nothing;
  if not found then return jsonb_build_object('erro','repetido'); end if;
  update acesso_aparelhos set ultimo_uso=now() where id=p_ap and (ultimo_uso is null or ultimo_uso<now()-interval '1 minute');
  b:=p_body::jsonb; e:=a.email; perform set_config('mp.acesso',e,true);
  if p_fn='eu' then r:=jsonb_build_object('email',e,'nome',a.nome,'adm',a.adm);
  elsif p_fn in ('acesso_lista','acesso_criar','acesso_bloquear') then r:=_acesso_adm(p_fn,b,a);
  elsif p_fn='cad_sync' then r:=cad_sync(e,d.app,a.adm,coalesce((b->>'p_base')::bigint,0),nullif(b->'p_dados','null'::jsonb));
  elsif d.app='pov' and p_fn='sync_listar' then r:=to_jsonb(sync_listar(''::text,e,(b->>'p_desde')::timestamptz,b->>'p_dev',b->'p_info'));
  elsif d.app='pov' and p_fn='sync_salvar' then r:=to_jsonb(sync_salvar(''::text,e,b->>'p_dev',b->'p_itens'));
  elsif d.app='desp' and p_fn='desp_listar' then r:=desp_listar('',e,(b->>'p_desde')::timestamptz,b->>'p_dev',b->'p_info');
  elsif d.app='desp' and p_fn='desp_salvar' then r:=desp_salvar('',e,b->>'p_dev',b->'p_itens');
  elsif d.app='desp' and p_fn='desp_foto_salvar' then r:=desp_foto_salvar('',e,b->>'p_id',b->>'p_desp',b->>'p_dados');
  elsif d.app='desp' and p_fn='desp_foto_obter' then r:=desp_foto_obter('',e,b->>'p_id');
  elsif d.app='desp' and p_fn='desp_painel_sync' then r:=desp_painel_sync('',e,nullif(b->'p_dados','null'::jsonb));
  elsif d.app='desp' and p_fn='desp_fin_entrar' then r:=desp_fin_entrar('',e,b->>'p_chave');
  elsif d.app='desp' and p_fn='desp_valores_sync' then r:=desp_valores_sync('',e,b->>'p_chave',b->'p_itens');
  else perform set_config('mp.acesso','',true); return jsonb_build_object('erro','negado'); end if;
  perform set_config('mp.acesso','',true);
  return jsonb_build_object('ok',true,'r',r);
end $$;

-- fecha todas as portas antigas: só ficam públicas "acesso_ativar", "api" e as duas do código por e-mail (supabase_email.sql)
do $$ declare f record; begin
  if exists(select 1 from pg_proc where pronamespace='public'::regnamespace and proname in ('sync_listar','sync_salvar') and position('_sync_ok(' in prosrc)=0) then raise exception 'sync_* sem conferencia de acesso'; end if;
  for f in select p.oid::regprocedure::text s, p.proname from pg_proc p where p.pronamespace='public'::regnamespace and p.prokind='f' and p.prorettype<>'event_trigger'::regtype loop
    execute 'revoke all on function '||f.s||' from public, anon, authenticated';
    if f.proname in ('api','acesso_ativar','acesso_pedir','acesso_mail') then execute 'grant execute on function '||f.s||' to anon'; end if;
  end loop; end $$;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
