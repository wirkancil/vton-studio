-- Add RLS policies for users table

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can view their own user record
CREATE POLICY "Users can view own user record" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own user record
CREATE POLICY "Users can update own user record" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Users can insert their own user record
CREATE POLICY "Users can insert own user record" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);