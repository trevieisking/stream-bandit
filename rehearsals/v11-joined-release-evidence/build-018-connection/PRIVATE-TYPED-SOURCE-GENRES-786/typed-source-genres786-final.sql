-- Local candidate only. Typed saved source classification, not sb_movies or public catalogue.
begin;
create schema sb_v11_typed_genres786;
revoke all on schema sb_v11_typed_genres786 from public,anon,authenticated,service_role;
create table sb_v11_typed_genres786.assignments(
 source_kind text not null check(source_kind in ('external','direct')),
 external_id uuid references sb_v11_external_private.drafts(id) on delete cascade,
 direct_id uuid references sb_v11_direct_private.drafts(id) on delete cascade,
 source_id uuid generated always as (coalesce(external_id,direct_id)) stored,
 owner_id uuid not null,
 source_revision bigint not null check(source_revision between 1 and 9007199254740990),
 revision bigint not null check(revision between 1 and 9007199254740990),
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 check((source_kind='external' and external_id is not null and direct_id is null) or (source_kind='direct' and direct_id is not null and external_id is null)),
 primary key(source_kind,source_id),unique(source_kind,source_id,owner_id),unique(owner_id,last_request)
);
create table sb_v11_typed_genres786.links(
 source_kind text not null, source_id uuid not null, owner_id uuid not null, genre_id uuid not null,
 primary key(source_kind,source_id,genre_id),
 foreign key(source_kind,source_id,owner_id) references sb_v11_typed_genres786.assignments(source_kind,source_id,owner_id) on delete cascade,
 foreign key(genre_id,owner_id) references public.sb_v11_creator_genres(id,owner_id) on delete restrict
);
create index typed_genre_links786_owner_genre on sb_v11_typed_genres786.links(owner_id,genre_id);
alter table sb_v11_typed_genres786.assignments enable row level security;
alter table sb_v11_typed_genres786.links enable row level security;
revoke all on sb_v11_typed_genres786.assignments,sb_v11_typed_genres786.links from public,anon,authenticated,service_role;
create function sb_v11_typed_genres786.actor()
returns uuid language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions s where s.id=sid and s.user_id=a and (s.not_after is null or s.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 return a;
end $$;
revoke all on function sb_v11_typed_genres786.actor() from public,anon,authenticated,service_role;
create function public.sb_v11_private_typed_genre_assignment786(p_action text,p_kind text,p_source uuid,p_source_revision bigint,p_expected bigint,p_refs jsonb,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_typed_genres786.actor();src_revision bigint;rec sb_v11_typed_genres786.assignments%rowtype;epoch xid8;choices jsonb:='[]'::jsonb;assigned jsonb:='[]'::jsonb;v record;f text;ref jsonb;digest text;canonical jsonb;seen text[]:='{}';had boolean;changed boolean:=false;
begin
 if p_source is null or p_kind is null or p_kind not in ('external','direct') or p_action is null or p_action not in ('read','save') then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' then
  if p_source_revision is not null or p_expected is not null or p_refs is not null or p_request is not null or p_confirm is distinct from false then raise exception 'Invalid read' using errcode='22023';end if;
 else
  if p_source_revision is null or p_source_revision not between 1 and 9007199254740990 or p_expected is null or p_expected not between 0 and 9007199254740989 or p_request is null or p_confirm is distinct from true or p_refs is null or jsonb_typeof(p_refs)<>'array' then raise exception 'Invalid save' using errcode='22023';end if;
  if jsonb_array_length(p_refs)>30 then raise exception 'Too many genres' using errcode='22023';end if;
  for ref in select value from jsonb_array_elements(p_refs) loop
   if jsonb_typeof(ref)<>'object' or (select count(*) from jsonb_object_keys(ref))<>2 or not(ref ?& array['id','fingerprint']) or jsonb_typeof(ref->'id')<>'string' or jsonb_typeof(ref->'fingerprint')<>'string' or ref->>'id'!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or ref->>'fingerprint'!~'^[a-f0-9]{64}$' or ref->>'id'=any(seen) then raise exception 'Invalid or duplicate genre' using errcode='22023';end if;
   seen:=array_append(seen,ref->>'id');
  end loop;
 end if;
 -- Old genre lifecycle uses 17; existing group mutations use 23 then 713/739. Never invert.
 perform pg_advisory_xact_lock(hashtextextended(a::text,17));
 perform pg_advisory_xact_lock(hashtextextended(a::text,case when p_kind='external' then 713 else 739 end));
 if p_kind='external' then select d.revision into src_revision from sb_v11_external_private.drafts d where d.owner_id=a and d.id=p_source and d.active for share;
 else select d.revision into src_revision from sb_v11_direct_private.drafts d where d.owner_id=a and d.id=p_source and d.active for share;end if;
 if not found then raise exception 'Unavailable' using errcode='42501';end if;
 epoch:=pg_current_xact_id();
 for v in select g.id,g.name,g.created_at,g.xmin,g.ctid from public.sb_v11_creator_genres g where g.owner_id=a order by g.id for share loop
  f:=sb_v11_external_private.destination_fingerprint('genre',v.id,a,v.created_at,v.name,null,null,v.xmin,v.ctid,epoch);
  if f is not null then choices:=choices||jsonb_build_array(jsonb_build_object('id',v.id,'name',v.name,'fingerprint',f));end if;
 end loop;
 select * into rec from sb_v11_typed_genres786.assignments x where x.owner_id=a and x.source_kind=p_kind and x.source_id=p_source for update;had:=found;
 if p_action='save' then
  if src_revision<>p_source_revision then raise exception 'Source changed; reopen' using errcode='23505';end if;
  select coalesce(jsonb_agg(value order by value->>'id'),'[]'::jsonb) into canonical from jsonb_array_elements(p_refs);
  digest:=encode(sha256(convert_to(jsonb_build_array(p_kind,p_source,p_source_revision,p_expected,canonical,p_request)::text,'UTF8')),'hex');
  if had and rec.last_request=p_request then
   if rec.last_digest<>digest then raise exception 'Request changed' using errcode='23505';end if;
  else
   if (had and rec.revision<>p_expected) or (not had and p_expected<>0) then raise exception 'Assignment changed; reopen' using errcode='23505';end if;
   for ref in select value from jsonb_array_elements(canonical) loop
    if not exists(select 1 from jsonb_array_elements(choices) x where x->>'id'=ref->>'id' and x->>'fingerprint'=ref->>'fingerprint') then raise exception 'Genre changed; reopen' using errcode='23505';end if;
   end loop;
   if had then update sb_v11_typed_genres786.assignments x set revision=x.revision+1,source_revision=src_revision,last_request=p_request,last_digest=digest where x.owner_id=a and x.source_kind=p_kind and x.source_id=p_source returning * into rec;
   else insert into sb_v11_typed_genres786.assignments(source_kind,external_id,direct_id,owner_id,source_revision,revision,last_request,last_digest) values(p_kind,case when p_kind='external' then p_source end,case when p_kind='direct' then p_source end,a,src_revision,1,p_request,digest) returning * into rec;end if;
   delete from sb_v11_typed_genres786.links x where x.owner_id=a and x.source_kind=p_kind and x.source_id=p_source;
   insert into sb_v11_typed_genres786.links(source_kind,source_id,owner_id,genre_id) select p_kind,p_source,a,(x->>'id')::uuid from jsonb_array_elements(canonical) x;
   had:=true;changed:=true;
  end if;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name) order by g.id),'[]'::jsonb) into assigned from sb_v11_typed_genres786.links l join public.sb_v11_creator_genres g on g.id=l.genre_id and g.owner_id=l.owner_id where l.owner_id=a and l.source_kind=p_kind and l.source_id=p_source;
 return jsonb_build_object('ok',true,'sourceKind',p_kind,'sourceId',p_source,'sourceRevision',src_revision,'assignmentRevision',case when had then rec.revision else 0 end,'assignedSourceRevision',case when had then rec.source_revision else null end,'assigned',assigned,'choices',choices,'changed',changed);
