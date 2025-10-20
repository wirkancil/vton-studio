-- Add subscription fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'basic',
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active',
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE;

-- Create a function to update credits based on subscription plan
CREATE OR REPLACE FUNCTION update_subscription_credits()
RETURNS TRIGGER AS $$
BEGIN
    -- Update credits based on subscription plan
    IF NEW.subscription_plan = 'basic' THEN
        NEW.credits = GREATEST(NEW.credits, 10);
    ELSIF NEW.subscription_plan = 'pro' THEN
        NEW.credits = GREATEST(NEW.credits, 50);
    ELSIF NEW.subscription_plan = 'enterprise' THEN
        NEW.credits = GREATEST(NEW.credits, 200);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update credits when subscription changes
DROP TRIGGER IF EXISTS on_subscription_change ON public.profiles;
CREATE TRIGGER on_subscription_change
    BEFORE UPDATE OF subscription_plan ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_subscription_credits();

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_subscription_plan ON public.profiles(subscription_plan);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription_status ON public.profiles(subscription_status);