create or replace function public.grd_ops_summary() returns jsonb language plpgsql security invoker set search_path='' as $$
declare cutoff date:=(now() at time zone 'Asia/Seoul')::date-6; result jsonb; bytes bigint:=0;
begin
 if not coalesce(private.grd_is_admin(),false) then raise exception 'admin required';end if;
 select coalesce(sum(case when metadata->>'size' ~ '^[0-9]+$' then (metadata->>'size')::bigint else 0 end),0) into bytes from storage.objects where bucket_id in ('grd-media','grd-member-originals');
 select jsonb_build_object('visitors',count(distinct user_id) filter(where kind='visit'),'starts',count(*) filter(where kind='start'),'finishes',count(*) filter(where kind='finish'),'errors',count(*) filter(where kind='error'),'feedback',count(*) filter(where kind='feedback'),'media_bytes',bytes,
 'groups',(select coalesce(jsonb_agg(to_jsonb(g) order by g.runs desc),'[]'::jsonb) from (select id,count(*) filter(where kind='start') as starts,count(*) filter(where kind='start' and jsonb_typeof(data->'picks')='array' and (data->'picks') ? id) as selected,count(*) filter(where kind='finish') as runs,count(*) filter(where kind='finish' and data->>'clear'='true') as clears from public.grd_ops_events e cross join lateral (select distinct value #>> '{}' as id from jsonb_array_elements(case when jsonb_typeof(e.data->'pool')='array' then e.data->'pool' else '[]'::jsonb end)) x where e.day>=cutoff and e.kind in ('start','finish') and id~'^[a-z0-9_-]{1,64}) g),
 'reports',(select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) from (select kind,day,data from public.grd_ops_events where day>=cutoff and kind in ('error','feedback') order by created_at desc limit 30) r)) into result from public.grd_ops_events where day>=cutoff;
 return result;
end $$;
revoke all on function public.grd_ops_summary() from public,anon;
grant execute on function public.grd_ops_summary() to authenticated;

 group by id) g),
 'reports',(select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) from (select kind,day,data from public.grd_ops_events where day>=cutoff and kind in ('error','feedback') order by created_at desc limit 30) r)) into result from public.grd_ops_events where day>=cutoff;
 return result;
end $$;
revoke all on function public.grd_ops_summary() from public,anon;
grant execute on function public.grd_ops_summary() to authenticated;

