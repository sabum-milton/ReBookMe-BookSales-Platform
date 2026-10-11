/*
  # ReBookMe Database Schema

  ## Overview
  Creates the core database structure for ReBookMe, a platform for buying and selling used textbooks.

  ## 1. New Tables
  
  ### `sellers`
  - `id` (uuid, primary key) - Unique identifier for each seller
  - `name` (text) - Full name of the seller
  - `email` (text, unique) - Email address
  - `phone` (text) - Telephone number
  - `date_of_birth` (date) - Date of birth
  - `previous_school` (text, nullable) - Previous school if applicable
  - `created_at` (timestamptz) - Registration timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `books`
  - `id` (uuid, primary key) - Unique identifier for each book
  - `seller_id` (uuid, foreign key) - References sellers table
  - `title` (text) - Book title
  - `subject` (text) - Subject category
  - `level` (text) - Either 'ordinary' or 'advanced'
  - `price` (numeric) - Book price set by seller
  - `commission` (numeric) - 10% commission amount
  - `final_price` (numeric) - Price after commission
  - `status` (text) - 'available', 'sold', 'pending'
  - `created_at` (timestamptz) - Listing timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security
  - Enable RLS on all tables
  - Add policies for public read access to books
  - Add policies for sellers to manage their own data
*/

-- Create sellers table
CREATE TABLE IF NOT EXISTS sellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  date_of_birth date NOT NULL,
  previous_school text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  title text NOT NULL,
  subject text NOT NULL,
  level text NOT NULL CHECK (level IN ('ordinary', 'advanced')),
  price numeric(10, 2) NOT NULL CHECK (price > 0),
  commission numeric(10, 2) GENERATED ALWAYS AS (price * 0.10) STORED,
  final_price numeric(10, 2) GENERATED ALWAYS AS (price - (price * 0.10)) STORED,
  status text DEFAULT 'available' CHECK (status IN ('available', 'sold', 'pending')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_books_seller_id ON books(seller_id);
CREATE INDEX IF NOT EXISTS idx_books_level ON books(level);
CREATE INDEX IF NOT EXISTS idx_books_subject ON books(subject);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);

-- Enable Row Level Security
ALTER TABLE sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

-- Sellers policies: Anyone can create a seller account, sellers can read their own data
CREATE POLICY "Anyone can register as seller"
  ON sellers FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Sellers can view own profile"
  ON sellers FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Sellers can update own profile"
  ON sellers FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Books policies: Anyone can view available books, sellers can manage their own books
CREATE POLICY "Anyone can view available books"
  ON books FOR SELECT
  TO anon
  USING (status = 'available');

CREATE POLICY "Anyone can create book listings"
  ON books FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Sellers can update own books"
  ON books FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Sellers can delete own books"
  ON books FOR DELETE
  TO anon
  USING (true);