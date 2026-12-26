-- Código de acesso por e-mail (igual ao painel financeiro): a pessoa digita o e-mail cadastrado, recebe 6 números e libera o aparelho.
-- Só e-mail já cadastrado pelo administrador recebe código. Vale 15 minutos, 5 tentativas, 4 pedidos por hora.
-- O envio é feito por um script do Google do dono (endereço guardado em app_segredos, nunca no repositório). Sem esse endereço, tudo aqui fica
-- desligado e o app pede o código passado pelo administrador, como antes. Rodar depois do supabase_acesso.sql.
create extension if not exists pg_net;
create table if not exists public.app_segredos(k text primary key, v text not null);
create table if not exists public.acesso_pedidos(id uuid primary key default gen_random_uuid(), acesso uuid not null references public.acessos(id), app text not null,
  hash text not null, codigo text, modelo text, tela text, em timestamptz not null default now(), ate timestamptz not null, tentativas int not null default 0, enviado_em timestamptz, usado_em timestamptz);
create index if not exists acesso_pedidos_i on public.acesso_pedidos(acesso, app, em desc);
alter table public.app_segredos enable row level security;
alter table public.acesso_pedidos enable row level security;
revoke all on public.app_segredos, public.acesso_pedidos from anon, authenticated;

create or replace function public._ped_hash(p_acesso uuid, p_codigo text) returns text language sql immutable set search_path=public,extensions as $$
  select encode(digest('mp-pedido:'||p_acesso::text||':'||_cod_norm(p_codigo),'sha256'),'hex') $$;

