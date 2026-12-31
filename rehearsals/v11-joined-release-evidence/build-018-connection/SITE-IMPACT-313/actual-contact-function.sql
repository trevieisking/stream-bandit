CREATE OR REPLACE FUNCTION public.sb_v11_insert_site_contact(p_owner uuid, p_site uuid, p_request uuid, p_id uuid, p_contact jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE changed integer; field text;
BEGIN
 IF p_owner IS NULL OR p_site IS NULL OR p_request IS NULL OR p_id IS NULL OR p_contact IS NULL OR pg_catalog.jsonb_typeof(p_contact)<>'object' OR pg_catalog.octet_length(p_contact::text)>265000 THEN RETURN 0; END IF;
 IF (SELECT pg_catalog.count(*) FROM pg_catalog.jsonb_object_keys(p_contact))<>7 OR NOT(p_contact ?& ARRAY['topic','rating','body','feedbackDate','senderName','replyEmail','screenshot']) THEN RETURN 0; END IF;
 FOREACH field IN ARRAY ARRAY['topic','body','feedbackDate','senderName','replyEmail','screenshot'] LOOP
  IF pg_catalog.jsonb_typeof(p_contact->field)<>'string' THEN RETURN 0; END IF;
 END LOOP;
 IF p_contact->>'topic' NOT IN ('bug','rating','praise','concern','idea','other') OR pg_catalog.char_length(pg_catalog.btrim(p_contact->>'body'))<1 OR pg_catalog.char_length(p_contact->>'body')>250 OR pg_catalog.char_length(p_contact->>'senderName')>80 OR pg_catalog.char_length(p_contact->>'replyEmail')>254 OR pg_catalog.char_length(p_contact->>'screenshot')>250000 THEN RETURN 0; END IF;
 IF p_contact->>'topic'='rating' THEN
  IF pg_catalog.jsonb_typeof(p_contact->'rating')<>'number' OR (p_contact->>'rating')!~'^[1-5]$' THEN RETURN 0; END IF;
 ELSIF pg_catalog.jsonb_typeof(p_contact->'rating')<>'null' THEN RETURN 0; END IF;
 IF (p_contact->>'feedbackDate')!~'^[0-9]{4}-[0-9]{2}-[0-9]{2}$' OR pg_catalog.to_char((p_contact->>'feedbackDate')::date,'YYYY-MM-DD')<>p_contact->>'feedbackDate' THEN RETURN 0; END IF;
 IF p_contact->>'screenshot'<>'' AND (p_contact->>'screenshot')!~'^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$' THEN RETURN 0; END IF;
 IF p_contact->>'replyEmail'<>'' AND (p_contact->>'replyEmail')!~'^[^[:space:]@<>]+@[^[:space:]@<>]+\.[^[:space:]@<>]+$' THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_profiles WHERE id=p_owner AND account_status='active' AND (role='admin' OR admin_level='owner') FOR UPDATE; IF NOT FOUND THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_site_pages WHERE id=p_site AND owner_id=p_owner AND status='draft' AND page_type='v11_account_draft' AND slug='v11-account-draft-'||p_owner::text FOR UPDATE; IF NOT FOUND THEN RETURN 0; END IF;
 IF (SELECT pg_catalog.count(*) FROM public.sb_v11_site_contact_receipts WHERE owner_id=p_owner AND site_id=p_site)>=20 THEN RETURN 0; END IF;
 INSERT INTO public.sb_v11_site_contact_receipts(id,owner_id,site_id,request_id,contact) VALUES(p_id,p_owner,p_site,p_request,p_contact) ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS changed=ROW_COUNT;RETURN changed;
 EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN RETURN 0;
END;
$function$

