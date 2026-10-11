/*
# Extend ReBookMe into a discovery and trust layer

## Overview
Adds the fields and rules needed for ReBookMe to work as a discovery and trust
layer: students browse and search academic materials, open a detailed listing,
see concrete trust indicators, and contact the seller directly on WhatsApp.

## 1. Modified Tables

### `sellers`
- `whatsapp` (text, nullable) - WhatsApp contact number used for the contact button
- `is_verified` (boolean, not null, default false) - Set by the platform owner once a seller is verified

### `books`
- `material_type` (text, default 'Textbook') - Textbook, Academic Book, Pamphlet, Notes, Lab Manual, Question Paper, Other
- `author` (text, nullable) - Author of the material
- `edition` (text, nullable) - Edition or year
- `condition` (text, default 'Good') - Like New, Good, Fair, Poor
- `delivery_option` (text, default 'Pickup') - Pickup, Delivery, Both
- `image_url` (text, nullable) - Photo of the material
- `additional_info` (text, nullable) - Free-text notes from the seller
- `listing_status` (text, default 'pending') - pending, approved, rejected
- `reviewed_at` (timestamptz, nullable) - When the owner reviewed the listing

## 2. Data Safety
- The `listing_status` column is added with a temporary default of 'approved' so that
  listings already in the database remain visible, then the default is switched to
  'pending' so that every new submission waits for review.
- No columns, rows, or tables are removed.

## 3. Security and Access Rules
- Buyers can only see listings that are both `status = 'available'` AND
  `listing_status = 'approved'`. Pending submissions are not publicly visible.
- New submissions are forced to `listing_status = 'pending'` by the INSERT policy,
  so a listing cannot publish itself by supplying 'approved'.
- Seller email addresses and dates of birth are no longer readable with the public
  key. Contact details needed for buying (name, phone, WhatsApp, school, location)
  remain readable.
- No existing policy is weakened.

## 4. Important Notes
1. Listing review happens from the database dashboard until an owner dashboard exists.
2. The `condition` column name is a non-reserved keyword in PostgreSQL and is safe as
   a column name.
3. All statements are idempotent and safe to re-run.
*/

-- ---------------------------------------------------------------
-- Sellers: WhatsApp contact and verification flag
-- ---------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sellers' AND column_name = 'whatsapp'
  ) THEN
    ALTER TABLE sellers ADD COLUMN whatsapp text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sellers' AND column_name = 'is_verified'
  ) THEN
    ALTER TABLE sellers ADD COLUMN is_verified boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- ---------------------------------------------------------------
-- Books: listing detail fields and review workflow
-- ---------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'material_type'
  ) THEN
    ALTER TABLE books ADD COLUMN material_type text DEFAULT 'Textbook';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'author'
  ) THEN
    ALTER TABLE books ADD COLUMN author text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'edition'
  ) THEN
    ALTER TABLE books ADD COLUMN edition text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'condition'
  ) THEN
    ALTER TABLE books ADD COLUMN condition text DEFAULT 'Good';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'delivery_option'
  ) THEN
    ALTER TABLE books ADD COLUMN delivery_option text DEFAULT 'Pickup';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE books ADD COLUMN image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'additional_info'
  ) THEN
    ALTER TABLE books ADD COLUMN additional_info text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'listing_status'
  ) THEN
    ALTER TABLE books ADD COLUMN listing_status text DEFAULT 'approved';
    ALTER TABLE books ALTER COLUMN listing_status SET DEFAULT 'pending';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE books ADD COLUMN reviewed_at timestamptz;
  END IF;
END $$;

-- ---------------------------------------------------------------
-- Value constraints (NOT VALID so pre-existing rows are never blocked)
-- ---------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'books_material_type_check') THEN
    ALTER TABLE books ADD CONSTRAINT books_material_type_check
      CHECK (material_type IN ('Textbook', 'Academic Book', 'Pamphlet', 'Notes', 'Lab Manual', 'Question Paper', 'Other'))
      NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'books_condition_check') THEN
    ALTER TABLE books ADD CONSTRAINT books_condition_check
      CHECK (condition IN ('Like New', 'Good', 'Fair', 'Poor'))
      NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'books_delivery_option_check') THEN
    ALTER TABLE books ADD CONSTRAINT books_delivery_option_check
      CHECK (delivery_option IN ('Pickup', 'Delivery', 'Both'))
      NOT VALID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'books_listing_status_check') THEN
    ALTER TABLE books ADD CONSTRAINT books_listing_status_check
      CHECK (listing_status IN ('pending', 'approved', 'rejected'))
      NOT VALID;
  END IF;
END $$;

-- ---------------------------------------------------------------
-- Indexes for the discovery filters
-- ---------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_books_listing_status ON books(listing_status);
CREATE INDEX IF NOT EXISTS idx_books_material_type ON books(material_type);
CREATE INDEX IF NOT EXISTS idx_books_condition ON books(condition);

-- ---------------------------------------------------------------
-- Buyers only see reviewed, available listings
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view available books" ON books;
DROP POLICY IF EXISTS "Anyone can view approved available books" ON books;
CREATE POLICY "Anyone can view approved available books"
  ON books FOR SELECT
  TO anon, authenticated
  USING (status = 'available' AND listing_status = 'approved');

-- ---------------------------------------------------------------
-- Submissions always enter the review queue
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can create book listings" ON books;
DROP POLICY IF EXISTS "Anyone can submit book listings" ON books;
CREATE POLICY "Anyone can submit book listings"
  ON books FOR INSERT
  TO anon, authenticated
  WITH CHECK (listing_status = 'pending' AND status = 'available');

-- ---------------------------------------------------------------
-- Privacy: keep seller email and date of birth out of public reach
-- ---------------------------------------------------------------
REVOKE SELECT ON sellers FROM anon, authenticated;
GRANT SELECT (
  id,
  name,
  phone,
  whatsapp,
  previous_school,
  current_school,
  location,
  is_verified,
  created_at
) ON sellers TO anon, authenticated;
