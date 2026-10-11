/*
# Restrict public read access to seller contact details

## Overview
The `sellers` SELECT policy was `USING (true)` for the `anon` role, which let anyone
holding the public key download the name, phone number, WhatsApp number, meeting
location and schools of every registered seller, including sellers whose listings were
never approved.

## 1. Security Changes
- Replaced "Sellers can view own profile" (USING true) with a policy that exposes a
  seller row only while that seller has at least one approved, available listing. This
  is exactly what the public catalogue join needs, so no buyer-facing feature changes.
- Added a separate moderator-only SELECT policy so the review dashboard can still read
  the seller behind every submission, including pending and rejected ones.

## 2. Data Safety
No column, row or table is altered. Read access is narrowed only.
*/

DROP POLICY IF EXISTS "Sellers can view own profile" ON sellers;

DROP POLICY IF EXISTS "Published sellers are publicly readable" ON sellers;
CREATE POLICY "Published sellers are publicly readable"
  ON sellers FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM books b
      WHERE b.seller_id = sellers.id
        AND b.status = 'available'
        AND b.listing_status = 'approved'
    )
  );

DROP POLICY IF EXISTS "Moderators can view all sellers" ON sellers;
CREATE POLICY "Moderators can view all sellers"
  ON sellers FOR SELECT
  TO authenticated
  USING (public.is_moderator());