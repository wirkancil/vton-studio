-- Add credits column to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS credits INTEGER DEFAULT 10;

-- Update existing profiles with default credits based on subscription plan
UPDATE public.profiles
SET credits = CASE
    WHEN subscription_plan = 'basic' THEN 10
    WHEN subscription_plan = 'pro' THEN 50
    WHEN subscription_plan = 'enterprise' THEN 200
    ELSE 10  -- Default to 10 credits for no subscription
END
WHERE credits IS NULL;

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_credits ON public.profiles(credits);