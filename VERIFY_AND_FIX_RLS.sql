-- ============================================
-- VERIFY AND FIX RLS POLICIES
-- ============================================
-- This script checks and fixes RLS policies to ensure
-- the webhook can read user_id from orders
-- ============================================

-- STEP 1: Check current policies on orders table
SELECT 
  schemaname,
  tablename,
  policyname,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'orders'
ORDER BY policyname;

-- STEP 2: Check if service_role policy exists
SELECT 
  policyname,
  roles
FROM pg_policies
WHERE tablename = 'orders'
  AND 'service_role' = ANY(roles);

-- Expected: Should show "Service role can manage all orders"

-- STEP 3: If policy doesn't exist or is wrong, create/recreate it
DROP POLICY IF EXISTS "Service role can manage all orders" ON orders;

CREATE POLICY "Service role can manage all orders" ON orders
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- STEP 4: Verify the policy was created
SELECT 
  policyname,
  roles,
  cmd
FROM pg_policies
WHERE tablename = 'orders'
  AND 'service_role' = ANY(roles);

-- Should show: Service role can manage all orders | {service_role} | ALL

-- STEP 5: Test if service role can read user_id
-- This simulates what the webhook does
SELECT 
  id,
  user_id,
  customer_email,
  total_amount,
  payment_status
FROM orders
ORDER BY created_at DESC
LIMIT 5;

-- Should show user_id values (not null for logged-in orders)

-- STEP 6: Check rewards tables policies
SELECT 
  tablename,
  policyname,
  roles
FROM pg_policies
WHERE tablename IN ('rewards_accounts', 'rewards_transactions')
  AND 'service_role' = ANY(roles);

-- Should show 2 policies (one for each table)

-- STEP 7: If rewards policies missing, create them
DROP POLICY IF EXISTS "Service role can manage all accounts" ON rewards_accounts;
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all transactions" ON rewards_transactions;
CREATE POLICY "Service role can manage all transactions" ON rewards_transactions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- STEP 8: Final verification - all service role policies
SELECT 
  tablename,
  policyname
FROM pg_policies
WHERE 'service_role' = ANY(roles)
  AND tablename IN ('orders', 'order_items', 'rewards_accounts', 'rewards_transactions')
ORDER BY tablename;

-- Expected: 4 policies total

-- ============================================
-- DEBUGGING: Check actual order data
-- ============================================

-- Check recent orders with user_id
SELECT 
  id,
  user_id,
  customer_email,
  total_amount,
  payment_status,
  created_at
FROM orders
WHERE created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;

-- Check if any orders have user_id populated
SELECT 
  COUNT(*) as total_orders,
  COUNT(user_id) as orders_with_user_id,
  COUNT(*) - COUNT(user_id) as orders_without_user_id
FROM orders
WHERE created_at > NOW() - INTERVAL '1 hour';

-- ============================================
-- SUCCESS CRITERIA
-- ============================================
-- After running this script, you should see:
-- 1. Service role policy exists on orders table
-- 2. Service role policies exist on rewards tables
-- 3. Recent orders show user_id populated (for logged-in users)
-- 4. Webhook can read user_id from orders
-- ============================================
