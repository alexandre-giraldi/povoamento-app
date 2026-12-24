-- Despesca v6: valores (preço) só para usuários definidos + retrato do painel do Meu Pescado compartilhado
create table if not exists public.desp_fin_users(email text primary key, hash text, adm boolean not null default false, falhas int not null default 0, bloq_ate timestamptz, criado_em timestamptz not null default now());
create table if not exists public.desp_valores(id text primary key, preco text, alt text, por_email text, atualizado_em timestamptz not null default now());
create table if not exists public.desp_valores_hist(seq bigserial primary key, id text not null, preco text, alt text, por_email text, salvo_em timestamptz not null default now());
create table if not exists public.desp_painel(id int primary key default 1 check (id=1), dados jsonb not null, por_email text, em timestamptz not null default now());
alter table public.desp_fin_users enable row level security;
alter table public.desp_valores enable row level security;
alter table public.desp_valores_hist enable row level security;
alter table public.desp_painel enable row level security;
revoke all on public.desp_fin_users, public.desp_valores, public.desp_valores_hist, public.desp_painel from anon, authenticated;
insert into public.desp_fin_users(email,adm) values ('giraldi.maricanes@gmail.com',true) on conflict (email) do nothing;
-- preços digitados nas versões antigas vão para a tabela protegida (o histórico original não é tocado)
insert into public.desp_valores(id,preco,alt,por_email) select id,dados->>'preco',coalesce(alt,''),por_email from public.despescas where coalesce(dados->>'preco','')<>'' on conflict (id) do nothing;

