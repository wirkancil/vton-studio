-- Final fix for all policy conflicts
-- This migration assumes tables already exist and only handles policies

-- Enable RLS on all tables (safely)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'profiles') THEN
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'wardrobe_items') THEN
    ALTER TABLE public.wardrobe_items ENABLE ROW LEVEL SECURITY;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'models') THEN
    ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'generations') THEN
    ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'generation_credits') THEN
    ALTER TABLE public.generation_credits ENABLE ROW LEVEL SECURITY;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'users') THEN
    ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Function to safely create policy (drop if exists first)
CREATE OR REPLACE FUNCTION create_policy_safe(
  policy_name text,
  table_name text,
  policy_command text,
  policy_using text DEFAULT NULL,
  policy_with_check text DEFAULT NULL,
  table_schema text DEFAULT 'public'
)
RETURNS VOID AS $$
BEGIN
  -- Drop existing policy if it exists
  EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', policy_name, table_schema, table_name);
  
  -- Create new policy
  IF policy_using IS NOT NULL AND policy_with_check IS NOT NULL THEN
    EXECUTE format('CREATE POLICY %I ON %I.%I %s USING (%s) WITH CHECK (%s)', 
      policy_name, table_schema, table_name, policy_command, policy_using, policy_with_check);
  ELSIF policy_using IS NOT NULL THEN
    EXECUTE format('CREATE POLICY %I ON %I.%I %s USING (%s)', 
      policy_name, table_schema, table_name, policy_command, policy_using);
  ELSIF policy_with_check IS NOT NULL THEN
    EXECUTE format('CREATE POLICY %I ON %I.%I %s WITH CHECK (%s)', 
      policy_name, table_schema, table_name, policy_command, policy_with_check);
  ELSE
    EXECUTE format('CREATE POLICY %I ON %I.%I %s', 
      policy_name, table_schema, table_name, policy_command);
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Recreate all policies safely
SELECT create_policy_safe('Users can view own profile', 'profiles', 'FOR SELECT', 'auth.uid() = id');
SELECT create_policy_safe('Users can update own profile', 'profiles', 'FOR UPDATE', 'auth.uid() = id');
SELECT create_policy_safe('Users can insert own profile', 'profiles', 'FOR INSERT', NULL, 'auth.uid() = id');

-- Wardrobe items policies
SELECT create_policy_safe('Users can view own wardrobe items', 'wardrobe_items', 'FOR SELECT', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can insert own wardrobe items', 'wardrobe_items', 'FOR INSERT', NULL, 'auth.uid() = user_id');
SELECT create_policy_safe('Users can update own wardrobe items', 'wardrobe_items', 'FOR UPDATE', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can delete own wardrobe items', 'wardrobe_items', 'FOR DELETE', 'auth.uid() = user_id');

-- Models policies
SELECT create_policy_safe('Users can view own models', 'models', 'FOR SELECT', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can insert own models', 'models', 'FOR INSERT', NULL, 'auth.uid() = user_id');
SELECT create_policy_safe('Users can update own models', 'models', 'FOR UPDATE', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can delete own models', 'models', 'FOR DELETE', 'auth.uid() = user_id');

-- Generations policies
SELECT create_policy_safe('Users can view own generations', 'generations', 'FOR SELECT', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can insert own generations', 'generations', 'FOR INSERT', NULL, 'auth.uid() = user_id');
SELECT create_policy_safe('Users can update own generations', 'generations', 'FOR UPDATE', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can delete own generations', 'generations', 'FOR DELETE', 'auth.uid() = user_id');

-- Generation credits policies
SELECT create_policy_safe('Users can view own generation credits', 'generation_credits', 'FOR SELECT', 'auth.uid() = user_id');
SELECT create_policy_safe('Users can insert own generation credits', 'generation_credits', 'FOR INSERT', NULL, 'auth.uid() = user_id');
SELECT create_policy_safe('Users can update own generation credits', 'generation_credits', 'FOR UPDATE', 'auth.uid() = user_id');

-- Users table policies (new)
SELECT create_policy_safe('Users can view own user record', 'users', 'FOR SELECT', 'auth.uid() = id');
SELECT create_policy_safe('Users can update own user record', 'users', 'FOR UPDATE', 'auth.uid() = id');
SELECT create_policy_safe('Users can insert own user record', 'users', 'FOR INSERT', NULL, 'auth.uid() = id');

-- Storage policies
SELECT create_policy_safe('Anyone can view vton-assets', 'objects', 'FOR SELECT', 'bucket_id = ''vton-assets''', NULL, 'storage');
SELECT create_policy_safe('Authenticated users can upload vton-assets', 'objects', 'FOR INSERT', NULL, 'bucket_id = ''vton-assets'' AND auth.role() = ''authenticated''', 'storage');
SELECT create_policy_safe('Authenticated users can update own vton-assets', 'objects', 'FOR UPDATE', 'bucket_id = ''vton-assets'' AND auth.role() = ''authenticated''', NULL, 'storage');
SELECT create_policy_safe('Authenticated users can delete own vton-assets', 'objects', 'FOR DELETE', 'bucket_id = ''vton-assets'' AND auth.role() = ''authenticated''', NULL, 'storage');

-- Clean up function
DROP FUNCTION create_policy_safe(text, text, text, text, text, text);