-- Execute once in the SQL editor of your Supabase project.
create table if not exists public.cvault_workspaces (
 user_id uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.cvault_workspaces enable row level security;
drop policy if exists own_workspace on public.cvault_workspaces;
create policy own_workspace on public.cvault_workspaces for all to authenticated
 using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
revoke all on public.cvault_workspaces from anon;
grant select,insert,update,delete on public.cvault_workspaces to authenticated;
-- Durable per-user AI quota, enforced only via service role.
create table if not exists public.cvault_ai_quota (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 uses integer not null default 0,
 primary key(user_id,day)
);
alter table public.cvault_ai_quota enable row level security;
revoke all on public.cvault_ai_quota from anon,authenticated;
create or replace function public.cvault_claim_ai(p_user uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare n integer;
begin
 insert into public.cvault_ai_quota(user_id,day,uses) values(p_user,current_date,1)
 on conflict (user_id,day) do update set uses=cvault_ai_quota.uses+1
 where cvault_ai_quota.uses<10 returning uses into n;
 return n is not null;
end;
$$;
revoke all on function public.cvault_claim_ai(uuid) from public,anon,authenticated;
grant execute on function public.cvault_claim_ai(uuid) to service_role;
