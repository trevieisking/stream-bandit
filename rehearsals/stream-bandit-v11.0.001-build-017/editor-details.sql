-- Disposable Build 017 rehearsal only; never load this into a live database.
begin;
create table sb_v11_publish_rehearsal.draft_details (
  draft_id uuid primary key references sb_v11_publish_rehearsal.draft,
  revision integer not null,
  fields jsonb not null check (jsonb_typeof(fields)='object' and length(fields::text)<8000)
);
create table sb_v11_publish_rehearsal.catalogue_details (
  catalogue_id bigint primary key references sb_v11_publish_rehearsal.catalogue,
  draft_id uuid not null references sb_v11_publish_rehearsal.draft,
  reviewed_revision integer not null,
  fields jsonb not null check (jsonb_typeof(fields)='object' and length(fields::text)<8000)
);

create function sb_v11_publish_rehearsal.save_library_details(a uuid,d uuid,rev integer,t text,y integer,packed jsonb)
returns integer language plpgsql security invoker set search_path=pg_catalog as $$
declare saved_revision integer;
begin
  perform 1 from sb_v11_publish_rehearsal.publishers where id=a and active for share;
  if not found then raise exception 'Editing is unavailable to this actor' using errcode='42501'; end if;
  perform 1 from sb_v11_publish_rehearsal.draft where id=d and editor=a and origin in ('mux-upload','existing-source') for update;
  if not found then raise exception 'The editor is unavailable' using errcode='42501'; end if;
  update sb_v11_publish_rehearsal.draft f set title=t,release_year=y,revision=f.revision+1
    where f.id=d and f.editor=a and f.revision=rev and f.origin in ('mux-upload','existing-source')
      and not exists(select 1 from sb_v11_publish_rehearsal.publication_receipt p where p.draft_id=f.id)
    returning f.revision into saved_revision;
  if saved_revision is null then raise exception 'The editor is stale or this record was already published' using errcode='22023'; end if;
  insert into sb_v11_publish_rehearsal.draft_details(draft_id,revision,fields) values(d,saved_revision,packed)
    on conflict(draft_id) do update set revision=excluded.revision,fields=excluded.fields;
  return saved_revision;
end;
$$;

-- Both publisher entry points insert a receipt through the same core. Snapshot
-- the matching saved details inside that same database transaction.
create function sb_v11_publish_rehearsal.copy_reviewed_details_to_catalogue()
returns trigger language plpgsql security invoker set search_path=pg_catalog as $$
declare copied integer;
begin
  insert into sb_v11_publish_rehearsal.catalogue_details(catalogue_id,draft_id,reviewed_revision,fields)
    select NEW.catalogue_id, NEW.draft_id, r.reviewed_revision, d.fields
    from sb_v11_publish_rehearsal.draft_details d join sb_v11_publish_rehearsal.request_outcome r
      on r.verified_actor=NEW.verified_actor and r.request_id=NEW.request_id and r.draft_id=d.draft_id
    where d.draft_id=NEW.draft_id and d.revision=r.reviewed_revision;
  get diagnostics copied = row_count;
  if copied<>1 then raise exception 'A matching saved metadata snapshot is required' using errcode='22023'; end if;
  return NEW;
end;
$$;
create trigger catalogue_details_at_publish after insert on sb_v11_publish_rehearsal.publication_receipt
for each row execute function sb_v11_publish_rehearsal.copy_reviewed_details_to_catalogue();
revoke all on sb_v11_publish_rehearsal.draft_details,sb_v11_publish_rehearsal.catalogue_details from public;
revoke execute on function sb_v11_publish_rehearsal.save_library_details(uuid,uuid,integer,text,integer,jsonb) from public;
revoke execute on function sb_v11_publish_rehearsal.copy_reviewed_details_to_catalogue() from public;
commit;
