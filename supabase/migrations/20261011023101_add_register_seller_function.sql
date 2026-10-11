/*
# Registration function so sign-up works without public read of seller rows

## Overview
Seller rows are no longer publicly readable, which means an INSERT that returns the
new id can no longer be served to an anonymous client. Registration therefore goes
through a function that inserts the row and returns ONLY the new id, which is the
one value the browser needs to continue the listing flow.

## 1. New Function
- `public.register_seller(...)` - SECURITY DEFINER. Normalises the email to lower
  case and trims whitespace, never accepts `is_verified`, and returns only the new
  seller id. Raises a generic error on a duplicate email so sign-up cannot be used
  to discover which addresses are already registered.

## 2. Data Safety
Nothing is dropped or modified. The direct INSERT policy stays in place for
compatibility.
*/

CREATE OR REPLACE FUNCTION public.register_seller(
  p_name text,
  p_email text,
  p_phone text,
  p_date_of_birth date,
  p_previous_school text DEFAULT NULL,
  p_current_school text DEFAULT NULL,
  p_location text DEFAULT NULL,
  p_whatsapp text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_email text := lower(trim(coalesce(p_email, '')));
BEGIN
  IF length(trim(coalesce(p_name, ''))) = 0
     OR v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
     OR length(trim(coalesce(p_phone, ''))) = 0
     OR p_date_of_birth IS NULL THEN
    RAISE EXCEPTION 'invalid_registration_details';
  END IF;

  INSERT INTO public.sellers (
    name, email, phone, date_of_birth,
    previous_school, current_school, location, whatsapp, is_verified
  ) VALUES (
    trim(p_name), v_email, trim(p_phone), p_date_of_birth,
    nullif(trim(coalesce(p_previous_school, '')), ''),
    nullif(trim(coalesce(p_current_school, '')), ''),
    nullif(trim(coalesce(p_location, '')), ''),
    nullif(trim(coalesce(p_whatsapp, '')), ''),
    false
  )
  RETURNING id INTO v_id;

  RETURN v_id;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'registration_failed';
END;
$$;

REVOKE ALL ON FUNCTION public.register_seller(text, text, text, date, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_seller(text, text, text, date, text, text, text, text) TO anon, authenticated;