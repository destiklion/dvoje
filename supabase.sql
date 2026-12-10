-- «Двое»: синхронизация пары через Supabase.
-- Выполните этот код целиком в SQL Editor проекта Supabase.

create table if not exists public.couple_rooms (
  code text primary key,
  payload jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.couple_rooms enable row level security;

create or replace function public.couple_pull(p_code text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object('payload', payload, 'version', version)
  from public.couple_rooms
  where code = p_code;
$$;

create or replace function public.couple_push(p_code text, p_payload jsonb, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  new_version bigint;
begin
  insert into public.couple_rooms as r (code, payload, version, updated_at)
  values (p_code, p_payload, 1, now())
  on conflict (code) do update
    set payload = excluded.payload,
        version = r.version + 1,
        updated_at = now()
    where r.version = p_version
  returning r.version into new_version;

  return jsonb_build_object('version', coalesce(new_version, 0));
end;
$$;

revoke all on function public.couple_pull(text) from public;
revoke all on function public.couple_push(text, jsonb, bigint) from public;
grant execute on function public.couple_pull(text) to anon;
grant execute on function public.couple_push(text, jsonb, bigint) to anon;
