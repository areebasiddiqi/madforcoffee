-- ============================================
-- FIX: Service Role Policies for Webhooks
-- ============================================
-- This script adds service_role policies to allow
-- the Stripe webhook to read/update orders and
-- manage rewards accounts.
--
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. ORDERS TABLE
-- Allow service role to read and update orders
DROP POLICY IF EXISTS "Service role can manage all orders" ON orders;
CREATE POLICY "Service role can manage all orders" ON orders
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. ORDER_ITEMS TABLE
-- Allow service role to read order items
DROP POLICY IF EXISTS "Service role can manage all order items" ON order_items;
CREATE POLICY "Service role can manage all order items" ON order_items
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. REWARDS_ACCOUNTS TABLE
-- Allow service role to manage rewards accounts
DROP POLICY IF EXISTS "Service role can manage all accounts" ON rewards_accounts;
CREATE POLICY "Service role can manage all accounts" ON rewards_accounts
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- 4. REWARDS_TRANSACTIONS TABLE
-- Allow service role to manage transactions
DROP POLICY IF EXISTS "Service role can manage all transactions" ON rewards_transactions;
CREATE POLICY "Service role can manage all transactions" ON rewards_transactions
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================
-- VERIFICATION
-- ============================================
-- Run this to verify policies were created:
SELECT 
  schemaname,
  tablename,
  policyname,
  roles,
  cmd
FROM pg_policies
WHERE tablename IN ('orders', 'order_items', 'rewards_accounts', 'rewards_transactions')
  AND 'service_role' = ANY(roles)
ORDER BY tablename, policyname;

-- Expected output: 4 policies (one for each table)
-- ============================================
