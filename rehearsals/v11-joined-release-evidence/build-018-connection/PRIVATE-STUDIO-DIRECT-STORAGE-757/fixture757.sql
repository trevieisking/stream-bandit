-- Fixture-only old version metadata columns; old V1/V2 functions are not replaced.
alter table public.sb_v11_release_candidates add column group_manifest jsonb, add column created_at timestamptz not null default clock_timestamp();
