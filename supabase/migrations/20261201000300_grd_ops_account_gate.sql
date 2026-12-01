-- Explicitly require named GRD accounts on operational authenticated policies.
alter policy grd_ops_read on public.grd_ops_events using ((select auth.jwt()->'app_metadata'->>'grd_named_account')='true' and (user_id=(select auth.uid()) or (select private.grd_is_admin())));
alter policy grd_notice_insert on public.grd_notice with check ((select auth.jwt()->'app_metadata'->>'grd_named_account')='true' and (select private.grd_is_admin()));
alter policy grd_notice_update on public.grd_notice using ((select auth.jwt()->'app_metadata'->>'grd_named_account')='true' and (select private.grd_is_admin())) with check ((select auth.jwt()->'app_metadata'->>'grd_named_account')='true' and (select private.grd_is_admin()));