-- 1) a pessoa pede o código. A resposta é sempre a mesma, exista ou não o cadastro (não revela quem está liberado)
create or replace function public.acesso_pedir(p_app text, p_email text, p_modelo text, p_tela text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare e text:=lower(trim(coalesce(p_email,''))); a acessos; o acesso_aparelhos; u text; c text; pid uuid; tem boolean;
begin
  if p_app not in ('pov','desp') or length(e)>200 or e !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then return jsonb_build_object('erro','invalido'); end if;
  select v into u from app_segredos where k='mail_url';
  if coalesce(u,'')='' then return jsonb_build_object('erro','sem_envio'); end if;
  select x.* into a from acessos x where x.email=e and x.revogado_em is null and p_app=any(x.apps)
    and not exists(select 1 from acesso_aparelhos d where d.acesso=x.id and d.app=p_app) order by x.criado_em desc limit 1;
  tem:=found;
  if tem then   -- mesmo e-mail em outro app: tem que ser o mesmo celular
    select * into o from acesso_aparelhos where acesso=a.id limit 1;
    if found and (split_part(coalesce(o.modelo,''),' ',1)<>split_part(coalesce(p_modelo,''),' ',1) or coalesce(o.tela,'')<>coalesce(p_tela,'')) then tem:=false; end if;
  end if;
  if not tem then
    if (select count(*) from acesso_log where evento='pedido recusado' and em>now()-interval '1 hour')<200 then
      insert into acesso_log(evento,email,app,det) values ('pedido recusado',e,p_app,left(coalesce(p_modelo,''),80)); end if;
    return jsonb_build_object('ok',true);
  end if;
  if (select count(*) from acesso_log where evento='codigo pedido' and email=e and em>now()-interval '1 hour')>=4 then return jsonb_build_object('erro','muitos'); end if;
  c:=lpad((('x'||encode(gen_random_bytes(4),'hex'))::bit(32)::bigint % 1000000)::text,6,'0');
  update acesso_pedidos set ate=least(ate,now()), codigo=null where acesso=a.id and app=p_app and usado_em is null;   -- o código anterior deixa de valer
  insert into acesso_pedidos(acesso,app,hash,codigo,modelo,tela,em,ate) values (a.id,p_app,_ped_hash(a.id,c),c,left(p_modelo,80),left(p_tela,40),clock_timestamp(),now()+interval '15 minutes') returning id into pid;
  insert into acesso_log(evento,email,app,det) values ('codigo pedido',e,p_app,left(coalesce(p_modelo,''),80));
  perform net.http_post(url:=u, body:=jsonb_build_object('id',pid), headers:='{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds:=30000);
  return jsonb_build_object('ok',true);
end $$;

-- 2) o script de envio vem buscar o código, uma única vez, até 3 minutos depois do pedido. O número do pedido só o banco e o script conhecem
create or replace function public.acesso_mail(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare pd acesso_pedidos; a acessos;
begin
  update acesso_pedidos set enviado_em=now() where id=p_id and enviado_em is null and usado_em is null and codigo is not null and ate>now() and em>now()-interval '3 minutes' returning * into pd;
  if not found then return '{}'::jsonb; end if;
  select * into a from acessos where id=pd.acesso;
  update acesso_pedidos set codigo=null where id=pd.id;
  insert into acesso_log(evento,email,app,det) values ('codigo enviado',a.email,pd.app,'por e-mail');
  return jsonb_build_object('para',a.email,'nome',a.nome,'codigo',pd.codigo,'app',pd.app);
end $$;

-- 3) ativa o aparelho: aceita o código passado pelo administrador (como antes) ou o código pedido por e-mail
create or replace function public.acesso_ativar(p_app text, p_codigo text, p_email text, p_chave text, p_modelo text, p_tela text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a acessos; ap uuid; o acesso_aparelhos; pd acesso_pedidos; e text:=lower(trim(coalesce(p_email,''))); via boolean:=false; tem boolean; err text;
begin
  if p_app not in ('pov','desp') or p_chave !~ '^[0-9a-f]{64}$' or length(coalesce(p_codigo,''))>40 or length(coalesce(p_email,''))>200 then return jsonb_build_object('erro','invalido'); end if;
  select * into a from acessos where codigo_hash=_cod_hash(p_codigo) for update;
  if not found or a.email<>e or a.revogado_em is not null or not (p_app=any(a.apps)) then
    select p.* into pd from acesso_pedidos p join acessos x on x.id=p.acesso
      where x.email=e and x.revogado_em is null and p.app=p_app and p.usado_em is null order by p.em desc limit 1 for update of p;
    tem:=found;
    if tem and pd.tentativas<5 and pd.ate>=now() and pd.hash=_ped_hash(pd.acesso,p_codigo) then
      select * into a from acessos where id=pd.acesso for update; via:=true;
    else
      err:='invalido';
      if tem and pd.tentativas>=5 then err:='tentativas';
      elsif tem and pd.ate<now() then err:='vencido';
      elsif tem then
        update acesso_pedidos set tentativas=tentativas+1, ate=case when tentativas+1>=5 then now() else ate end where id=pd.id;
        if pd.tentativas+1>=5 then err:='tentativas'; end if;
      end if;
      if (select count(*) from acesso_log where evento='codigo recusado' and em>now()-interval '1 hour')<200 then
        insert into acesso_log(evento,email,app,det) values ('codigo recusado',left(e,200),p_app,left(p_modelo,80)); end if;
      return jsonb_build_object('erro',err);
    end if;
  end if;
  if exists(select 1 from acesso_aparelhos where acesso=a.id and app=p_app) then
    insert into acesso_log(evento,email,app,det) values ('codigo ja usado',a.email,p_app,left(p_modelo,80)); return jsonb_build_object('erro','usado'); end if;
  if not via and a.codigo_ate<now() then return jsonb_build_object('erro','vencido'); end if;
  select * into o from acesso_aparelhos where acesso=a.id limit 1;
  if found and (split_part(coalesce(o.modelo,''),' ',1)<>split_part(coalesce(p_modelo,''),' ',1) or coalesce(o.tela,'')<>coalesce(p_tela,'')) then
    insert into acesso_log(evento,email,app,det) values ('outro aparelho',a.email,p_app,left(p_modelo,80)); return jsonb_build_object('erro','outro'); end if;
  insert into acesso_aparelhos(acesso,app,chave,modelo,tela,ultimo_uso) values (a.id,p_app,decode(p_chave,'hex'),left(p_modelo,80),left(p_tela,40),now()) returning id into ap;
  if via then update acesso_pedidos set usado_em=now(), codigo=null where id=pd.id; end if;
  insert into acesso_log(evento,email,app,aparelho,det) values ('ativado',a.email,p_app,ap,left(p_modelo,80)||case when via then ' · código por e-mail' else '' end);
  return jsonb_build_object('ap',ap,'email',a.email,'nome',a.nome,'adm',a.adm);
end $$;

revoke all on function public._ped_hash(uuid,text), public.acesso_pedir(text,text,text,text), public.acesso_mail(uuid) from public, anon, authenticated;
grant execute on function public.acesso_pedir(text,text,text,text), public.acesso_mail(uuid), public.acesso_ativar(text,text,text,text,text,text) to anon;
