-- Fix for RLS policies that already exist
-- This migration uses DROP POLICY IF EXISTS before CREATE POLICY to avoid conflicts

-- Profiles table policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Wardrobe items policies
DROP POLICY IF EXISTS "Users can view own wardrobe items" ON public.wardrobe_items;
CREATE POLICY "Users can view own wardrobe items" ON public.wardrobe_items
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own wardrobe items" ON public.wardrobe_items;
CREATE POLICY "Users can insert own wardrobe items" ON public.wardrobe_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own wardrobe items" ON public.wardrobe_items;
CREATE POLICY "Users can update own wardrobe items" ON public.wardrobe_items
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own wardrobe items" ON public.wardrobe_items;
CREATE POLICY "Users can delete own wardrobe items" ON public.wardrobe_items
  FOR DELETE USING (auth.uid() = user_id);

-- Models policies
DROP POLICY IF EXISTS "Users can view own models" ON public.models;
CREATE POLICY "Users can view own models" ON public.models
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own models" ON public.models;
CREATE POLICY "Users can insert own models" ON public.models
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own models" ON public.models;
CREATE POLICY "Users can update own models" ON public.models
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own models" ON public.models;
CREATE POLICY "Users can delete own models" ON public.models
  FOR DELETE USING (auth.uid() = user_id);

-- Generations policies
DROP POLICY IF EXISTS "Users can view own generations" ON public.generations;
CREATE POLICY "Users can view own generations" ON public.generations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own generations" ON public.generations;
CREATE POLICY "Users can insert own generations" ON public.generations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own generations" ON public.generations;
CREATE POLICY "Users can update own generations" ON public.generations
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own generations" ON public.generations;
CREATE POLICY "Users can delete own generations" ON public.generations
  FOR DELETE USING (auth.uid() = user_id);

-- Generation credits policies
DROP POLICY IF EXISTS "Users can view own generation credits" ON public.generation_credits;
CREATE POLICY "Users can view own generation credits" ON public.generation_credits
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own generation credits" ON public.generation_credits;
CREATE POLICY "Users can insert own generation credits" ON public.generation_credits
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own generation credits" ON public.generation_credits;
CREATE POLICY "Users can update own generation credits" ON public.generation_credits
  FOR UPDATE USING (auth.uid() = user_id);

-- Storage policies
DROP POLICY IF EXISTS "Anyone can view vton-assets" ON storage.objects;
CREATE POLICY "Anyone can view vton-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'vton-assets');

DROP POLICY IF EXISTS "Authenticated users can upload vton-assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload vton-assets" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated'
  );

DROP POLICY IF EXISTS "Authenticated users can update own vton-assets" ON storage.objects;
CREATE POLICY "Authenticated users can update own vton-assets" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated'
  );

DROP POLICY IF EXISTS "Authenticated users can delete own vton-assets" ON storage.objects;
CREATE POLICY "Authenticated users can delete own vton-assets" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated'
  );