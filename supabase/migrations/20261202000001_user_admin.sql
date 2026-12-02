-- Felhasználók admin menü: kötelező jelszócsere reset után, admin műveletek naplója, munkatárs-azonosítók.

alter table public.profiles add column if not exists must_change_password boolean not null default false;

-- Admin műveletek naplója (felhasználónév-csere, jelszó-reset). Csak a szerver (service role) írja és olvassa.
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  actor_name text,
  action text not null,
  target_id uuid,
  detail text
);
alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated;
create index if not exists admin_log_at_idx on public.admin_log (at desc);

-- Munkatársak azonosítói (bármely szerepkör). Csak a szerveroldali service role hívhatja.
create or replace function public.staff_user_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select distinct user_id from private.staff_roles;
$$;
revoke all on function public.staff_user_ids() from public, anon, authenticated;
grant execute on function public.staff_user_ids() to service_role;
