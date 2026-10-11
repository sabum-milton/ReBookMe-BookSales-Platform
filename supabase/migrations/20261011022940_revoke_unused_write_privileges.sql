/*
# Remove write privileges nothing in the app uses

## Overview
`anon` and `authenticated` held table-level UPDATE and DELETE grants that no policy
needs. Defence in depth: if a future policy is added carelessly, the grant is no
longer sitting there waiting to be used.

## 1. Security Changes
- `anon` loses UPDATE and DELETE on `books` (only moderators, who are authenticated,
  ever change a listing's status).
- `anon` and `authenticated` lose UPDATE and DELETE on `sellers`; nothing in the app
  edits or removes a seller row.

## 2. Data Safety
Read and insert paths are untouched. Moderator review still works because
`authenticated` keeps UPDATE and DELETE on `books`.
*/

REVOKE UPDATE, DELETE ON public.books FROM anon;
REVOKE UPDATE, DELETE ON public.sellers FROM anon, authenticated;