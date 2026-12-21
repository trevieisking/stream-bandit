-- Reversible pause proposal, not executed. Keep existing private drafts intact.
begin;
revoke execute on function public.sb_v11_get_video_page_draft() from authenticated;
revoke execute on function public.sb_v11_save_video_page_draft(integer,text,uuid[]) from authenticated;
revoke execute on function sb_v11_draft_private.read_own() from authenticated;
revoke execute on function sb_v11_draft_private.save_own(integer,text,uuid[]) from authenticated;
commit;
