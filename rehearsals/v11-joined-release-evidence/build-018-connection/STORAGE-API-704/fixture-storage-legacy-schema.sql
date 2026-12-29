-- Exact observed V7 permissive policies and a synthetic unrelated owner-scoped bucket.
create policy "Stream Bandit authenticated image read" on storage.objects for select to authenticated using(bucket_id='stream-bandit-images'::text);
create policy "Stream Bandit authenticated image upload" on storage.objects for insert to authenticated with check(bucket_id='stream-bandit-images'::text);
create policy "Stream Bandit authenticated image update" on storage.objects for update to authenticated using(bucket_id='stream-bandit-images'::text) with check(bucket_id='stream-bandit-images'::text);
create policy "Stream Bandit authenticated image delete" on storage.objects for delete to authenticated using(bucket_id='stream-bandit-images'::text);
create policy "Fictional unrelated own read" on storage.objects for select to authenticated using(bucket_id='fixture-other' and owner_id=auth.uid()::text);
create policy "Fictional unrelated own upload" on storage.objects for insert to authenticated with check(bucket_id='fixture-other' and owner_id=auth.uid()::text);
create policy "Fictional unrelated own update" on storage.objects for update to authenticated using(bucket_id='fixture-other' and owner_id=auth.uid()::text) with check(bucket_id='fixture-other' and owner_id=auth.uid()::text);
create policy "Fictional unrelated own delete" on storage.objects for delete to authenticated using(bucket_id='fixture-other' and owner_id=auth.uid()::text);
