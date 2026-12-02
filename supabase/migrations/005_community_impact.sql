create table if not exists public.community_impact_counters (
  id boolean primary key default true check (id),
  total_analyses bigint not null default 0 check (total_analyses >= 0),
  email_analyses bigint not null default 0 check (email_analyses >= 0),
  sms_analyses bigint not null default 0 check (sms_analyses >= 0),
  url_analyses bigint not null default 0 check (url_analyses >= 0),
  opportunity_analyses bigint not null default 0 check (opportunity_analyses >= 0),
  updated_at timestamptz not null default now()
);

insert into public.community_impact_counters (id)
values (true)
on conflict (id) do nothing;

create table if not exists public.community_impact_events (
  request_id uuid primary key,
  analysis_type text not null check (analysis_type in ('email', 'sms', 'url', 'opportunity')),
  created_at timestamptz not null default now()
);

alter table public.community_impact_counters enable row level security;
alter table public.community_impact_events enable row level security;

revoke all on public.community_impact_counters from public, anon, authenticated;
grant select on public.community_impact_counters to anon, authenticated;

drop policy if exists "Anyone can read aggregate community impact totals"
  on public.community_impact_counters;
create policy "Anyone can read aggregate community impact totals"
  on public.community_impact_counters for select to anon, authenticated
  using (true);

revoke all on public.community_impact_events from public, anon, authenticated;

create or replace function public.increment_community_impact(
  p_request_id uuid,
  p_analysis_type text
)
returns table (
  total_analyses bigint,
  email_analyses bigint,
  sms_analyses bigint,
  url_analyses bigint,
  opportunity_analyses bigint,
  counted boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_counted boolean := false;
begin
  if p_request_id is null then
    raise exception 'Analysis request ID is required.';
  end if;

  if p_analysis_type not in ('email', 'sms', 'url', 'opportunity') then
    raise exception 'Unsupported Community Impact analysis type.';
  end if;

  insert into public.community_impact_events (request_id, analysis_type)
  values (p_request_id, p_analysis_type)
  on conflict (request_id) do nothing;
  v_counted := found;

  if v_counted then
    update public.community_impact_counters
    set total_analyses = total_analyses + 1,
        email_analyses = email_analyses + case when p_analysis_type = 'email' then 1 else 0 end,
        sms_analyses = sms_analyses + case when p_analysis_type = 'sms' then 1 else 0 end,
        url_analyses = url_analyses + case when p_analysis_type = 'url' then 1 else 0 end,
        opportunity_analyses = opportunity_analyses + case when p_analysis_type = 'opportunity' then 1 else 0 end,
        updated_at = now()
    where id = true;
  end if;

  return query
    select counters.total_analyses,
           counters.email_analyses,
           counters.sms_analyses,
           counters.url_analyses,
           counters.opportunity_analyses,
           v_counted
    from public.community_impact_counters counters
    where counters.id = true;
end;
$$;

revoke all on function public.increment_community_impact(uuid, text) from public, anon, authenticated;
grant execute on function public.increment_community_impact(uuid, text) to service_role;
