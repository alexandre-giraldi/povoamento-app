-- Despesca: tabelas e funções no mesmo projeto do Povoamento (reusa _sync_ok, app_emails, app_dispositivos)
create table if not exists public.despescas(id text primary key, dados jsonb not null, alt text, excluido boolean default false, por_email text, por_dev text, atualizado_em timestamptz not null default now());
create table if not exists public.despescas_hist(seq bigserial primary key, id text not null, dados jsonb not null, por_email text, por_dev text, salvo_em timestamptz not null default now());
create table if not exists public.despesca_fotos(id text primary key, desp text, dados text not null, por_email text, criado_em timestamptz not null default now());
create index if not exists despescas_atual_idx on public.despescas(atualizado_em);
create index if not exists despescas_hist_id_idx on public.despescas_hist(id, salvo_em);
alter table public.despescas enable row level security;
alter table public.despescas_hist enable row level security;
alter table public.despesca_fotos enable row level security;
revoke all on public.despescas, public.despescas_hist, public.despesca_fotos from anon, authenticated;

create or replace function public.desp_salvar(p_codigo text, p_email text, p_dev text, p_itens jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare it jsonb; n int:=0; m int:=0; em text:=lower(trim(p_email));
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  if jsonb_typeof(p_itens)<>'array' or jsonb_array_length(p_itens)>100 then raise exception 'lote invalido'; end if;
  for it in select * from jsonb_array_elements(p_itens) loop
    if coalesce(it->>'id','')='' then continue; end if;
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
  return jsonb_build_object('agora',now(),'itens',coalesce((select jsonb_agg(dados) from despescas where p_desde is null or atualizado_em>p_desde),'[]'::jsonb));
end $$;

create or replace function public.desp_foto_salvar(p_codigo text, p_email text, p_id text, p_desp text, p_dados text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  if coalesce(p_id,'')='' or p_dados is null or length(p_dados)>1500000 or left(p_dados,11)<>'data:image/' then raise exception 'foto invalida'; end if;
  insert into despesca_fotos(id,desp,dados,por_email) values (p_id,p_desp,p_dados,lower(trim(p_email))) on conflict (id) do nothing; -- foto nunca é alterada nem apagada
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.desp_foto_obter(p_codigo text, p_email text, p_id text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not _sync_ok(p_codigo,p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  return coalesce((select jsonb_build_object('dados',dados,'desp',desp) from despesca_fotos where id=p_id),'{}'::jsonb);
end $$;

revoke all on function public.desp_salvar(text,text,text,jsonb), public.desp_listar(text,text,timestamptz,text,jsonb), public.desp_foto_salvar(text,text,text,text,text), public.desp_foto_obter(text,text,text) from public;
grant execute on function public.desp_salvar(text,text,text,jsonb), public.desp_listar(text,text,timestamptz,text,jsonb), public.desp_foto_salvar(text,text,text,text,text), public.desp_foto_obter(text,text,text) to anon, authenticated;
