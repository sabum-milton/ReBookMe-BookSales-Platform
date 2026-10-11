/*
# Allow sellers to upload book cover photos

## Overview
The first version of the storage policies restricted uploads to moderators. Sellers do
not sign in before submitting a listing, so that would have blocked every real photo
upload and left the upload field unusable. This migration opens uploading to the public
key while keeping the risky operations (replacing and deleting files) moderator-only.

## 1. Security Changes

### `storage.objects` - bucket `book-images`
- INSERT: now allowed for `anon` and `authenticated` (sellers uploading a cover photo).
- UPDATE: still moderator-only (no overwriting another user's image).
- DELETE: still moderator-only (no removing another user's image).
- SELECT: unchanged, public read.

## 2. Why This Is Acceptable
- The bucket itself enforces the limits: 5 MB maximum per file, and only JPEG, PNG,
  WebP or GIF. A non-image or oversized upload is rejected by storage before it lands.
- An uploaded image is never shown in the catalogue until a moderator approves the
  listing it belongs to, so unapproved uploads are not publicly discoverable.
- This matches the trust model already in place for submissions: anyone may submit a
  listing or register as a seller, and the platform relies on review, not sign-in.
- The worst case is wasted storage space, not data loss or exposure of private data.

## 3. Important Notes
1. If upload abuse ever becomes a problem, flip the INSERT policy back to
   `public.is_moderator()` and have sellers send photos over WhatsApp instead.
2. Idempotent and safe to re-run.
*/

DROP POLICY IF EXISTS "Moderators can upload book images" ON storage.objects;

DROP POLICY IF EXISTS "Anyone can upload a book image" ON storage.objects;
CREATE POLICY "Anyone can upload a book image"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'book-images');
