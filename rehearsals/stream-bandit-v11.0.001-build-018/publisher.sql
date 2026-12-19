-- Disposable PostgreSQL rehearsal only. Not a deployment or migration.
begin;
create schema sb_v11_publish_rehearsal;
revoke all on schema sb_v11_publish_rehearsal from public;

create table sb_v11_publish_rehearsal.publishers (
  id uuid primary key,
  active boolean not null default true
);
create table sb_v11_publish_rehearsal.draft (
  id uuid primary key,
  editor uuid not null references sb_v11_publish_rehearsal.publishers,
  revision integer not null check (revision > 0),
  origin text not null check (origin in ('mux-upload','existing-source','review-queue')),
  ingestion_ref text,
  verified_source text not null,
  source_ready boolean not null default false,
  title text not null check (length(trim(title)) between 1 and 180),
  release_year integer not null check (release_year between 1888 and 2200)
);
create table sb_v11_publish_rehearsal.title_gate (
  title_key text not null,
  release_year integer not null,
  primary key (title_key, release_year)
);
create table sb_v11_publish_rehearsal.catalogue (
  id bigint generated always as identity primary key,
  verified_source text not null unique,
  title text not null,
  title_key text not null,
  release_year integer not null,
  listed_at timestamptz not null default clock_timestamp()
);
create index catalogue_title_lookup on sb_v11_publish_rehearsal.catalogue(title_key,release_year);
create table sb_v11_publish_rehearsal.request_outcome (
  verified_actor uuid not null references sb_v11_publish_rehearsal.publishers,
  request_id uuid not null,
  draft_id uuid not null references sb_v11_publish_rehearsal.draft,
  reviewed_revision integer not null,
  outcome jsonb,
  primary key (verified_actor,request_id)
);
create table sb_v11_publish_rehearsal.publication_receipt (
  catalogue_id bigint primary key references sb_v11_publish_rehearsal.catalogue,
  verified_actor uuid not null,
  request_id uuid not null,
  draft_id uuid not null references sb_v11_publish_rehearsal.draft,
  source_origin text not null,
  ingestion_ref text,
  published_at timestamptz not null default clock_timestamp(),
  foreign key (verified_actor,request_id) references sb_v11_publish_rehearsal.request_outcome
);

-- This is an internal function for a trusted service after sign-in/role checks.
-- Provider identity and readiness come from service-owned draft data, not the browser.
create function sb_v11_publish_rehearsal.publish(
  p_verified_actor uuid, p_request uuid, p_draft uuid, p_expected_revision integer
) returns jsonb language plpgsql security invoker set search_path = pg_catalog
as $fn$
declare
  d sb_v11_publish_rehearsal.draft%rowtype;
  saved sb_v11_publish_rehearsal.request_outcome%rowtype;
  candidate_key text;
  movie bigint;
  duplicate_ids bigint[];
  result jsonb;
begin
  -- Recheck on every request, including replay. Lock this authorization row
  -- so permission changes and accepted publishes have a clear order.
  perform 1 from sb_v11_publish_rehearsal.publishers
    where id=p_verified_actor and active for share;
  if not found then raise exception 'Publishing is unavailable to this actor' using errcode='42501'; end if;

  select * into d from sb_v11_publish_rehearsal.draft
    where id=p_draft and editor=p_verified_actor for update;
  if not found then raise exception 'Draft is unavailable' using errcode='42501'; end if;

  insert into sb_v11_publish_rehearsal.request_outcome
    (verified_actor,request_id,draft_id,reviewed_revision)
    values (p_verified_actor,p_request,p_draft,p_expected_revision)
    on conflict (verified_actor,request_id) do nothing;
  select * into strict saved from sb_v11_publish_rehearsal.request_outcome
    where verified_actor=p_verified_actor and request_id=p_request for update;
  if saved.draft_id<>p_draft or saved.reviewed_revision<>p_expected_revision then
    raise exception 'This request was already used for another draft or revision' using errcode='22023';
  end if;
  if saved.outcome is not null then return saved.outcome; end if;

  if d.revision<>p_expected_revision then raise exception 'Review the updated draft first' using errcode='22023'; end if;
  if not d.source_ready then raise exception 'Media is not ready to publish' using errcode='22023'; end if;

  candidate_key := regexp_replace(lower(d.title), '[^[:alnum:]]+', '', 'g');
  if candidate_key='' then raise exception 'A searchable title is required' using errcode='22023'; end if;

  -- Serialize decisions for this title/year across different provider IDs.
  insert into sb_v11_publish_rehearsal.title_gate values(candidate_key,d.release_year)
    on conflict do nothing;
  perform 1 from sb_v11_publish_rehearsal.title_gate
    where title_key=candidate_key and release_year=d.release_year for update;

  select id into movie from sb_v11_publish_rehearsal.catalogue where verified_source=d.verified_source;
  if movie is not null then
    result := jsonb_build_object('status','existing','movie_id',movie);
  else
    select array_agg(id order by id) into duplicate_ids
      from sb_v11_publish_rehearsal.catalogue where title_key=candidate_key and release_year=d.release_year;
    if duplicate_ids is not null then
      result := jsonb_build_object('status','review_required','matching_movie_ids',duplicate_ids);
    else
      insert into sb_v11_publish_rehearsal.catalogue(verified_source,title,title_key,release_year)
        values(d.verified_source,d.title,candidate_key,d.release_year)
        on conflict (verified_source) do nothing returning id into movie;
      if movie is null then
        select id into strict movie from sb_v11_publish_rehearsal.catalogue where verified_source=d.verified_source;
        result := jsonb_build_object('status','existing','movie_id',movie);
      else
        insert into sb_v11_publish_rehearsal.publication_receipt
          (catalogue_id,verified_actor,request_id,draft_id,source_origin,ingestion_ref)
          values (movie,p_verified_actor,p_request,d.id,d.origin,d.ingestion_ref);
        result := jsonb_build_object('status','published','movie_id',movie);
      end if;
    end if;
  end if;
  update sb_v11_publish_rehearsal.request_outcome set outcome=result
    where verified_actor=p_verified_actor and request_id=p_request;
  return result;
end;
$fn$;
revoke all on all tables in schema sb_v11_publish_rehearsal from public;
revoke execute on all functions in schema sb_v11_publish_rehearsal from public;
commit;
