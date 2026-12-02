insert into public.profiles (id, display_name)
select account.id, account.raw_user_meta_data ->> 'display_name'
from auth.users account
on conflict (id) do nothing;

alter table public.profiles enable row level security;

drop policy if exists "Users manage their own profile" on public.profiles;
drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can view their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

revoke all on public.profiles from public, anon, authenticated;
grant select, update on public.profiles to authenticated;

alter table public.scan_history enable row level security;

drop policy if exists "Users manage their own scan history" on public.scan_history;
drop policy if exists "Users can view their legacy history and team history" on public.scan_history;
drop policy if exists "Team members can create their own team analyses" on public.scan_history;
drop policy if exists "Users can create their own private analyses" on public.scan_history;

create policy "Users can view their legacy history and team history"
  on public.scan_history for select to authenticated
  using (
    (workspace_id is null and user_id = (select auth.uid()))
    or public.is_team_member(workspace_id)
  );

create policy "Users can create their own private analyses"
  on public.scan_history for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and workspace_id is null
  );

create policy "Team members can create their own team analyses"
  on public.scan_history for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and workspace_id = '00000000-0000-4000-8000-000000000001'::uuid
    and public.is_team_member(workspace_id)
  );

revoke all on public.scan_history from public, anon, authenticated;
grant select, insert on public.scan_history to authenticated;

revoke insert, update, delete on public.team_memberships from public, anon, authenticated;

create or replace function public.is_team_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.team_memberships membership
    where membership.workspace_id = '00000000-0000-4000-8000-000000000001'::uuid
      and membership.user_id = (select auth.uid())
      and membership.role = 'admin'
  );
$$;

revoke all on function public.is_team_admin() from public, anon;
grant execute on function public.is_team_admin() to authenticated;

create or replace function public.get_admin_user_activity()
returns table (
  registered_user_count bigint,
  profile_id uuid,
  display_name text,
  registered_at timestamptz,
  analysis_count bigint,
  last_analysis_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_team_admin() then
    raise exception 'Administrator access is required.'
      using errcode = '42501';
  end if;

  return query
    select
      (select count(*) from public.profiles)::bigint,
      profile.id,
      profile.display_name,
      profile.created_at,
      count(scan.id)::bigint,
      max(scan.created_at)
    from public.profiles profile
    left join public.scan_history scan on scan.user_id = profile.id
    group by profile.id, profile.display_name, profile.created_at
    order by profile.created_at desc, profile.id;
end;
$$;

revoke all on function public.get_admin_user_activity() from public, anon;
grant execute on function public.get_admin_user_activity() to authenticated;
