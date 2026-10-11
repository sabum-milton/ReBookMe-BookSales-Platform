/*
# Bound the price a seller can submit

## Overview
Price was only checked for being positive, so a submission could carry an absurd
value that distorts the marketplace and the generated commission and payout columns.

## 1. Changes
- CHECK constraint on `public.books.price` keeping it at or below 10,000,000 (in the
  listing currency). Added NOT VALID so no existing row is re-checked; the table is
  currently empty, and all future inserts and updates are enforced.

## 2. Data Safety
No rows are modified or removed.
*/

ALTER TABLE public.books
  ADD CONSTRAINT books_price_upper_bound CHECK (price <= 10000000) NOT VALID;