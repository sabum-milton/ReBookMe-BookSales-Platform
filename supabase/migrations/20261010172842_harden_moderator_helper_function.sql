/*
# Harden the moderator helper function

## Overview
`public.is_moderator()` was created as a SECURITY DEFINER function, which means it
runs with elevated privileges. It only reads the caller's own JWT, so it does not need
those privileges. Switching it to SECURITY INVOKER removes the elevated surface, and
restricting EXECUTE to signed-in users keeps it off the public API.

## 1. Security Changes
- `is_moderator()` is recreated as SECURITY INVOKER (runs with the caller's rights).
- EXECUTE is revoked from the public/anon role and granted only to `authenticated`,
  because only signed-in accounts can ever be moderators.
- Behaviour is unchanged for the `books` and `storage.objects` policies that use it.

## 2. Important Notes
1. No table, column or policy is altered other than the function's security attributes.
2. Idempotent and safe to re-run.
*/

CREATE OR REPLACE FUNCTION public.is_moderator()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('moderator', 'admin'),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_moderator() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_moderator() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_moderator() TO authenticated;
