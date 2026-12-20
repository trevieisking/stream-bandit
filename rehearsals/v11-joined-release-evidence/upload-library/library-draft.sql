-- Disposable rehearsal, not a migration to the existing Supabase project.
CREATE ROLE v11_fixture_worker;
CREATE ROLE v11_fixture_browser;
CREATE SCHEMA v11_library_rehearsal;
REVOKE ALL ON SCHEMA v11_library_rehearsal FROM PUBLIC;
GRANT USAGE ON SCHEMA v11_library_rehearsal TO v11_fixture_worker;
CREATE TABLE v11_library_rehearsal.drafts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL,
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
 status text NOT NULL DEFAULT 'draft' CHECK (status='draft')
);
CREATE TABLE v11_library_rehearsal.receipts (
 environment text NOT NULL,
 asset text NOT NULL,
 owner_id uuid NOT NULL,
 ready boolean NOT NULL DEFAULT false,
 signed_only boolean NOT NULL DEFAULT false,
 draft_id uuid UNIQUE REFERENCES v11_library_rehearsal.drafts(id),
 PRIMARY KEY(environment,asset)
);
REVOKE ALL ON ALL TABLES IN SCHEMA v11_library_rehearsal FROM PUBLIC;
-- Only the trusted intake service, after checking Mux, can set ready/signed_only.
-- The browser may not supply these fields or an authenticated owner's UUID.
CREATE FUNCTION v11_library_rehearsal.save_verified_draft(
 p_owner uuid, p_environment text, p_asset text, p_title text
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
 v_receipt v11_library_rehearsal.receipts%ROWTYPE;
 v_draft uuid;
BEGIN
 IF p_owner IS NULL OR p_environment IS NULL OR p_asset IS NULL THEN
  RETURN NULL;
 END IF;
 SELECT * INTO v_receipt
 FROM v11_library_rehearsal.receipts
 WHERE environment=p_environment AND asset=p_asset AND owner_id=p_owner
 FOR UPDATE;
 IF NOT FOUND OR NOT v_receipt.ready OR NOT v_receipt.signed_only THEN
  RETURN NULL;
 END IF;
 IF v_receipt.draft_id IS NOT NULL THEN
  RETURN v_receipt.draft_id;
 END IF;
 IF p_title IS NULL OR char_length(btrim(p_title)) NOT BETWEEN 1 AND 160 THEN
  RETURN NULL;
 END IF;
 INSERT INTO v11_library_rehearsal.drafts (owner_id,title)
 VALUES (p_owner,btrim(p_title)) RETURNING id INTO v_draft;
 UPDATE v11_library_rehearsal.receipts SET draft_id=v_draft
 WHERE environment=p_environment AND asset=p_asset AND owner_id=p_owner;
 RETURN v_draft;
END;
$$;
REVOKE ALL ON FUNCTION v11_library_rehearsal.save_verified_draft(uuid,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION v11_library_rehearsal.save_verified_draft(uuid,text,text,text) TO v11_fixture_worker;
