-- Create credit transactions table for tracking all credit changes
CREATE TABLE IF NOT EXISTS public.credit_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    amount INTEGER NOT NULL, -- Positive for additions, negative for deductions
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('purchase', 'subscription', 'generation', 'refund', 'bonus')),
    description TEXT,
    reference_id TEXT, -- Can reference generation ID, purchase ID, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create updated_at function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create updated_at trigger
CREATE TRIGGER update_credit_transactions_updated_at
    BEFORE UPDATE ON public.credit_transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id ON public.credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_created_at ON public.credit_transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_type ON public.credit_transactions(transaction_type);

-- Enable RLS
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own credit transactions" ON public.credit_transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own credit transactions" ON public.credit_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create function to record credit transactions
CREATE OR REPLACE FUNCTION record_credit_transaction(
    p_user_id UUID,
    p_amount INTEGER,
    p_transaction_type TEXT,
    p_description TEXT DEFAULT NULL,
    p_reference_id TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.credit_transactions (
        user_id,
        amount,
        transaction_type,
        description,
        reference_id
    ) VALUES (
        p_user_id,
        p_amount,
        p_transaction_type,
        p_description,
        p_reference_id
    );
END;
$$ LANGUAGE plpgsql;

-- Create function to get current credit balance with transaction history
CREATE OR REPLACE FUNCTION get_credit_balance(p_user_id UUID)
RETURNS TABLE(
    current_balance INTEGER,
    total_earned INTEGER,
    total_spent INTEGER,
    transaction_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COALESCE(p.credits, 0) as current_balance,
        COALESCE(
            (SELECT COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0)
             FROM public.credit_transactions
             WHERE user_id = p_user_id), 0
        ) as total_earned,
        COALESCE(
            (SELECT COALESCE(SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END), 0)
             FROM public.credit_transactions
             WHERE user_id = p_user_id), 0
        ) as total_spent,
        (SELECT COUNT(*) FROM public.credit_transactions WHERE user_id = p_user_id) as transaction_count
    FROM public.profiles p
    WHERE p.id = p_user_id;
END;
$$ LANGUAGE plpgsql;