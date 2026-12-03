-- See applied migration grd_verified_recovery_email; private data, service role only.
create table if not exists public.grd_recovery_addresses (
 user_id uuid primary key references auth.users(id) on delete cascade, email text unique, pending_email text, pending_hash text unique, pending_expires_at timestamptz, verified_at timestamptz,
 constraint grd_recovery_email_lower check(email is null or (email=lower(email) and length(email)<=254)),
 constraint grd_recovery_pending_lower check(pending_email is null or (pending_email=lower(pending_email) and length(pending_email)<=254)),
 constraint grd_recovery_pending_complete check((pending_email is null and pending_hash is null and pending_expires_at is null) or (pending_email is not null and pending_hash ~ '^[a-f0-9]{64}$' and pending_expires_at is not null))
);
alter table public.grd_recovery_addresses enable row level security;
revoke all on public.grd_recovery_addresses from public, anon, authenticated;
grant select, insert, update, delete on public.grd_recovery_addresses to service_role;
create or replace function public.grd_verify_recovery_email(p_hash text) returns boolean language plpgsql security invoker set search_path='' as $$
declare n int; begin
 if p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then return false; end if;
 update public.grd_recovery_addresses set email=pending_email,verified_at=now(),pending_email=null,pending_hash=null,pending_expires_at=null where pending_hash=p_hash and pending_expires_at>now();
 get diagnostics n=row_count; return n=1;
exception when unique_violation then return false; end $$;
revoke all on function public.grd_verify_recovery_email(text) from public,anon,authenticated;
grant execute on function public.grd_verify_recovery_email(text) to service_role;
