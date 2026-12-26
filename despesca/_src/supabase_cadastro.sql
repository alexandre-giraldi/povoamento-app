-- Cadastro da fazenda (fazendas + viveiros) no banco: desce sozinho para todo aparelho liberado, nos dois apps.
-- Só o administrador publica. Cada versão fica guardada no histórico (nada some). Rodar antes do supabase_acesso.sql (que abre a porta "cad_sync" na função api).
create table if not exists public.app_cadastro(id int primary key default 1 check (id=1), v bigint not null default 1, dados jsonb not null, por_email text, em timestamptz not null default now());
create table if not exists public.app_cadastro_hist(seq bigserial primary key, v bigint not null, dados jsonb not null, por_email text, app text, em timestamptz not null default now());
alter table public.app_cadastro enable row level security;
alter table public.app_cadastro_hist enable row level security;
revoke all on public.app_cadastro, public.app_cadastro_hist from anon, authenticated;

create or replace function public.cad_sync(p_email text, p_app text, p_adm boolean, p_base bigint default 0, p_dados jsonb default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c app_cadastro; rec boolean:=false;
begin
  if not _sync_ok('',p_email) then raise exception 'acesso negado' using errcode='42501'; end if;
  if p_dados is not null and coalesce(p_adm,false) then
    if jsonb_typeof(p_dados->'viv') is distinct from 'array' or jsonb_array_length(p_dados->'viv') not between 1 and 500 or length(p_dados::text)>200000 then raise exception 'cadastro invalido'; end if;
    perform pg_advisory_xact_lock(778801);
    select * into c from app_cadastro where id=1;
    if found and c.v is distinct from coalesce(p_base,0) then rec:=true;   -- outro aparelho publicou depois: este recebe, junta e manda de novo
    elsif found and c.dados=p_dados then null;                              -- igual ao que já está: não cria versão
    else
      insert into app_cadastro as t(id,v,dados,por_email,em) values (1,1,p_dados,lower(trim(p_email)),now())
        on conflict (id) do update set v=t.v+1,dados=excluded.dados,por_email=excluded.por_email,em=now();
      insert into app_cadastro_hist(v,dados,por_email,app) select v,dados,por_email,p_app from app_cadastro where id=1;
    end if;
  end if;
  select * into c from app_cadastro where id=1;
  if not found then return '{}'::jsonb; end if;
  return jsonb_build_object('v',c.v,'em',to_char(c.em at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'por',c.por_email,'dados',c.dados)
         || case when rec then jsonb_build_object('recusado',true) else '{}'::jsonb end;
end $$;
revoke all on function public.cad_sync(text,text,boolean,bigint,jsonb) from public, anon, authenticated;
