-- HELD rollback only, exact named additions; no object or legacy policy changes. Not authorised for hosted execution.
begin;
drop policy "SB held image insert owner fence" on storage.objects;
drop policy "SB held image update owner fence" on storage.objects;
drop policy "SB held image delete owner fence" on storage.objects;
commit;
