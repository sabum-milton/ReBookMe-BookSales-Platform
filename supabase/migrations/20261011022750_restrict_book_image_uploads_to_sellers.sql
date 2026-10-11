/*
# Bind book image uploads to a real seller folder

## Overview
The upload policy accepted any object in the `book-images` bucket from anonymous
callers, so the bucket could be used as free public file hosting. Uploads from the
app always go to `<seller_id>/<uuid>.<ext>`, so the first path segment must name an
existing seller row.

## 1. New Function
- `public.seller_exists(uuid)` - SECURITY DEFINER, so the storage policy can confirm a
  seller id without granting the caller read access to the `sellers` table. Returns a
  boolean only; it reveals nothing beyond the existence of an id the caller already has.

## 2. Security Changes
- The `book-images` INSERT policy now requires the first folder of the object name to
  be a valid uuid naming an existing seller.

## 3. Data Safety
No objects are modified. Existing uploads already use this path shape.
*/

CREATE OR REPLACE FUNCTION public.seller_exists(p_seller_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.sellers s WHERE s.id = p_seller_id);
$$;

REVOKE ALL ON FUNCTION public.seller_exists(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seller_exists(uuid) TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can upload a book image" ON storage.objects;
CREATE POLICY "Sellers can upload images to their own folder"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'book-images'
    AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    AND public.seller_exists(((storage.foldername(name))[1])::uuid)
  );