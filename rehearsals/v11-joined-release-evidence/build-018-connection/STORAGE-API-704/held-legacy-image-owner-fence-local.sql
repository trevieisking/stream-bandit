-- HELD candidate. Never run on hosted Storage without exact compatibility, rollback and specific owner approval.
-- Preserve existing public delivery and SELECT behavior. Do not rewrite objects, ownership, paths, buckets or other policies.
begin;
do $$
declare n int;
begin
 if not exists(select 1 from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='storage' and c.relname='objects' and c.relrowsecurity) then raise exception 'Storage RLS metadata changed';end if;
 select count(*) into n from pg_policies where schemaname='storage' and tablename='objects' and permissive='PERMISSIVE' and roles=array['authenticated']::name[] and
 ((policyname='Stream Bandit authenticated image read' and cmd='SELECT' and qual='(bucket_id = ''stream-bandit-images''::text)' and with_check is null) or
 (policyname='Stream Bandit authenticated image upload' and cmd='INSERT' and qual is null and with_check='(bucket_id = ''stream-bandit-images''::text)') or
 (policyname='Stream Bandit authenticated image update' and cmd='UPDATE' and qual='(bucket_id = ''stream-bandit-images''::text)' and with_check='(bucket_id = ''stream-bandit-images''::text)') or
 (policyname='Stream Bandit authenticated image delete' and cmd='DELETE' and qual='(bucket_id = ''stream-bandit-images''::text)' and with_check is null));
 if n<>4 or exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and permissive='RESTRICTIVE') then raise exception 'Legacy policy inventory changed; re-audit before applying';end if;
 if not exists(select 1 from information_schema.columns where table_schema='storage' and table_name='objects' and column_name='owner_id' and data_type='text') then raise exception 'Storage ownership contract changed';end if;
end$$;
-- Supabase sets owner_id from the authenticated JWT on actual Storage API creation. Existing null owner_id remains unread-modifiable by clients.
-- The historical owner uuid/path is not authorisation. No owner impersonation, no platform-owner exception.
create policy "SB held image insert owner fence" on storage.objects as restrictive for insert to authenticated
 with check (bucket_id is distinct from 'stream-bandit-images'::text or ((select auth.uid()) is not null and (select auth.jwt()->>'is_anonymous')='false' and owner_id=(select auth.uid()::text)));
create policy "SB held image update owner fence" on storage.objects as restrictive for update to authenticated
 using (bucket_id is distinct from 'stream-bandit-images'::text or ((select auth.uid()) is not null and (select auth.jwt()->>'is_anonymous')='false' and owner_id=(select auth.uid()::text)))
 with check (bucket_id is distinct from 'stream-bandit-images'::text or ((select auth.uid()) is not null and (select auth.jwt()->>'is_anonymous')='false' and owner_id=(select auth.uid()::text)));
create policy "SB held image delete owner fence" on storage.objects as restrictive for delete to authenticated
 using (bucket_id is distinct from 'stream-bandit-images'::text or ((select auth.uid()) is not null and (select auth.jwt()->>'is_anonymous')='false' and owner_id=(select auth.uid()::text)));
commit;
