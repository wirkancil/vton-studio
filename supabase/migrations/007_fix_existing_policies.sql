-- Fix existing policies without conflicts
-- This migration only creates policies that don't already exist

-- Function to check if policy exists
CREATE OR REPLACE FUNCTION policy_exists(policy_name text, table_name text)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM pg_policies 
    WHERE policyname = policy_name 
    AND tablename = table_name
  );
END;
$$ LANGUAGE plpgsql;

-- Fix Profiles table policies
DO $$
BEGIN
  IF NOT policy_exists('Users can view own profile', 'profiles') THEN
    CREATE POLICY "Users can view own profile" ON public.profiles
      FOR SELECT USING (auth.uid() = id);
  END IF;
  
  IF NOT policy_exists('Users can update own profile', 'profiles') THEN
    CREATE POLICY "Users can update own profile" ON public.profiles
      FOR UPDATE USING (auth.uid() = id);
  END IF;
  
  IF NOT policy_exists('Users can insert own profile', 'profiles') THEN
    CREATE POLICY "Users can insert own profile" ON public.profiles
      FOR INSERT WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- Add RLS for users table if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' AND tablename = 'users'
  ) THEN
    -- Users table doesn't exist, skip
    RETURN;
  END IF;
  
  -- Enable RLS if not already enabled
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' AND tablename = 'users' AND rowsecurity = true
  ) THEN
    ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
  END IF;
  
  -- Create policies only if they don't exist
  IF NOT policy_exists('Users can view own user record', 'users') THEN
    CREATE POLICY "Users can view own user record" ON public.users
      FOR SELECT USING (auth.uid() = id);
  END IF;
  
  IF NOT policy_exists('Users can update own user record', 'users') THEN
    CREATE POLICY "Users can update own user record" ON public.users
      FOR UPDATE USING (auth.uid() = id);
  END IF;
  
  IF NOT policy_exists('Users can insert own user record', 'users') THEN
    CREATE POLICY "Users can insert own user record" ON public.users
      FOR INSERT WITH CHECK (auth.uid() = id);
  END IF;
END $$;