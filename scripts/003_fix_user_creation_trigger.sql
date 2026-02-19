-- Drop the broken trigger that tries to insert into non-existent public.users table
-- The application uses auth.users with metadata for role management instead

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
