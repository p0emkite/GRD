-- v0.17 GRD operational foundation. Separate from other applications.
create table if not exists public.grd_ops_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null default ((now() at time zone 'Asia/Seoul')::date),
 kind text not null check(kind in ('visit','start','finish','error','feedback')),
 slot smallint not null,
 data jsonb not null default '{}'::jsonb check(jsonb_typeof(data)='object' and octet_length(data::text)<=2048),
 created_at timestamptz not null default now(),
 primary key(user_id,day,kind,slot),
 check(slot between 1 and case kind when 'visit' then 1 when 'feedback' then 3 when 'error' then 8 else 30 end),
 check(kind<>'feedback' or (jsonb_typeof(data->'text')='string' and length(data->>'text') between 1 and 500 and data->>'category' in ('bug','idea','other'))),
 check(kind not in ('start','finish') or (data->>'mode' in ('easy','normal','hard','hell','endless','daily','onepick','special','random') and jsonb_typeof(data->'pool')='array' and jsonb_array_length(data->'pool')<=8)),
 check(kind<>'finish' or jsonb_typeof(data->'clear')='boolean')
);
alter table public.grd_ops_events enable row level security;
revoke all on public.grd_ops_events from anon,authenticated;
grant select,insert on public.grd_ops_events to authenticated;
create policy grd_ops_insert on public.grd_ops_events for insert to authenticated with check(user_id=(select auth.uid()) and (select auth.jwt()->'app_metadata'->>'grd_named_account')='true' and day=(now() at time zone 'Asia/Seoul')::date);
create policy grd_ops_read on public.grd_ops_events for select to authenticated using(user_id=(select auth.uid()) or (select private.grd_is_admin()));
create index grd_ops_day_kind on public.grd_ops_events(day,kind);

create table if not exists public.grd_notice (id integer primary key check(id=1), body text not null default '' check(length(body)<=300), updated_at timestamptz not null default now());
alter table public.grd_notice enable row level security;
revoke all on public.grd_notice from anon,authenticated;
grant select on public.grd_notice to anon,authenticated;
grant insert,update on public.grd_notice to authenticated;
create policy grd_notice_read on public.grd_notice for select to anon,authenticated using(true);
create policy grd_notice_insert on public.grd_notice for insert to authenticated with check((select private.grd_is_admin()));
create policy grd_notice_update on public.grd_notice for update to authenticated using((select private.grd_is_admin())) with check((select private.grd_is_admin()));
insert into public.grd_notice(id,body) values(1,'') on conflict(id) do nothing;

create or replace function public.grd_record_event(p_kind text,p_data jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
declare owner_id uuid:=auth.uid(); today date:=(now() at time zone 'Asia/Seoul')::date; max_slot integer; next_slot integer;
begin
 if owner_id is null or coalesce(auth.jwt()->'app_metadata'->>'grd_named_account','')<>'true' then return false; end if;
 max_slot:=case p_kind when 'visit' then 1 when 'feedback' then 3 when 'error' then 8 when 'start' then 30 when 'finish' then 30 else 0 end;
 if max_slot=0 then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text||':'||today::text||':'||p_kind,0));
 select coalesce(max(slot),0)+1 into next_slot from public.grd_ops_events where user_id=owner_id and day=today and kind=p_kind;
 if next_slot>max_slot then return p_kind='visit';end if;
 insert into public.grd_ops_events(user_id,day,kind,slot,data) values(owner_id,today,p_kind,next_slot,p_data);
 return true;
end $$;
revoke all on function public.grd_record_event(text,jsonb) from public,anon;
grant execute on function public.grd_record_event(text,jsonb) to authenticated;

create or replace function public.grd_ops_summary() returns jsonb language plpgsql security invoker set search_path='' as $$
declare cutoff date:=(now() at time zone 'Asia/Seoul')::date-6; result jsonb; bytes bigint:=0;
begin
 if not coalesce(private.grd_is_admin(),false) then raise exception 'admin required';end if;
 select coalesce(sum(case when metadata->>'size' ~ '^[0-9]+$' then (metadata->>'size')::bigint else 0 end),0) into bytes from storage.objects where bucket_id in ('grd-media','grd-member-originals');
 select jsonb_build_object('visitors',count(distinct user_id) filter(where kind='visit'),'starts',count(*) filter(where kind='start'),'finishes',count(*) filter(where kind='finish'),'errors',count(*) filter(where kind='error'),'feedback',count(*) filter(where kind='feedback'),'media_bytes',bytes,
 'groups',(select coalesce(jsonb_agg(to_jsonb(g) order by g.runs desc),'[]'::jsonb) from (select id,count(*) as runs,count(*) filter(where data->>'clear'='true') as clears from public.grd_ops_events e cross join lateral (select distinct value #>> '{}' as id from jsonb_array_elements(case when jsonb_typeof(e.data->'pool')='array' then e.data->'pool' else '[]'::jsonb end)) x where e.day>=cutoff and e.kind='finish' and id~'^[a-z0-9_-]{1,64}$' group by id) g),
 'reports',(select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) from (select kind,day,data from public.grd_ops_events where day>=cutoff and kind in ('error','feedback') order by created_at desc limit 30) r)) into result from public.grd_ops_events where day>=cutoff;
 return result;
end $$;
revoke all on function public.grd_ops_summary() from public,anon;
grant execute on function public.grd_ops_summary() to authenticated;

-- Keep old boards accessible, isolate new combat rule revision.
alter table public.grd_scores drop constraint grd_scores_board_check;
alter table public.grd_scores add constraint grd_scores_board_check check(board~'^(easy|normal|hard|hell|endless|daily-[0-9]{4}-[0-9]{2}-[0-9]{2}|v17-(easy|normal|hard|hell|endless))$');
alter table public.grd_scores add constraint grd_scores_plausible_v17 check (
 board not like 'v17-%' or (
 round<=case board when 'v17-easy' then 20 when 'v17-normal' then 30 when 'v17-hard' then 40 when 'v17-hell' then 50 else 99999 end
 and kills<=round::bigint*56+5
 and (not clear or (board<>'v17-endless' and round=case board when 'v17-easy' then 20 when 'v17-normal' then 30 when 'v17-hard' then 40 when 'v17-hell' then 50 else -1 end))
 ));
