-- ============================================================================
-- admin_set_role(target_id, new_role)
--
-- Safely change a user's role. The protect_user_role trigger silently reverts
-- role changes unless public.is_admin() is true — which it never is for the
-- service-role key (auth.uid() is null there). That makes it impossible to
-- promote the first/any admin from a server script or RPC.
--
-- This SECURITY DEFINER function is the sanctioned path. It is callable by:
--   • an existing admin (normal in-app admin management), or
--   • the service_role (server scripts / seeding the first admins),
-- and it suppresses the trigger for its own statement via session_replication_role
-- so the role actually sticks. Anyone else gets a hard error.
-- ============================================================================

create or replace function public.admin_set_role(
  target_id uuid,
  new_role  public.user_role
)
returns public.user_role
language plpgsql
security definer
set search_path = public
as $$
declare
  result_role public.user_role;
begin
  -- Only an existing admin or the service_role may set roles.
  if not (public.is_admin() or auth.role() = 'service_role') then
    raise exception 'Forbidden: admin or service_role required to set roles';
  end if;

  -- Bypass protect_user_role for this statement only (replica mode skips
  -- user-defined triggers), then restore the prior mode.
  set local session_replication_role = replica;

  update public.users
  set role = new_role
  where id = target_id
  returning role into result_role;

  if result_role is null then
    raise exception 'User % not found', target_id;
  end if;

  return result_role;
end;
$$;

-- Lock down execution: only authenticated users (gated again inside by is_admin)
-- and the service_role. Revoke the default PUBLIC grant first.
revoke all on function public.admin_set_role(uuid, public.user_role) from public;
grant execute on function public.admin_set_role(uuid, public.user_role)
  to authenticated, service_role;
