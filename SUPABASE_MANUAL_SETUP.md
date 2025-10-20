# Supabase Manual Setup Guide

This guide provides step-by-step instructions to manually set up your Supabase database for the VTON application.

## Prerequisites

1. You have created a Supabase project
2. You have updated your `.env.local` file with your Supabase credentials
3. You have run `npm run setup-supabase` to configure environment variables

## Database Setup

Based on the test results, you need to create the following tables and storage bucket:

### 1. Create Missing Tables

Log in to your Supabase dashboard and navigate to the SQL Editor. Run the following SQL commands:

```sql
-- Create models table (user models for try-on)
CREATE TABLE IF NOT EXISTS public.models (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create generation_credits table
CREATE TABLE IF NOT EXISTS public.generation_credits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  credits_remaining INTEGER NOT NULL DEFAULT 5,
  last_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Create Storage Bucket

In the Supabase dashboard, navigate to Storage and create a new bucket:

1. Click on "Create a new bucket"
2. Name it `vton-assets`
3. Make it public
4. Click "Save"

Alternatively, you can use the SQL Editor:

```sql
-- Create storage bucket for images
INSERT INTO storage.buckets (id, name, public)
VALUES ('vton-assets', 'vton-assets', true)
ON CONFLICT (id) DO NOTHING;
```

### 3. Set Up Row Level Security (RLS) Policies

Run these SQL commands to set up RLS policies for the new tables:

```sql
-- Enable RLS for models table
ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;

-- Create policies for models table
CREATE POLICY "Users can view own models" ON public.models
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own models" ON public.models
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own models" ON public.models
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own models" ON public.models
  FOR DELETE USING (auth.uid() = user_id);

-- Enable RLS for generation_credits table
ALTER TABLE public.generation_credits ENABLE ROW LEVEL SECURITY;

-- Create policies for generation_credits table
CREATE POLICY "Users can view own generation credits" ON public.generation_credits
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own generation credits" ON public.generation_credits
  FOR UPDATE USING (auth.uid() = user_id);

-- Create storage policies
CREATE POLICY "Users can upload their own images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can view their own images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update their own images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'vton-assets' AND 
    auth.role() = 'authenticated' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );
```

## Verification

After completing the setup, run the test script again to verify everything is working:

```bash
node test-supabase.js
```

You should see all tests passing:

```
✅ Successfully connected to Supabase!
✅ Table 'profiles' exists and is accessible
✅ Table 'wardrobe_items' exists and is accessible
✅ Table 'models' exists and is accessible
✅ Table 'generations' exists and is accessible
✅ Table 'generation_credits' exists and is accessible
✅ Storage bucket exists and is accessible

✅ All tests passed! Your Supabase setup is complete.
```

## Next Steps

1. Configure authentication providers in your Supabase dashboard:
   - Navigate to Authentication > Providers
   - Enable Google and/or GitHub OAuth
   - Follow the documentation in `documentation/supabase_oauth_setup.md`

2. Start your application:
   ```bash
   npm run dev
   ```

3. Test the user registration and login functionality

## Troubleshooting

If you encounter issues:

1. Make sure your `.env.local` file has the correct Supabase credentials
2. Verify that you're running the SQL commands in the correct project
3. Check that the storage bucket policies are correctly configured
4. Refer to `README-SUPABASE.md` for additional troubleshooting steps