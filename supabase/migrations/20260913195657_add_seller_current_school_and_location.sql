/*
# Add current_school and location columns to sellers

## Overview
Adds two new columns to the `sellers` table to capture the seller's current school
and the location (meeting point) where the sale of a book, pamphlet, or paper will happen.

## 1. Modified Tables

### `sellers`
- `current_school` (text, nullable) - The school the seller currently attends (optional)
- `location` (text, nullable) - The meeting point / point of location for the sale of the book, pamphlet, or paper

## 2. Security
No changes to existing RLS policies. The new columns inherit the existing
seller policies (anyone can register, anyone can view profiles, anyone can update).

## 3. Important Notes
1. Both columns are nullable so existing seller records are not affected.
2. The `location` field is collected at registration time so buyers know where to meet.
3. The `current_school` field is optional, similar to `previous_school`.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sellers' AND column_name = 'current_school'
  ) THEN
    ALTER TABLE sellers ADD COLUMN current_school text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sellers' AND column_name = 'location'
  ) THEN
    ALTER TABLE sellers ADD COLUMN location text;
  END IF;
END $$;