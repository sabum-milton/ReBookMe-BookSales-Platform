/*
# Make the verification flag genuinely unwritable by the public roles

## Overview
A column-level REVOKE has no effect while the table-level INSERT grant is still in
place, so the earlier revoke of `is_verified` did not bite. This replaces the
table-level INSERT grant with per-column grants that simply omit `is_verified`.
The row policy already rejects `is_verified = true`; this closes the grant too.

## 1. Security Changes
- `anon` and `authenticated` lose table-level INSERT on `public.sellers`.
- They are re-granted INSERT on every column except `is_verified`.

## 2. Data Safety
Registration is unaffected: it runs through `public.register_seller`, and a direct
insert of the normal profile columns still works.
*/

REVOKE INSERT ON public.sellers FROM anon, authenticated;

GRANT INSERT (id, name, email, phone, date_of_birth, previous_school,
              current_school, location, whatsapp, created_at, updated_at)
  ON public.sellers TO anon, authenticated;