-- confere e-mail + senha de valores. Devolve ok | sem_acesso | sem_senha | errada | bloqueado
create or replace function public._desp_fin(p_email text, p_chave text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare u desp_fin_users;
begin
  select * into u from desp_fin_users where email=lower(trim(p_email)) for update;
  if not found then return 'sem_acesso'; end if;
  if u.bloq_ate is not null and u.bloq_ate>now() then return 'bloqueado'; end if;
  if u.hash is null then return 'sem_senha'; end if;
  if u.hash=crypt(coalesce(p_chave,''),u.hash) then
    if u.falhas>0 then update desp_fin_users set falhas=0,bloq_ate=null where email=u.email; end if;
    return 'ok';
  end if;
  update desp_fin_users set falhas=case when u.falhas>=7 then 0 else u.falhas+1 end, bloq_ate=case when u.falhas>=7 then now()+interval '15 minutes' end where email=u.email;
  return 'errada';
end $$;
revoke all on function public._desp_fin(text,text) from public, anon, authenticated;

create or replace function public.desp_fin_entrar(p_codigo text, p_email text, p_chave text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text; em text:=lower(trim(p_email)); nova boolean:=false;
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  st:=_desp_fin(em,p_chave);
  if st='sem_senha' then
    if length(coalesce(p_chave,''))<6 or length(p_chave)>60 then return jsonb_build_object('st','curta'); end if;
    update desp_fin_users set hash=crypt(p_chave,gen_salt('bf',9)),falhas=0,bloq_ate=null where email=em and hash is null;
    if not found then return jsonb_build_object('st','errada'); end if;
    st:='ok'; nova:=true;
  end if;
  return jsonb_build_object('st',st,'nova',nova,'adm',st='ok' and coalesce((select adm from desp_fin_users where email=em),false));
end $$;

create or replace function public.desp_valores_sync(p_codigo text, p_email text, p_chave text, p_itens jsonb default '[]'::jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text; it jsonb; em text:=lower(trim(p_email));
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  st:=_desp_fin(em,p_chave); if st<>'ok' then return jsonb_build_object('st',st); end if;
  if jsonb_typeof(p_itens)<>'array' or jsonb_array_length(p_itens)>200 then raise exception 'lote invalido'; end if;
  for it in select * from jsonb_array_elements(p_itens) loop
    if coalesce(it->>'id','')='' then continue; end if;
    insert into desp_valores_hist(id,preco,alt,por_email) values (it->>'id',left(it->>'preco',20),it->>'alt',em);
    insert into desp_valores as v(id,preco,alt,por_email) values (it->>'id',left(it->>'preco',20),it->>'alt',em)
    on conflict (id) do update set preco=excluded.preco,alt=excluded.alt,por_email=excluded.por_email,atualizado_em=now() where coalesce(v.alt,'')<=coalesce(excluded.alt,'');
  end loop;
  return jsonb_build_object('st','ok','adm',(select adm from desp_fin_users where email=em),
    'itens',coalesce((select jsonb_agg(jsonb_build_object('id',id,'preco',preco,'alt',alt)) from desp_valores),'[]'::jsonb));
end $$;

-- só o administrador: lê e define quem vê valores (p_emails null = só lê). Tirar e pôr de novo zera a senha da pessoa.
create or replace function public.desp_fin_lista(p_codigo text, p_email text, p_chave text, p_emails jsonb default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare st text; l text[];
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  st:=_desp_fin(p_email,p_chave); if st<>'ok' then return jsonb_build_object('st',st); end if;
  if not coalesce((select adm from desp_fin_users where email=lower(trim(p_email))),false) then return jsonb_build_object('st','sem_acesso'); end if;
  if p_emails is not null then
    if jsonb_typeof(p_emails)<>'array' or jsonb_array_length(p_emails)>50 then raise exception 'lista invalida'; end if;
    select coalesce(array_agg(distinct lower(trim(x))),'{}') into l from jsonb_array_elements_text(p_emails) x where trim(x) like '%_@_%';
    delete from desp_fin_users where not adm and not (email=any(l));
    insert into desp_fin_users(email) select unnest(l) on conflict (email) do nothing;
  end if;
  return jsonb_build_object('st','ok','itens',(select jsonb_agg(jsonb_build_object('email',u.email,'adm',u.adm,'senha',u.hash is not null,'cadastrado',exists(select 1 from app_emails a where lower(a.email)=u.email)) order by u.adm desc,u.email) from desp_fin_users u));
end $$;

-- retrato do painel (biomassa/biometria por viveiro, sem nenhum valor em R$): quem está conectado ao Meu Pescado publica, os outros leem
create or replace function public.desp_painel_sync(p_codigo text, p_email text, p_dados jsonb default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare t timestamptz;
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  if p_dados is not null then
    if jsonb_typeof(p_dados->'viv') is distinct from 'array' or jsonb_array_length(p_dados->'viv')=0 or length(p_dados::text)>200000 then raise exception 'painel invalido'; end if;
    t:=least((p_dados->>'t')::timestamptz,now());
    insert into desp_painel as p(id,dados,por_email,em) values (1,p_dados||jsonb_build_object('t',to_char(t at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),lower(trim(p_email)),t)
    on conflict (id) do update set dados=excluded.dados,por_email=excluded.por_email,em=excluded.em where p.em<=excluded.em;
  end if;
  return coalesce((select dados from desp_painel where id=1),'{}'::jsonb);
end $$;

-- o preço nunca mais entra nem sai junto com a despesca (celular em versão antiga: o valor vai para a tabela protegida)
create or replace function public.desp_salvar(p_codigo text, p_email text, p_dev text, p_itens jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare it jsonb; n int:=0; m int:=0; em text:=lower(trim(p_email));
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  if jsonb_typeof(p_itens)<>'array' or jsonb_array_length(p_itens)>100 then raise exception 'lote invalido'; end if;
  for it in select * from jsonb_array_elements(p_itens) loop
    if coalesce(it->>'id','')='' then continue; end if;
    if coalesce(it->>'preco','')<>'' then
      insert into desp_valores_hist(id,preco,alt,por_email) values (it->>'id',left(it->>'preco',20),it->>'alt',em);
      insert into desp_valores(id,preco,alt,por_email) values (it->>'id',left(it->>'preco',20),coalesce(it->>'alt',''),em) on conflict (id) do nothing;
    end if;
    it:=it-'preco';
    insert into despescas_hist(id,dados,por_email,por_dev) values (it->>'id',it,em,p_dev);
    n:=n+1;
    insert into despescas as p(id,dados,alt,excluido,por_email,por_dev,atualizado_em)
      values (it->>'id',it,it->>'alt',coalesce(it->>'excluido','')<>'',em,p_dev,now())
    on conflict (id) do update set dados=excluded.dados,alt=excluded.alt,excluido=excluded.excluido,
      por_email=excluded.por_email,por_dev=excluded.por_dev,atualizado_em=now()
      where coalesce(p.alt,'') <= coalesce(excluded.alt,'');
    if found then m:=m+1; end if;
  end loop;
  return jsonb_build_object('recebidos',n,'gravados',m,'em',now());
end $$;

create or replace function public.desp_listar(p_codigo text, p_email text, p_desde timestamptz default null, p_dev text default null, p_info jsonb default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  if coalesce(p_dev,'')<>'' then
    insert into app_dispositivos(dev,email,info) values (p_dev,lower(trim(p_email)),p_info)
    on conflict (dev) do update set email=excluded.email, ultimo=now(), vezes=app_dispositivos.vezes+1, info=coalesce(app_dispositivos.info,'{}'::jsonb)||coalesce(excluded.info,'{}'::jsonb);
  end if;
  return jsonb_build_object('agora',now(),'itens',coalesce((select jsonb_agg(dados-'preco') from despescas where p_desde is null or atualizado_em>p_desde),'[]'::jsonb));
end $$;

revoke all on function public.desp_fin_entrar(text,text,text), public.desp_valores_sync(text,text,text,jsonb), public.desp_fin_lista(text,text,text,jsonb), public.desp_painel_sync(text,text,jsonb) from public;
grant execute on function public.desp_fin_entrar(text,text,text), public.desp_valores_sync(text,text,text,jsonb), public.desp_fin_lista(text,text,text,jsonb), public.desp_painel_sync(text,text,jsonb) to anon, authenticated;
