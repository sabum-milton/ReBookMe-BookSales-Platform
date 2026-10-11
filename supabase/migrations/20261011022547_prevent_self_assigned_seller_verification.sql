/*
# Stop sellers from marking themselves verified

## Overview
`is_verified` drives the "Verified seller" trust badge buyers see on a listing. The
registration INSERT policy was `WITH CHECK (true)` and the column was included in the
public role's insert grant, so a self-registering seller could submit
`is_verified: true` and forge the badge.

## 1. Security Changes
- The registration INSERT policy now requires `is_verified IS NOT TRUE`.
- INSERT and UPDATE on the `is_verified` column are revoked from `anon` and
  `authenticated`, so the flag can only ever be set with elevated privileges
  (the Supabase dashboard / service role).

## 2. Data Safety
No existing row is changed. Registration continues to work because the app never
sends this column.
*/

DROP POLICY IF EXISTS "Anyone can register as seller" ON sellers;
CREATE POLICY "Anyone can register as seller"
  ON sellers FOR INSERT
  TO anon, authenticated
  WITH CHECK (is_verified IS NOT TRUE);

REVOKE INSERT (is_verified) ON sellers FROM anon, authenticated;
REVOKE UPDATE (is_verified) ON sellers FROM anon, authenticated;