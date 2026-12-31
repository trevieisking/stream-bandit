-- Fictional native fixture; replicate exact existing profile/copy FK semantics and closure request lifecycle.
alter table public.sb_profiles add constraint sb_profiles_id_fkey foreign key(id) references auth.users(id) on delete cascade;
alter table public.sb_v11_release_candidates add constraint sb_v11_release_candidates_owner_id_fkey foreign key(owner_id) references public.sb_profiles(id) on delete cascade;
alter table public.sb_account_deletion_requests
 add column id uuid primary key default gen_random_uuid(),
 add column requested_by uuid not null references auth.users(id) on delete cascade,
 add column email text,add column reason text not null check(char_length(trim(reason))>=10),
 add column status text not null default 'requested' check(status in ('requested','approved','processing','completed','rejected','cancelled','failed')),
 add column requester_confirmed boolean not null default false,
 add column requested_at timestamptz not null default now(),add column approved_by uuid references auth.users(id),add column approved_at timestamptz,
 add column executed_by uuid references auth.users(id),add column executed_at timestamptz,
 add column rejected_by uuid references auth.users(id),add column rejected_at timestamptz,
 add column owner_note text,add column failure_message text,add column request_payload jsonb not null default '{}'::jsonb,
 add column result_payload jsonb not null default '{}'::jsonb,add column updated_at timestamptz not null default now();
create schema private;
CREATE OR REPLACE FUNCTION private.sb_is_admin_or_owner_internal()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
  select exists (
    select 1
    from public.sb_profiles p
    where p.id = auth.uid()
      and lower(coalesce(p.role, '')) in ('admin', 'owner')
  );
$function$
;
CREATE OR REPLACE FUNCTION public.sb_is_admin_or_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'private'
AS $function$
  select case when auth.uid() is null then false else private.sb_is_admin_or_owner_internal() end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_owner_set_account_deletion_status(p_request_id uuid, p_status text, p_owner_note text DEFAULT NULL::text)
 RETURNS sb_account_deletion_requests
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_row public.sb_account_deletion_requests;
begin
  if not public.sb_is_admin_or_owner() then
    raise exception 'Owner/admin only';
  end if;

  if p_status not in ('approved','rejected','cancelled','failed') then
    raise exception 'Status not allowed here';
  end if;

  update public.sb_account_deletion_requests
  set
    status = p_status,
    owner_note = p_owner_note,
    approved_by = case when p_status = 'approved' then auth.uid() else approved_by end,
    approved_at = case when p_status = 'approved' then now() else approved_at end,
    rejected_by = case when p_status = 'rejected' then auth.uid() else rejected_by end,
    rejected_at = case when p_status = 'rejected' then now() else rejected_at end
  where id = p_request_id
    and status in ('requested','approved','failed')
  returning * into v_row;

  if v_row.id is null then
    raise exception 'Request not found or not editable';
  end if;

  return v_row;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_request_account_deletion(p_reason text, p_email text DEFAULT NULL::text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS sb_account_deletion_requests
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_row public.sb_account_deletion_requests;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;

  if char_length(trim(coalesce(p_reason,''))) < 10 then
    raise exception 'Deletion request reason must be at least 10 characters';
  end if;

  insert into public.sb_account_deletion_requests (
    requested_by,
    profile_id,
    email,
    reason,
    requester_confirmed,
    request_payload
  )
  values (
    auth.uid(),
    auth.uid(),
    nullif(trim(coalesce(p_email,'')), ''),
    trim(p_reason),
    true,
    coalesce(p_payload, '{}'::jsonb)
  )
  returning * into v_row;

  return v_row;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_touch_account_deletion_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$
;
create trigger sb_touch_account_deletion_request before update on public.sb_account_deletion_requests for each row execute function public.sb_touch_account_deletion_request();
revoke all on function public.sb_request_account_deletion(text,text,jsonb),public.sb_owner_set_account_deletion_status(uuid,text,text) from public,anon,service_role;
grant execute on function public.sb_request_account_deletion(text,text,jsonb),public.sb_owner_set_account_deletion_status(uuid,text,text) to authenticated;
