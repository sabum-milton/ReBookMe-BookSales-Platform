/*
# Book submission, approval workflow and public catalogue

## Overview
Extends the existing ReBookMe `books` table with the two fields the submission form
was missing (grade/class and a rejection reason), creates a public image storage
bucket for book cover photos, and introduces a moderation layer so that the platform
owner can approve, reject, edit and mark listings as sold from a protected dashboard.

Nothing is deleted. No existing table is dropped or renamed, and no existing security
rule is weakened. Existing listings keep their current data and visibility.

## 1. Modified Tables

### `books`
- `grade` (text, nullable) - The class or grade the material is written for, e.g.
  "Form 3", "Form 5", "Lower Sixth", "Upper Sixth", "Year 1". Nullable so existing
  listings are unaffected. Used by the new grade filter in the public catalogue.
- `rejection_reason` (text, nullable) - Optional note explaining why a submission was
  rejected. Visible only to moderators.

## 2. New Storage

### Bucket `book-images` (public read, public bucket)
- Stores book cover photos uploaded by sellers.
- 5 MB per file limit.
- Allowed file types: JPEG, PNG, WebP, GIF.
- Public so the catalogue can display covers directly.
- Uploading, replacing and deleting files is restricted to moderators (see below).

## 3. Security Changes

### Moderator detection
- New helper function `public.is_moderator()` - returns true when the signed-in user's
  `app_metadata.role` equals `'moderator'` or `'admin'`.
- `app_metadata` is chosen deliberately: it is NOT editable by the user (unlike
  `user_metadata`), so a regular account cannot promote itself to moderator.

### `books` - added moderator policies (additive only)
- Moderators may read every listing (any status).
- Moderators may update any listing (approve, reject, edit, mark sold).
- Moderators may delete any listing.
- The two existing public policies are left exactly as they are:
  - "Anyone can view approved available books" (public catalogue read)
  - "Anyone can submit book listings" (submissions must enter as 'pending')

### `storage.objects` - `book-images` bucket policies
- Public read of files in the bucket.
- Insert / update / delete restricted to moderators.

## 4. Real-time
- `books` is added to the `supabase_realtime` publication so the public catalogue can
  refresh automatically when a listing is approved, rejected or marked sold.

## 5. Important Notes
1. To make an account a moderator, a user must first be created in Supabase
   Authentication, then that account's `app_metadata` must be set to
   `{"role": "moderator"}`. This is intentionally not possible from the browser.
2. All statements are idempotent and safe to re-run.
*/

-- ---------------------------------------------------------------
-- Books: grade / class and rejection reason
-- ---------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'grade'
  ) THEN
    ALTER TABLE books ADD COLUMN grade text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'rejection_reason'
  ) THEN
    ALTER TABLE books ADD COLUMN rejection_reason text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_books_grade ON books(grade);

-- ---------------------------------------------------------------
-- Moderator helper: app_metadata is user-immutable, so it is safe to
-- base authorization on it.
-- ---------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_moderator()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('moderator', 'admin'),
    false
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_moderator() TO anon, authenticated;

-- ---------------------------------------------------------------
-- Moderator policies on books (additive; public policies untouched)
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "Moderators can view all listings" ON books;
CREATE POLICY "Moderators can view all listings"
  ON books FOR SELECT
  TO authenticated
  USING (public.is_moderator());

DROP POLICY IF EXISTS "Moderators can update listings" ON books;
CREATE POLICY "Moderators can update listings"
  ON books FOR UPDATE
  TO authenticated
  USING (public.is_moderator())
  WITH CHECK (public.is_moderator());

DROP POLICY IF EXISTS "Moderators can delete listings" ON books;
CREATE POLICY "Moderators can delete listings"
  ON books FOR DELETE
  TO authenticated
  USING (public.is_moderator());

-- ---------------------------------------------------------------
-- Storage bucket for book cover photos
-- ---------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'book-images',
  'book-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view book images" ON storage.objects;
CREATE POLICY "Public can view book images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'book-images');

DROP POLICY IF EXISTS "Moderators can upload book images" ON storage.objects;
CREATE POLICY "Moderators can upload book images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'book-images' AND public.is_moderator());

DROP POLICY IF EXISTS "Moderators can replace book images" ON storage.objects;
CREATE POLICY "Moderators can replace book images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'book-images' AND public.is_moderator())
  WITH CHECK (bucket_id = 'book-images' AND public.is_moderator());

DROP POLICY IF EXISTS "Moderators can delete book images" ON storage.objects;
CREATE POLICY "Moderators can delete book images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'book-images' AND public.is_moderator());

-- ---------------------------------------------------------------
-- Real-time: let the catalogue react to review decisions
-- ---------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'books'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE books;
  END IF;
END $$;
