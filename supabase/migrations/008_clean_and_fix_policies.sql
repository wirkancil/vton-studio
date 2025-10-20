-- Clean up and fix policies by dropping all existing ones first
-- This ensures no conflicts when creating new policies

-- Drop all existing policies on profiles table
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Drop all existing policies on wardrobe_items table  
DROP POLICY IF EXISTS "Users can view own wardrobe items" ON public.wardrobe_items;
DROP POLICY IF EXISTS "Users can insert own wardrobe items" ON public.wardrobe_items;
DROP POLICY IF EXISTS "Users can update own wardrobe items" ON public.wardrobe_items;
DROP POLICY IF EXISTS "Users can delete own wardrobe items" ON public.wardrobe_items;

-- Drop all existing policies on models table
DROP POLICY IF EXISTS "Users can view own models" ON public.models;
DROP POLICY IF EXISTS "Users can insert own models" ON public.models;
DROP POLICY IF EXISTS "Users can update own models" ON public.models;
DROP POLICY IF EXISTS "Users can delete own models" ON public.models;

-- Drop all existing policies on generations table
DROP POLICY IF EXISTS "Users can view own generations" ON public.generations;
DROP POLICY IF EXISTS "Users can insert own generations" ON public.generations;
DROP POLICY IF EXISTS "Users can update own generations" ON public.generations;
DROP POLICY IF EXISTS "Users can delete own generations" ON public.generations;

-- Drop all existing policies on generation_credits table
DROP POLICY IF EXISTS "Users can view own generation credits" ON public.generation_credits;
DROP POLICY IF EXISTS "Users can insert own generation credits" ON public.generation_credits;
DROP POLICY IF EXISTS "Users can update own generation credits" ON public.generation_credits;

-- Drop all existing policies on storage.objects table
DROP POLICY IF EXISTS "Users can upload their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view vton-assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload vton-assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update own vton-assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete own vton-assets" ON storage.objects;

-- Now recreate all policies with correct names and logic

-- Profiles table policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Wardrobe items policies
CREATE POLICY "Users can view own wardrobe items" ON public.wardrobe_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wardrobe items" ON public.wardrobe_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own wardrobe items" ON public.wardrobe_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own wardrobe items" ON public.wardrobe_items
  FOR DELETE USING (auth.uid() = user_id);

-- Models policies
CREATE POLICY "Users can view own models" ON public.models
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own models" ON public.models
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own models" ON public.models
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own models" ON public.models
  FOR DELETE USING (auth.uid() = user_id);

-- Generations policies
CREATE POLICY "Users can view own generations" ON public.generations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own generations" ON public.generations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own generations" ON public.generations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own generations" ON public.generations
  FOR DELETE USING (auth.uid() = user_id);

-- Generation credits policies
CREATE POLICY "Users can view own generation credits" ON public.generation_credits
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own generation credits" ON public.generation_credits
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own generation credits" ON public.generation_credits
  FOR UPDATE USING (auth.uid() = user_id);

-- Storage policies
CREATE POLICY "Anyone can view vton-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'vton-assets');

CREATE POLICY "Authenticated users can upload vton-assets" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Authenticated users can update own vton-assets" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated'
  );

CREATE POLICY "Authenticated users can delete own vton-assets" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated'
  );