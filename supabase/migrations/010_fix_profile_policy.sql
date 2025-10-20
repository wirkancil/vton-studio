-- Migration untuk memperbaiki konflik kebijakan pada tabel profiles
-- Hapus kebijakan yang ada jika ada
DO $$
BEGIN
    -- Hapus kebijakan yang mungkin menyebabkan konflik
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename = 'profiles' 
        AND policyname = 'Users can view own profile'
    ) THEN
        EXECUTE 'DROP POLICY "Users can view own profile" ON public.profiles';
    END IF;
    
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename = 'profiles' 
        AND policyname = 'Users can update own profile'
    ) THEN
        EXECUTE 'DROP POLICY "Users can update own profile" ON public.profiles';
    END IF;
    
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename = 'profiles' 
        AND policyname = 'Users can insert own profile'
    ) THEN
        EXECUTE 'DROP POLICY "Users can insert own profile" ON public.profiles';
    END IF;
END $$;

-- Buat ulang kebijakan dengan nama yang sama
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);