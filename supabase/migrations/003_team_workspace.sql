create table if not exists public.team_workspaces (
  id uuid primary key,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

insert into public.team_workspaces (id, name, slug)
values ('00000000-0000-4000-8000-000000000001', 'THREATNEX Team', 'threatnex-team')
on conflict (slug) do nothing;

insert into public.profiles (id, display_name)
select account.id, account.raw_user_meta_data ->> 'display_name'
from auth.users account
on conflict (id) do nothing;

create table if not exists public.team_memberships (
  workspace_id uuid not null references public.team_workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id),
  unique (user_id)
);

alter table public.scan_history
  add column if not exists workspace_id uuid references public.team_workspaces (id);

create index if not exists scan_history_workspace_created_idx
  on public.scan_history (workspace_id, created_at desc)
  where workspace_id is not null;

create index if not exists scan_history_workspace_type_idx
  on public.scan_history (workspace_id, scan_type)
  where workspace_id is not null;

create or replace function public.is_team_member(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.team_memberships membership
    where membership.workspace_id = target_workspace_id
      and membership.workspace_id = '00000000-0000-4000-8000-000000000001'::uuid
      and membership.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_team_member(uuid) from public, anon;
grant execute on function public.is_team_member(uuid) to authenticated;

alter table public.team_workspaces enable row level security;
alter table public.team_memberships enable row level security;

revoke all on public.team_workspaces from public, anon, authenticated;
grant select on public.team_workspaces to authenticated;

revoke all on public.team_memberships from public, anon, authenticated;
grant select on public.team_memberships to authenticated;

drop policy if exists "Team members can view their workspace" on public.team_workspaces;
create policy "Team members can view their workspace"
  on public.team_workspaces for select to authenticated
  using (public.is_team_member(id));

drop policy if exists "Users can view their team memberships" on public.team_memberships;
create policy "Users can view their team memberships"
  on public.team_memberships for select to authenticated
  using (user_id = (select auth.uid()) or public.is_team_member(workspace_id));

drop policy if exists "Team members can view teammate profiles" on public.profiles;
create policy "Team members can view teammate profiles"
  on public.profiles for select to authenticated
  using (
    exists (
      select 1
      from public.team_memberships viewer_membership
      join public.team_memberships profile_membership
        on profile_membership.workspace_id = viewer_membership.workspace_id
      where viewer_membership.user_id = (select auth.uid())
        and profile_membership.user_id = profiles.id
    )
  );

drop policy if exists "Users manage their own scan history" on public.scan_history;
drop policy if exists "Users can view their legacy history and team history" on public.scan_history;
drop policy if exists "Team members can create their own team analyses" on public.scan_history;
drop policy if exists "Users can delete their legacy history and team members can delete team history" on public.scan_history;

create policy "Users can view their legacy history and team history"
  on public.scan_history for select to authenticated
  using (
    (workspace_id is null and user_id = (select auth.uid()))
    or public.is_team_member(workspace_id)
  );

create policy "Team members can create their own team analyses"
  on public.scan_history for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and workspace_id = '00000000-0000-4000-8000-000000000001'::uuid
    and public.is_team_member(workspace_id)
  );

revoke delete on public.scan_history from public, anon, authenticated;

-- Existing scan_history rows intentionally keep workspace_id NULL. Add verified
-- team account UUIDs to team_memberships explicitly before relying on team access.
