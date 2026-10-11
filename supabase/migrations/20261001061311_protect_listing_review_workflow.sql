/*
# Protect the listing review workflow

## Overview
The platform now requires every submission to be reviewed before it appears publicly.
Two pre-existing policies made that requirement meaningless: the `books` table allowed
anyone using the public key to update or delete any listing, and the `sellers` table
allowed anyone to update any seller profile. A direct call to the database could set a
listing to "approved" without review, or set a seller to "verified" without verification.

## 1. Security Changes

### `books`
- Removed the UPDATE policy "Sellers can update own books"
- Removed the DELETE policy "Sellers can delete own books"
- Kept the SELECT policy (approved + available listings are public)
- Kept the INSERT policy (submissions must enter as 'pending')

### `sellers`
- Removed the UPDATE policy "Sellers can update own profile"
- Kept the SELECT policy (contact details buyers need remain readable)
- Kept the INSERT policy (anyone can register as a seller)

## 2. Why This Is Safe
- No legitimate client needs these permissions today. The app only reads listings,
  inserts a new seller, and inserts a new pending listing. Nothing in the app updates
  or deletes an existing row.
- Removing write access does NOT remove or alter any existing data. It only stops
  unauthorised writes.
- Reviewing and approving listings is done through the database dashboard, which runs
  with elevated privileges and is unaffected by these policies.

## 3. Important Notes
1. When a seller dashboard is built later, UPDATE and DELETE should be reintroduced with
   a real ownership check (for example `auth.uid() = seller_id`), not `USING (true)`.
2. All statements are idempotent and safe to re-run.
*/

DROP POLICY IF EXISTS "Sellers can update own books" ON books;
DROP POLICY IF EXISTS "Sellers can delete own books" ON books;

DROP POLICY IF EXISTS "Sellers can update own profile" ON sellers;
