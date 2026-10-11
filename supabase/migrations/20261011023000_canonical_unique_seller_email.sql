/*
# Give seller email addresses one canonical form

## Overview
Seller email is how a buyer reaches a seller. Without a canonical form, two rows
could differ only by case or surrounding spaces, so a lookup could land on the
wrong seller. The app now lowercases and trims before insert; this enforces it in
the database so the rule does not depend on the client remembering.

## 1. Changes
- Unique index on `lower(trim(email))` for `public.sellers`.

## 2. Data Safety
Verified first that no existing rows collide under this normalisation, so the index
builds without touching or losing any row.
*/

CREATE UNIQUE INDEX IF NOT EXISTS sellers_email_canonical_key
  ON public.sellers (lower(trim(email)));