end $$;
revoke all on function public.sb_v11_private_typed_genre_assignment786(text,text,uuid,bigint,bigint,jsonb,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_typed_genre_assignment786(text,text,uuid,bigint,bigint,jsonb,uuid,boolean) to authenticated;
-- Soft retire a source clears only new metadata; original source/genre not modified here.
create function sb_v11_typed_genres786.retire()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.active and not new.active then delete from sb_v11_typed_genres786.assignments x where x.owner_id=old.owner_id and x.source_kind=tg_argv[0] and x.source_id=old.id;end if;
 return new;
end $$;
revoke all on function sb_v11_typed_genres786.retire() from public,anon,authenticated,service_role;
create trigger sb_v11_external_retire_typed_genres786 after update of active on sb_v11_external_private.drafts for each row when(old.active and not new.active) execute function sb_v11_typed_genres786.retire('external');
create trigger sb_v11_direct_retire_typed_genres786 after update of active on sb_v11_direct_private.drafts for each row when(old.active and not new.active) execute function sb_v11_typed_genres786.retire('direct');
-- Separate view for existing genre UI. No source IDs are treated as sb_movie IDs.
create function public.sb_v11_private_typed_genre_titles786(p_genre uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_typed_genres786.actor();gn text;items jsonb;total int;
begin
 if p_genre is null then raise exception 'Invalid genre' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,17));
 select name into gn from public.sb_v11_creator_genres g where g.id=p_genre and g.owner_id=a for share;
 if not found then raise exception 'Unavailable' using errcode='42501';end if;
 select count(*) into total from sb_v11_typed_genres786.links l where l.genre_id=p_genre and l.owner_id=a;
 with sources as(
  select 'external'::text kind,x.id,x.revision,x.title,x.provider from sb_v11_external_private.drafts x where x.owner_id=a and x.active
  union all select 'direct'::text,x.id,x.revision,x.title,x.provider from sb_v11_direct_private.drafts x where x.owner_id=a and x.active
 )
 select coalesce(jsonb_agg(jsonb_build_object('kind',l.source_kind,'id',l.source_id,'sourceRevision',s.revision,'assignedSourceRevision',z.source_revision,'title',s.title,'provider',s.provider,'current',s.revision=z.source_revision) order by l.source_kind,l.source_id),'[]'::jsonb) into items
 from sb_v11_typed_genres786.links l join sb_v11_typed_genres786.assignments z using(source_kind,source_id,owner_id) join sources s on s.kind=l.source_kind and s.id=l.source_id where l.owner_id=a and l.genre_id=p_genre;
 return jsonb_build_object('ok',true,'genreId',p_genre,'name',gn,'totalLinks',total,'items',items);
end $$;
revoke all on function public.sb_v11_private_typed_genre_titles786(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_typed_genre_titles786(uuid) to authenticated;
-- Count all typed references, including stale links requiring deliberate detachment before genre removal.
create function public.sb_v11_private_typed_genre_counts786()
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_typed_genres786.actor();result jsonb;
begin
 perform pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,17));
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name,'typedCount',(select count(*) from sb_v11_typed_genres786.links l where l.genre_id=g.id and l.owner_id=a)) order by g.id),'[]'::jsonb) into result from public.sb_v11_creator_genres g where g.owner_id=a;
 return jsonb_build_object('ok',true,'genres',result);
end $$;
revoke all on function public.sb_v11_private_typed_genre_counts786() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_typed_genre_counts786() to authenticated;
commit;
