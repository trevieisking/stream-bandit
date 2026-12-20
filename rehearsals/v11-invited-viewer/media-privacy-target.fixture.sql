-- Working privacy shape for fictional data. Not a production migration.
-- Run within a transaction on the disposable database only.
drop policy old_published on media_privacy_fixture.catalogue;
revoke select on media_privacy_fixture.catalogue from catalogue_guest,catalogue_member;
-- Permit selection of safe metadata and the one boolean needed in the
-- security-invoker view. Never give a browser owner IDs or media sources.
grant select (id,title,year,public_metadata_approved) on media_privacy_fixture.catalogue
 to catalogue_guest,catalogue_member;
create policy public_metadata on media_privacy_fixture.catalogue for select to catalogue_guest,catalogue_member
 using(published and public_metadata_approved);
create policy invited_metadata on media_privacy_fixture.catalogue for select to catalogue_member
 using(published and (
  owner_id=media_privacy_fixture.fixture_actor() or exists (
   select 1 from media_privacy_fixture.member_allow g
    where g.movie_id=catalogue.id and g.actor=media_privacy_fixture.fixture_actor() and g.active
  )
 ));
create view media_privacy_fixture.public_cards with (security_invoker=true) as
 select id,title,year from media_privacy_fixture.catalogue where public_metadata_approved;
create view media_privacy_fixture.account_cards with (security_invoker=true) as
 select id,title,year from media_privacy_fixture.catalogue;
create view media_privacy_fixture.resume_cards with (security_invoker=true) as
 select c.id,c.title,r.seconds from media_privacy_fixture.resume r join media_privacy_fixture.account_cards c on c.id=r.movie_id;
revoke all on media_privacy_fixture.public_cards,media_privacy_fixture.account_cards,media_privacy_fixture.resume_cards from public;
grant select on media_privacy_fixture.public_cards to catalogue_guest,catalogue_member;
grant select on media_privacy_fixture.account_cards,media_privacy_fixture.resume_cards to catalogue_member;
