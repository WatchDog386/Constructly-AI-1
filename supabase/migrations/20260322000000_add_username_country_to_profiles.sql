-- Add separate username and country columns to profiles.
-- Previously the register page concatenated "name | company | country"
-- into the single name column; new sign-ups store each field separately.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username text,
  ADD COLUMN IF NOT EXISTS country text;
