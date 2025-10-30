-- Create rewards_accounts table to track user points
CREATE TABLE IF NOT EXISTS rewards_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points_balance INTEGER NOT NULL DEFAULT 0,
  lifetime_points INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL DEFAULT 'sweet_start' CHECK (tier IN ('sweet_start', 'chocolate_lover', 'cocoa_royalty')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create rewards_transactions table to track point history
CREATE TABLE IF NOT EXISTS rewards_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  points_change INTEGER NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('earned', 'redeemed', 'expired', 'bonus', 'adjustment')),
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create rewards_catalog table for redeemable items
CREATE TABLE IF NOT EXISTS rewards_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  points_cost INTEGER NOT NULL,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('discount', 'free_item', 'upgrade', 'special')),
  discount_percentage INTEGER,
  discount_amount DECIMAL(10, 2),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_rewards_accounts_user_id ON rewards_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_rewards_transactions_user_id ON rewards_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_rewards_transactions_order_id ON rewards_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_rewards_catalog_active ON rewards_catalog(is_active);

-- RLS Policies for rewards_accounts
ALTER TABLE rewards_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own rewards account" ON rewards_accounts
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own rewards account" ON rewards_accounts
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own rewards account" ON rewards_accounts
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- Allow service role to manage all accounts (for webhook)
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies for rewards_transactions
ALTER TABLE rewards_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own transactions" ON rewards_transactions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can insert transactions" ON rewards_transactions
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Allow service role to manage all transactions (for webhook)
CREATE POLICY "Service role can manage all transactions" ON rewards_transactions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies for rewards_catalog
ALTER TABLE rewards_catalog ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active rewards" ON rewards_catalog
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Insert default rewards catalog items
INSERT INTO rewards_catalog (name, description, points_cost, reward_type, discount_percentage) VALUES
  ('$5 Off Your Order', 'Get $5 off any order of $20 or more', 50, 'discount', NULL),
  ('$10 Off Your Order', 'Get $10 off any order of $40 or more', 100, 'discount', NULL),
  ('Free Small Drink', 'Redeem for any small hot or cold drink', 75, 'free_item', NULL),
  ('Free Dessert', 'Choose any dessert from our menu', 150, 'free_item', NULL),
  ('20% Off Order', 'Get 20% off your entire order', 200, 'discount', 20),
  ('Free Upgrade', 'Upgrade any drink size for free', 30, 'upgrade', NULL),
  ('Birthday Special', 'Free dessert on your birthday month', 0, 'special', NULL);

-- Function to automatically create rewards account when user signs up
CREATE OR REPLACE FUNCTION create_rewards_account_for_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO rewards_accounts (user_id, points_balance, lifetime_points, tier)
  VALUES (NEW.id, 0, 0, 'sweet_start')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create rewards account on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_rewards_account_for_new_user();

-- Function to calculate tier based on lifetime points
CREATE OR REPLACE FUNCTION calculate_rewards_tier(lifetime_points INTEGER)
RETURNS TEXT AS $$
BEGIN
  IF lifetime_points >= 500 THEN
    RETURN 'cocoa_royalty';
  ELSIF lifetime_points >= 200 THEN
    RETURN 'chocolate_lover';
  ELSE
    RETURN 'sweet_start';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to add points for an order
CREATE OR REPLACE FUNCTION add_points_for_order(
  p_user_id UUID,
  p_order_id UUID,
  p_order_amount DECIMAL
)
RETURNS INTEGER AS $$
DECLARE
  points_earned INTEGER;
  new_balance INTEGER;
  new_lifetime INTEGER;
  new_tier TEXT;
BEGIN
  -- Calculate points: 1 point per dollar spent
  points_earned := FLOOR(p_order_amount);
  
  -- Update rewards account
  UPDATE rewards_accounts
  SET 
    points_balance = points_balance + points_earned,
    lifetime_points = lifetime_points + points_earned,
    updated_at = NOW()
  WHERE user_id = p_user_id
  RETURNING points_balance, lifetime_points INTO new_balance, new_lifetime;
  
  -- Calculate new tier
  new_tier := calculate_rewards_tier(new_lifetime);
  
  -- Update tier if changed
  UPDATE rewards_accounts
  SET tier = new_tier
  WHERE user_id = p_user_id AND tier != new_tier;
  
  -- Record transaction
  INSERT INTO rewards_transactions (user_id, order_id, points_change, transaction_type, description)
  VALUES (p_user_id, p_order_id, points_earned, 'earned', 'Points earned from order #' || SUBSTRING(p_order_id::TEXT, 1, 8));
  
  RETURN points_earned;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to redeem points
CREATE OR REPLACE FUNCTION redeem_points(
  p_user_id UUID,
  p_points_cost INTEGER,
  p_description TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  current_balance INTEGER;
BEGIN
  -- Get current balance
  SELECT points_balance INTO current_balance
  FROM rewards_accounts
  WHERE user_id = p_user_id;
  
  -- Check if user has enough points
  IF current_balance < p_points_cost THEN
    RAISE EXCEPTION 'Insufficient points. Current balance: %, Required: %', current_balance, p_points_cost;
  END IF;
  
  -- Deduct points
  UPDATE rewards_accounts
  SET 
    points_balance = points_balance - p_points_cost,
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  -- Record transaction
  INSERT INTO rewards_transactions (user_id, points_change, transaction_type, description)
  VALUES (p_user_id, -p_points_cost, 'redeemed', p_description);
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
